import { QUOTA_REQUEST_TIMEOUT_MS } from './figure-chat-limits.js';

const env = globalThis.process?.env ?? {};

const SHANGHAI_OFFSET_MS = 8 * 60 * 60 * 1000;

const normalizeEnvValue = (value) => value?.trim() ?? '';
const trimTrailingSlash = (value) => value.replace(/\/+$/, '');
const toInt = (value, fallback) => {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
};

const padNumber = (value) => String(value).padStart(2, '0');

const getShanghaiCalendarParts = (date = new Date()) => {
  const shanghaiDate = new Date(date.getTime() + SHANGHAI_OFFSET_MS);

  return {
    year: shanghaiDate.getUTCFullYear(),
    month: shanghaiDate.getUTCMonth() + 1,
    day: shanghaiDate.getUTCDate()
  };
};

export const getQuotaDateKey = (date = new Date()) => {
  const { year, month, day } = getShanghaiCalendarParts(date);
  return `${year}-${padNumber(month)}-${padNumber(day)}`;
};

export const getNextResetAt = (date = new Date()) => {
  const { year, month, day } = getShanghaiCalendarParts(date);
  return new Date(Date.UTC(year, month - 1, day + 1, 0, 0, 0) - SHANGHAI_OFFSET_MS).toISOString();
};

export const getSecondsUntilReset = (resetAt) => Math.max(60, Math.ceil((new Date(resetAt).getTime() - Date.now()) / 1000));

const parseUsageCount = (value) => {
  if (value === null) return 0;
  const parsed = typeof value === 'number' ? value : typeof value === 'string' && /^\d+$/.test(value) ? Number(value) : NaN;
  if (!Number.isSafeInteger(parsed) || parsed < 0) throw new Error('kv_invalid_usage');
  return parsed;
};

const buildQuotaReason = (mode) => {
  if (mode === 'degraded') {
    return '今日次数暂时无法校验，已暂停真实模型调用，请稍后重试。';
  }

  if (mode === 'disabled') {
    return '服务尚未完成次数校验配置，已暂停真实模型调用。';
  }

  return '已登录账号按今日次数生效。';
};

const buildUnavailableAccountQuota = (runtime) => ({
  scope: 'account',
  mode: 'unavailable',
  limit: runtime.dailyLimit,
  remaining: null,
  used: null,
  resetAt: null,
  exhausted: false,
  enforced: false,
  reason: buildQuotaReason(runtime.kv.mode)
});

const buildAccountQuotaSnapshotFromUsed = (runtime, used, resetAt) => {
  const normalizedUsed = Math.max(0, used);
  const remaining = Math.max(0, runtime.dailyLimit - normalizedUsed);

  return {
    scope: 'account',
    mode: 'daily',
    limit: runtime.dailyLimit,
    remaining,
    used: normalizedUsed,
    resetAt,
    exhausted: remaining <= 0,
    enforced: true,
    reason: remaining <= 0 ? '当前账号今日次数已用完。' : '已登录账号按今日次数生效。'
  };
};

const buildKvHeaders = (runtime) => ({
  Authorization: `Bearer ${runtime.kv.kvRestApiToken}`,
  'Content-Type': 'application/json'
});

const buildKvPipelineUrl = (runtime) => `${trimTrailingSlash(runtime.kv.kvRestApiUrl)}/pipeline`;

export const runKvPipeline = async (runtime, commands) => {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), QUOTA_REQUEST_TIMEOUT_MS);
  try {
    const response = await fetch(buildKvPipelineUrl(runtime), {
      method: 'POST',
      headers: buildKvHeaders(runtime),
      body: JSON.stringify(commands),
      signal: controller.signal
    });

    if (!response.ok) {
      await response.body?.cancel().catch(() => undefined);
      throw new Error(`kv_http_${response.status}`);
    }

    const payload = await response.json();
    if (!Array.isArray(payload) || payload.length !== commands.length) {
      throw new Error('kv_invalid_payload');
    }

    payload.forEach((item) => {
      if (!item || item.error || !Object.hasOwn(item, 'result')) throw new Error('kv_command_error');
    });

    return payload;
  } finally {
    clearTimeout(timeout);
  }
};

const buildQuotaKey = (subject, date = new Date()) => `liutongxue:figure-chat:quota:${getQuotaDateKey(date)}:${subject}`;

const ACCOUNT_QUOTA_RESERVE_SCRIPT = `-- account-quota-reserve-v1
local key = KEYS[1]
local limit = tonumber(ARGV[1])
local ttl = tonumber(ARGV[2])
local current = tonumber(redis.call('GET', key) or '0')
if not current or current < 0 then
  current = 0
end
if current >= limit then
  return {0, current}
end
local nextVal = redis.call('INCR', key)
redis.call('EXPIRE', key, ttl)
return {1, nextVal}`;

const ACCOUNT_QUOTA_ROLLBACK_SCRIPT = `-- account-quota-rollback-v1
local key = KEYS[1]
local ttl = tonumber(ARGV[1])
local current = tonumber(redis.call('GET', key) or '0')
if not current or current <= 0 then
  redis.call('SET', key, 0, 'EX', ttl)
  return 0
end
local nextVal = current - 1
redis.call('SET', key, nextVal, 'EX', ttl)
return nextVal`;

export const getQuotaRuntime = () => {
  const dailyLimit = toInt(normalizeEnvValue(env.AUTH_DAILY_LIMIT), 10);
  const enabled = normalizeEnvValue(env.AUTH_KV_ENABLED).toLowerCase() === 'true';
  const kvRestApiUrl = normalizeEnvValue(env.KV_REST_API_URL);
  const kvRestApiToken = normalizeEnvValue(env.KV_REST_API_TOKEN);
  const configured = Boolean(kvRestApiUrl && kvRestApiToken);
  const enforced = enabled && configured;

  return {
    dailyLimit,
    kv: {
      enabled,
      configured,
      enforced,
      kvRestApiToken,
      kvRestApiUrl,
      mode: enforced ? 'enforced' : enabled ? 'degraded' : 'disabled'
    }
  };
};

export const getAccountQuotaSnapshot = async (subject) => {
  const runtime = getQuotaRuntime();

  if (!subject || !runtime.kv.enforced) {
    return buildUnavailableAccountQuota(runtime);
  }

  const resetAt = getNextResetAt();
  const key = buildQuotaKey(subject);

  try {
    const [usageResult] = await runKvPipeline(runtime, [['GET', key]]);
    return buildAccountQuotaSnapshotFromUsed(runtime, parseUsageCount(usageResult?.result), resetAt);
  } catch {
    return buildUnavailableAccountQuota({
      ...runtime,
      kv: {
        ...runtime.kv,
        mode: 'degraded'
      }
    });
  }
};

export const reserveAccountQuotaSlot = async (subject, date = new Date()) => {
  const runtime = getQuotaRuntime();

  if (!subject || !runtime.kv.enforced) {
    return {
      allowed: false,
      reserved: false,
      quota: buildUnavailableAccountQuota(runtime)
    };
  }

  const resetAt = getNextResetAt(date);
  const ttlSeconds = getSecondsUntilReset(resetAt);
  const key = buildQuotaKey(subject, date);

  try {
    const [reserveResult] = await runKvPipeline(runtime, [
      ['EVAL', ACCOUNT_QUOTA_RESERVE_SCRIPT, 1, key, runtime.dailyLimit, ttlSeconds]
    ]);
    const payload = reserveResult?.result;
    if (!Array.isArray(payload) || payload.length < 2) throw new Error('kv_invalid_reservation');
    const allowedFlag = Number(payload[0]);
    const used = parseUsageCount(payload[1]);
    if (allowedFlag !== 0 && allowedFlag !== 1) throw new Error('kv_invalid_reservation');

    if (allowedFlag === 0) {
      return {
        allowed: false,
        reserved: false,
        quota: buildAccountQuotaSnapshotFromUsed(runtime, Math.max(used, runtime.dailyLimit), resetAt)
      };
    }

    if (used < 1) throw new Error('kv_invalid_reservation');

    return {
      allowed: true,
      reserved: true,
      quota: buildAccountQuotaSnapshotFromUsed(runtime, used, resetAt)
    };
  } catch {
    return {
      allowed: false,
      reserved: false,
      quota: buildUnavailableAccountQuota({
        ...runtime,
        kv: {
          ...runtime.kv,
          mode: 'degraded'
        }
      })
    };
  }
};

export const rollbackAccountQuotaSlot = async (subject, date = new Date()) => {
  const runtime = getQuotaRuntime();

  if (!subject || !runtime.kv.enforced) {
    return buildUnavailableAccountQuota(runtime);
  }

  const resetAt = getNextResetAt(date);
  // A request that crosses midnight must never decrement the new day's usage.
  if (new Date(resetAt).getTime() <= Date.now()) return getAccountQuotaSnapshot(subject);
  const ttlSeconds = getSecondsUntilReset(resetAt);
  const key = buildQuotaKey(subject, date);

  try {
    const [usageResult] = await runKvPipeline(runtime, [
      ['EVAL', ACCOUNT_QUOTA_ROLLBACK_SCRIPT, 1, key, ttlSeconds]
    ]);
    return buildAccountQuotaSnapshotFromUsed(runtime, parseUsageCount(usageResult?.result), resetAt);
  } catch {
    return buildUnavailableAccountQuota({
      ...runtime,
      kv: {
        ...runtime.kv,
        mode: 'degraded'
      }
    });
  }
};
