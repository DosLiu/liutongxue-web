import { createHash, createHmac, randomInt, timingSafeEqual } from 'node:crypto';
import { buildSetCookie, getCookieHeader, isSecureRequest, json, parseCookies, resolveCookieSameSite } from './http.js';
import { getAccountQuotaSnapshot, getNextResetAt, getQuotaDateKey, getQuotaRuntime, getSecondsUntilReset, runKvPipeline } from './quota.js';

const getEnv = () => globalThis.process?.env ?? {};
const textEncoder = new TextEncoder();
const bufferCtor = globalThis.Buffer;

const DEFAULT_RESEND_API_BASE_URL = 'https://api.resend.com';
const DEFAULT_CODE_TTL_SECONDS = 300;
const DEFAULT_COOLDOWN_SECONDS = 60;
const DEFAULT_DAILY_SEND_LIMIT = 10;
const DEFAULT_IP_HOURLY_SEND_LIMIT = 20;
const MAX_VERIFY_ATTEMPTS = 5;
const REGISTRATION_TTL_SECONDS = 10 * 60;
// Keep registration proofs and authenticated sessions in separate signature domains.
const REGISTRATION_SIGNATURE_CONTEXT = 'member-registration:';
const MEMBER_NAME_MAX_LENGTH = 24;
const RESEND_REQUEST_TIMEOUT_MS = 8000;

const EMAIL_PATTERN = /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/i;
const FROM_EMAIL_WITH_NAME_PATTERN = /^[^<>\r\n]+<\s*([^<>\s@]+@[^<>\s@]+\.[^<>\s@]+)\s*>$/;
const CODE_PATTERN = /^\d{6}$/;

const normalizeEnvValue = (value) => value?.trim() ?? '';
const trimTrailingSlash = (value) => value.replace(/\/+$/, '');
const toIsoString = (date) => date.toISOString();
const now = () => new Date();

const toInt = (value, fallback) => {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
};

const encodeBase64Url = (value) => {
  const base64 = bufferCtor
    ? bufferCtor.from(value, 'utf8').toString('base64')
    : btoa(unescape(encodeURIComponent(value)));
  return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
};

const decodeBase64Url = (value) => {
  const base64 = value.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(value.length / 4) * 4, '=');
  return bufferCtor
    ? bufferCtor.from(base64, 'base64').toString('utf8')
    : decodeURIComponent(escape(atob(base64)));
};

const collectMissingEnv = (fields) => fields.filter((field) => !field.value).map((field) => field.key);

const signValue = async (value, secret) => {
  const cryptoKey = await crypto.subtle.importKey(
    'raw',
    textEncoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const signature = await crypto.subtle.sign('HMAC', cryptoKey, textEncoder.encode(value));
  const signatureText = Array.from(new Uint8Array(signature), (byte) => String.fromCharCode(byte)).join('');
  return encodeBase64Url(signatureText);
};

const verifySignedValue = async (value, signature, secret) => {
  if (typeof signature !== 'string' || !signature) return false;
  const expected = await signValue(value, secret);
  if (bufferCtor) {
    const expectedBuf = bufferCtor.from(expected, 'utf8');
    const signatureBuf = bufferCtor.from(signature, 'utf8');
    return expectedBuf.length === signatureBuf.length && timingSafeEqual(expectedBuf, signatureBuf);
  }
  return expected === signature;
};

const serializeSignedPayload = async (payload, secret, signatureContext = '') => {
  const encodedPayload = encodeBase64Url(JSON.stringify(payload));
  const signature = await signValue(signatureContext + encodedPayload, secret);
  return `${encodedPayload}.${signature}`;
};

const parseSignedPayload = async (rawValue, secret, signatureContext = '') => {
  if (!rawValue) return null;
  const [encodedPayload, signature] = rawValue.split('.');
  if (!encodedPayload || !signature) return null;
  const isValid = await verifySignedValue(signatureContext + encodedPayload, signature, secret);
  if (!isValid) return null;
  try {
    const payload = JSON.parse(decodeBase64Url(encodedPayload));
    const expiresAt = Date.parse(payload?.expiresAt);
    if (!Number.isFinite(expiresAt) || expiresAt <= Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
};

const normalizeHeaderValue = (value) => (Array.isArray(value) ? value[0] : typeof value === 'string' ? value : '');

const parseJsonRequestBody = (body) => {
  if (typeof body === 'string') {
    try {
      const parsed = JSON.parse(body);
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
    } catch {
      return {};
    }
  }
  if (body && typeof body === 'object' && !Array.isArray(body)) {
    return body;
  }
  return {};
};

const isValidFromEmail = (value) => {
  if (!value || /[\r\n]/.test(value)) return false;
  if (EMAIL_PATTERN.test(value)) return true;
  const match = FROM_EMAIL_WITH_NAME_PATTERN.exec(value);
  return Boolean(match && EMAIL_PATTERN.test(match[1]));
};

const normalizeEmail = (value) => {
  if (typeof value !== 'string') return '';
  const trimmed = value.trim().toLowerCase();
  if (!trimmed || trimmed.length > 254 || /[\r\n\s]/.test(trimmed)) return '';
  return EMAIL_PATTERN.test(trimmed) ? trimmed : '';
};

const maskEmail = (email) => {
  const normalized = normalizeEmail(email);
  if (!normalized) return '';
  const [localPart, domain] = normalized.split('@');
  if (localPart.length <= 2) {
    return `${localPart[0] ?? '*'}***@${domain}`;
  }
  return `${localPart.slice(0, 2)}***@${domain}`;
};

const hashEmail = (email) =>
  createHash('sha256').update(`liutongxue:email:${email}`).digest('hex').slice(0, 32);

const hashOtpCode = (emailHash, code, secret) =>
  createHmac('sha256', secret).update(`otp:${emailHash}:${code}`).digest('hex');

const verifyOtpHash = (emailHash, code, expectedHex, secret) => {
  if (typeof expectedHex !== 'string' || !expectedHex) return false;
  const actualHex = hashOtpCode(emailHash, code, secret);
  const actualBuf = Buffer.from(actualHex, 'utf8');
  const expectedBuf = Buffer.from(expectedHex, 'utf8');
  return actualBuf.length === expectedBuf.length && timingSafeEqual(actualBuf, expectedBuf);
};

const generateSixDigitCode = () => String(randomInt(0, 1000000)).padStart(6, '0');

const extractLastIp = (headerValue) => {
  if (!headerValue) return '';
  const parts = headerValue
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
  return parts.length ? parts[parts.length - 1] : '';
};

const extractClientIpHash = (req) => {
  // Vercel 边缘节点注入的单值头最可信；若回退到 x-forwarded-for 则取最右侧代理追加 IP，避免客户端伪造首位 IP 绕过限流
  const vercelForwarded = extractLastIp(normalizeHeaderValue(req?.headers?.['x-vercel-forwarded-for']));
  const realIp = normalizeHeaderValue(req?.headers?.['x-real-ip']).trim();
  const forwardedFor = extractLastIp(normalizeHeaderValue(req?.headers?.['x-forwarded-for']));
  const rawIp = vercelForwarded || realIp || forwardedFor;
  if (!rawIp) return 'unknown';
  return createHash('sha256').update(`liutongxue:ip:${rawIp}`).digest('hex').slice(0, 24);
};

const EMAIL_OTP_RESERVE_SCRIPT = `-- email-otp-reserve-v1
local cooldownKey, dailyKey, ipKey, otpKey = KEYS[1], KEYS[2], KEYS[3], KEYS[4]
local cooldownSec = tonumber(ARGV[1])
local dailyLimit = tonumber(ARGV[2])
local dailyTtl = tonumber(ARGV[3])
local ipLimit = tonumber(ARGV[4])
local ipTtl = tonumber(ARGV[5])
local otpJson = ARGV[6]
local otpTtl = tonumber(ARGV[7])

if redis.call('EXISTS', cooldownKey) == 1 then
  local remainingTtl = redis.call('TTL', cooldownKey)
  return {'cooldown', remainingTtl > 0 and remainingTtl or cooldownSec}
end

local dailyCount = tonumber(redis.call('GET', dailyKey) or '0')
if dailyCount >= dailyLimit then
  return {'daily_limit', dailyCount}
end

local ipCount = tonumber(redis.call('GET', ipKey) or '0')
if ipCount >= ipLimit then
  return {'ip_limit', ipCount}
end

redis.call('SET', otpKey, otpJson, 'EX', otpTtl)
redis.call('SET', cooldownKey, '1', 'EX', cooldownSec)
local nextDaily = redis.call('INCR', dailyKey)
redis.call('EXPIRE', dailyKey, dailyTtl)
local nextIp = redis.call('INCR', ipKey)
redis.call('EXPIRE', ipKey, ipTtl)
return {'ok', nextDaily}`;

const EMAIL_OTP_ROLLBACK_SCRIPT = `-- email-otp-rollback-v1
local otpKey, cooldownKey, dailyKey, ipKey = KEYS[1], KEYS[2], KEYS[3], KEYS[4]
local dailyTtl = tonumber(ARGV[1])
local ipTtl = tonumber(ARGV[2])

redis.call('DEL', otpKey, cooldownKey)

local daily = tonumber(redis.call('GET', dailyKey) or '0')
if daily > 0 then
  redis.call('SET', dailyKey, daily - 1, 'EX', dailyTtl)
end

local ipCount = tonumber(redis.call('GET', ipKey) or '0')
if ipCount > 0 then
  redis.call('SET', ipKey, ipCount - 1, 'EX', ipTtl)
end

return 1`;

const EMAIL_OTP_VERIFY_SCRIPT = `-- email-otp-verify-v1
local otpKey = KEYS[1]
local expectedHash = ARGV[1]
local maxAttempts = tonumber(ARGV[2])
local nowMs = tonumber(ARGV[3])

local raw = redis.call('GET', otpKey)
if not raw then
  return {'expired', 0}
end

local ok, record = pcall(cjson.decode, raw)
if not ok or type(record) ~= 'table' or type(record.hash) ~= 'string' then
  redis.call('DEL', otpKey)
  return {'expired', 0}
end

local expiresAtMs = tonumber(record.expiresAtMs or 0)
if expiresAtMs <= nowMs then
  redis.call('DEL', otpKey)
  return {'expired', 0}
end

local attempts = tonumber(record.attempts or 0)
if attempts >= maxAttempts then
  redis.call('DEL', otpKey)
  return {'too_many', attempts}
end

if record.hash == expectedHash then
  redis.call('DEL', otpKey)
  return {'ok', attempts}
end

local nextAttempts = attempts + 1
if nextAttempts >= maxAttempts then
  redis.call('DEL', otpKey)
  return {'too_many', nextAttempts}
end

record.attempts = nextAttempts
local remainingSec = math.max(1, math.ceil((expiresAtMs - nowMs) / 1000))
redis.call('SET', otpKey, cjson.encode(record), 'EX', remainingSec)
return {'invalid', nextAttempts}`;

const buildOtpKey = (emailHash) => `liutongxue:auth:email:otp:${emailHash}`;
const buildCooldownKey = (emailHash) => `liutongxue:auth:email:cooldown:${emailHash}`;
const buildEmailDailySendKey = (emailHash, date = now()) =>
  `liutongxue:auth:email:daily:${getQuotaDateKey(date)}:${emailHash}`;
const buildIpHourlySendKey = (ipHash, date = now()) => {
  const hourBucket = Math.floor(date.getTime() / (60 * 60 * 1000));
  return `liutongxue:auth:email:ip:${hourBucket}:${ipHash}`;
};

const buildMemberProfileKey = (subject) => 'liutongxue:auth:member:' + subject;

const readMemberProfile = async (runtime, subject) => {
  const [{ result }] = await runKvPipeline(runtime, [['GET', buildMemberProfileKey(subject)]]);
  if (result === null) return null;

  const profile = JSON.parse(result);
  if (typeof profile?.memberName !== 'string') throw new Error('kv_invalid_member_profile');
  return profile;
};

const createMemberProfile = async (runtime, subject, memberName) => {
  const profile = { memberName };
  const [{ result }] = await runKvPipeline(runtime, [
    ['SET', buildMemberProfileKey(subject), JSON.stringify(profile), 'NX']
  ]);
  if (result === 'OK') return profile;
  if (result === null) {
    // A concurrent or retried registration always returns the profile first saved.
    const existingProfile = await readMemberProfile(runtime, subject);
    if (existingProfile) return existingProfile;
  }
  throw new Error('kv_member_write_failed');
};

const parseCounterResult = (value) => {
  if (value === null || value === undefined) return 0;
  const parsed = typeof value === 'number' ? value : typeof value === 'string' && /^\d+$/.test(value) ? Number(value) : NaN;
  if (!Number.isSafeInteger(parsed) || parsed < 0) throw new Error('kv_invalid_counter');
  return parsed;
};

const getAuthConfig = () => {
  const env = getEnv();
  const loginEnabled = normalizeEnvValue(env.AUTH_LOGIN_ENABLED).toLowerCase() === 'true';
  const resendApiKey = normalizeEnvValue(env.RESEND_API_KEY);
  const resendFromEmail = normalizeEnvValue(env.RESEND_FROM_EMAIL);
  const resendApiBaseUrl = trimTrailingSlash(normalizeEnvValue(env.RESEND_API_BASE_URL) || DEFAULT_RESEND_API_BASE_URL);
  const logoutRedirectUrl = normalizeEnvValue(env.AUTH_LOGOUT_REDIRECT_URL) || '/figures/';
  const sessionCookieName = normalizeEnvValue(env.AUTH_SESSION_COOKIE_NAME) || 'liutongxue_session';
  const rawSessionSecret = normalizeEnvValue(env.AUTH_SESSION_SECRET);
  const sessionSecret = rawSessionSecret.length >= 32 ? rawSessionSecret : '';
  const sessionTtlSeconds = toInt(normalizeEnvValue(env.AUTH_SESSION_TTL_SECONDS), 60 * 60 * 24 * 7);
  const dailyLimit = toInt(normalizeEnvValue(env.AUTH_DAILY_LIMIT), 10);
  const codeTtlSeconds = toInt(normalizeEnvValue(env.AUTH_EMAIL_CODE_TTL_SECONDS), DEFAULT_CODE_TTL_SECONDS);
  const cooldownSeconds = toInt(normalizeEnvValue(env.AUTH_EMAIL_COOLDOWN_SECONDS), DEFAULT_COOLDOWN_SECONDS);
  const dailySendLimit = toInt(normalizeEnvValue(env.AUTH_EMAIL_DAILY_SEND_LIMIT), DEFAULT_DAILY_SEND_LIMIT);
  const ipHourlySendLimit = toInt(normalizeEnvValue(env.AUTH_EMAIL_IP_HOURLY_SEND_LIMIT), DEFAULT_IP_HOURLY_SEND_LIMIT);

  const quotaRuntime = getQuotaRuntime();
  const hasValidFromEmail = isValidFromEmail(resendFromEmail);

  const missingLoginEnv = collectMissingEnv([
    { key: 'RESEND_API_KEY', value: resendApiKey },
    { key: 'RESEND_FROM_EMAIL', value: hasValidFromEmail ? resendFromEmail : '' },
    { key: 'AUTH_SESSION_SECRET', value: sessionSecret },
    { key: 'AUTH_KV_ENABLED', value: quotaRuntime.kv.enabled ? 'true' : '' },
    { key: 'KV_REST_API_URL', value: quotaRuntime.kv.kvRestApiUrl },
    { key: 'KV_REST_API_TOKEN', value: quotaRuntime.kv.kvRestApiToken }
  ]);

  const isLoginReady = loginEnabled && missingLoginEnv.length === 0;

  return {
    codeTtlSeconds,
    cooldownSeconds,
    dailyLimit,
    dailySendLimit,
    ipHourlySendLimit,
    isKvConfigured: quotaRuntime.kv.configured,
    isLoginReady,
    kv: {
      enabled: quotaRuntime.kv.enabled,
      kvRestApiToken: quotaRuntime.kv.kvRestApiToken,
      kvRestApiUrl: quotaRuntime.kv.kvRestApiUrl,
      mode: quotaRuntime.kv.mode
    },
    loginEnabled,
    logoutRedirectUrl,
    missingLoginEnv,
    provider: 'email',
    resendApiBaseUrl,
    resendApiKey,
    resendFromEmail,
    sessionCookieName,
    sessionSecret,
    sessionTtlSeconds
  };
};

const buildConfigErrorMessage = (missingEnv) =>
  missingEnv.length ? `缺少或未启用认证配置：${missingEnv.join(', ')}` : '认证配置未完成。';

const buildVerificationEmailHtml = (code, ttlMinutes) => `<!doctype html>
<html lang="zh-CN">
<head><meta charset="UTF-8" /></head>
<body style="margin:0;padding:32px 16px;background:#f5f5f7;font-family:-apple-system,BlinkMacSystemFont,'SF Pro Display','PingFang SC','Microsoft YaHei',sans-serif;color:#1d1d1f;">
  <div style="max-width:460px;margin:0 auto;background:#ffffff;border-radius:20px;padding:36px 32px;border:1px solid #e8e8ed;">
    <p style="margin:0 0 8px;font-size:13px;font-weight:600;letter-spacing:0.02em;color:#0071e3;">Liutongxue · 登录验证</p>
    <h1 style="margin:0 0 14px;font-size:22px;line-height:1.35;color:#1d1d1f;">你的 6 位登录验证码</h1>
    <p style="margin:0 0 24px;font-size:15px;line-height:1.6;color:#6e6e73;">请在页面中输入以下验证码完成登录，验证码 <strong>${ttlMinutes} 分钟</strong>内有效：</p>
    <div style="margin:0 0 24px;padding:18px 20px;border-radius:14px;background:#f5f5f7;text-align:center;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:32px;font-weight:700;letter-spacing:0.28em;color:#1d1d1f;">${code}</div>
    <p style="margin:0;font-size:13px;line-height:1.6;color:#86868b;">如果这不是你本人操作，请忽略此邮件，你的账号不会受到任何影响。</p>
  </div>
</body>
</html>`;

const sendVerificationEmailViaResend = async ({ to, code, config }) => {
  const ttlMinutes = Math.max(1, Math.round(config.codeTtlSeconds / 60));
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), RESEND_REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(`${config.resendApiBaseUrl}/emails`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${config.resendApiKey}`,
        'Content-Type': 'application/json',
        'User-Agent': 'liutongxue-web/1.0'
      },
      body: JSON.stringify({
        from: config.resendFromEmail,
        to: [to],
        subject: `【刘同学】登录验证码：${code}`,
        html: buildVerificationEmailHtml(code, ttlMinutes),
        text: `你的登录验证码是 ${code}，${ttlMinutes} 分钟内有效。如非本人操作请忽略此邮件。`
      }),
      signal: controller.signal
    });

    if (!response.ok) {
      await response.body?.cancel().catch(() => undefined);
      throw new Error(`resend_http_${response.status}`);
    }

    const payload = await response.json().catch(() => null);
    if (!payload || typeof payload !== 'object' || typeof payload.id !== 'string' || !payload.id) {
      throw new Error('resend_invalid_response');
    }

    return { id: payload.id };
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      throw new Error('resend_timeout');
    }
    throw error;
  } finally {
    clearTimeout(timeoutId);
  }
};

const requestEmailLoginCode = async (rawEmail, req) => {
  const config = getAuthConfig();
  if (!config.loginEnabled) {
    return { ok: false, statusCode: 503, error: 'login_disabled', message: '登录暂未开放，可使用游客模式。' };
  }
  if (!config.isLoginReady) {
    return {
      ok: false,
      statusCode: 503,
      error: 'auth_config_missing',
      message: buildConfigErrorMessage(config.missingLoginEnv),
      missingEnv: config.missingLoginEnv
    };
  }

  const email = normalizeEmail(rawEmail);
  if (!email) {
    return { ok: false, statusCode: 400, error: 'invalid_email', message: '请输入有效的邮箱地址。' };
  }

  const emailHash = hashEmail(email);
  const ipHash = extractClientIpHash(req);
  const currentDate = now();
  const quotaRuntime = getQuotaRuntime();

  const cooldownKey = buildCooldownKey(emailHash);
  const dailyKey = buildEmailDailySendKey(emailHash, currentDate);
  const otpKey = buildOtpKey(emailHash);
  const ipKey = buildIpHourlySendKey(ipHash, currentDate);
  const resetAt = getNextResetAt(currentDate);
  const dailyTtl = getSecondsUntilReset(resetAt);

  const code = generateSixDigitCode();
  const expiresAtMs = currentDate.getTime() + config.codeTtlSeconds * 1000;
  const otpRecord = {
    attempts: 0,
    expiresAt: toIsoString(new Date(expiresAtMs)),
    expiresAtMs,
    hash: hashOtpCode(emailHash, code, config.sessionSecret),
    issuedAt: toIsoString(currentDate)
  };

  try {
    const [reserveResult] = await runKvPipeline(quotaRuntime, [
      [
        'EVAL',
        EMAIL_OTP_RESERVE_SCRIPT,
        4,
        cooldownKey,
        dailyKey,
        ipKey,
        otpKey,
        config.cooldownSeconds,
        config.dailySendLimit,
        dailyTtl,
        config.ipHourlySendLimit,
        3600,
        JSON.stringify(otpRecord),
        config.codeTtlSeconds
      ]
    ]);
    const outcome = Array.isArray(reserveResult?.result) ? reserveResult.result[0] : '';
    if (outcome === 'cooldown') {
      const remainingCooldown = Math.max(
        1,
        Math.min(config.cooldownSeconds, parseCounterResult(reserveResult?.result?.[1]) || config.cooldownSeconds)
      );
      return {
        ok: false,
        statusCode: 429,
        error: 'cooldown_active',
        message: `发送过于频繁，请 ${remainingCooldown} 秒后再试。`,
        cooldownSeconds: remainingCooldown
      };
    }
    if (outcome === 'daily_limit') {
      return {
        ok: false,
        statusCode: 429,
        error: 'email_daily_limit',
        message: '该邮箱今日验证码发送次数已达上限，请明天再试。'
      };
    }
    if (outcome === 'ip_limit') {
      return {
        ok: false,
        statusCode: 429,
        error: 'ip_rate_limit',
        message: '当前网络请求验证码过于频繁，请稍后再试。'
      };
    }
    if (outcome !== 'ok') {
      throw new Error('kv_invalid_reserve_outcome');
    }
  } catch {
    return {
      ok: false,
      statusCode: 503,
      error: 'auth_storage_unavailable',
      message: '验证服务暂时不可用，请稍后重试。'
    };
  }

  try {
    await sendVerificationEmailViaResend({ to: email, code, config });
  } catch {
    // 发信失败时原子安全回滚（计数器不低于 0），避免用户被白白锁住或产生负计数
    await runKvPipeline(quotaRuntime, [
      ['EVAL', EMAIL_OTP_ROLLBACK_SCRIPT, 4, otpKey, cooldownKey, dailyKey, ipKey, dailyTtl, 3600]
    ]).catch(() => undefined);

    return {
      ok: false,
      statusCode: 502,
      error: 'email_send_failed',
      message: '验证码发送失败，请稍后重试。'
    };
  }

  return {
    ok: true,
    statusCode: 200,
    cooldownSeconds: config.cooldownSeconds,
    expiresInSeconds: config.codeTtlSeconds,
    maskedEmail: maskEmail(email),
    message: '验证码已发送，请查收邮件（如未收到请检查垃圾箱）。'
  };
};

const verifyEmailLoginCode = async (rawEmail, rawCode) => {
  const config = getAuthConfig();
  if (!config.loginEnabled) {
    return { ok: false, statusCode: 503, error: 'login_disabled', message: '登录暂未开放，可使用游客模式。' };
  }
  if (!config.isLoginReady) {
    return {
      ok: false,
      statusCode: 503,
      error: 'auth_config_missing',
      message: buildConfigErrorMessage(config.missingLoginEnv),
      missingEnv: config.missingLoginEnv
    };
  }

  const email = normalizeEmail(rawEmail);
  if (!email) {
    return { ok: false, statusCode: 400, error: 'invalid_email', message: '请输入有效的邮箱地址。' };
  }

  const code = typeof rawCode === 'string' ? rawCode.trim() : '';
  if (!CODE_PATTERN.test(code)) {
    return { ok: false, statusCode: 400, error: 'invalid_code_format', message: '请输入 6 位数字验证码。' };
  }

  const emailHash = hashEmail(email);
  const otpKey = buildOtpKey(emailHash);
  const quotaRuntime = getQuotaRuntime();
  const candidateHash = hashOtpCode(emailHash, code, config.sessionSecret);
  const subject = 'email:' + emailHash;

  let outcome = '';
  let attempts = 0;
  let profile;
  try {
    // Leave the one-time code usable if member storage cannot be read.
    profile = await readMemberProfile(quotaRuntime, subject);
    const [verifyResult] = await runKvPipeline(quotaRuntime, [
      ['EVAL', EMAIL_OTP_VERIFY_SCRIPT, 1, otpKey, candidateHash, MAX_VERIFY_ATTEMPTS, Date.now()]
    ]);
    if (!Array.isArray(verifyResult?.result) || verifyResult.result.length < 2) {
      throw new Error('kv_invalid_verify_outcome');
    }
    outcome = String(verifyResult.result[0] ?? '');
    attempts = Number(verifyResult.result[1] ?? 0);
  } catch {
    return {
      ok: false,
      statusCode: 503,
      error: 'auth_storage_unavailable',
      message: '验证服务暂时不可用，请稍后重试。'
    };
  }

  if (outcome === 'expired') {
    return { ok: false, statusCode: 400, error: 'code_expired', message: '验证码不存在或已过期，请重新获取。' };
  }

  if (outcome === 'too_many') {
    return { ok: false, statusCode: 429, error: 'too_many_attempts', message: '验证码错误次数过多，请重新获取。' };
  }

  if (outcome === 'invalid') {
    const left = Math.max(1, MAX_VERIFY_ATTEMPTS - attempts);
    return {
      ok: false,
      statusCode: 400,
      error: 'invalid_code',
      message: `验证码不正确，还可重试 ${left} 次。`
    };
  }

  if (outcome !== 'ok') {
    return {
      ok: false,
      statusCode: 503,
      error: 'auth_storage_unavailable',
      message: '验证服务暂时不可用，请稍后重试。'
    };
  }

  if (!profile) return { ok: true, statusCode: 200, registrationSubject: subject };

  return { ok: true, statusCode: 200, session: buildMemberSession(email, subject, profile, config) };
};

const buildMemberSession = (email, subject, profile, config) => {
  const masked = maskEmail(email);
  const issuedAt = now();
  const expiresAt = new Date(issuedAt.getTime() + config.sessionTtlSeconds * 1000);

  return {
    displayName: profile.memberName || masked,
    emailMasked: masked,
    expiresAt: toIsoString(expiresAt),
    issuedAt: toIsoString(issuedAt),
    loginType: 'email',
    memberTier: 'free',
    provider: 'email',
    storage: 'cookie',
    subject
  };
};

const buildSessionCookie = async (session, req) => {
  const config = getAuthConfig();
  if (!config.sessionSecret) {
    throw new Error('缺少环境变量：AUTH_SESSION_SECRET');
  }
  const signedSession = await serializeSignedPayload(session, config.sessionSecret);
  return buildSetCookie(config.sessionCookieName, signedSession, {
    httpOnly: true,
    maxAge: config.sessionTtlSeconds,
    path: '/',
    sameSite: resolveCookieSameSite(req),
    secure: isSecureRequest(req)
  });
};

const buildClearedSessionCookie = (req) => {
  const config = getAuthConfig();
  return buildSetCookie(config.sessionCookieName, '', {
    httpOnly: true,
    maxAge: 0,
    path: '/',
    sameSite: resolveCookieSameSite(req),
    secure: isSecureRequest(req)
  });
};

const getRegistrationCookieName = (config) => config.sessionCookieName + '_registration';

const buildRegistrationCookie = async (subject, req) => {
  const config = getAuthConfig();
  const expiresAt = toIsoString(new Date(Date.now() + REGISTRATION_TTL_SECONDS * 1000));
  const proof = await serializeSignedPayload({ subject, expiresAt }, config.sessionSecret, REGISTRATION_SIGNATURE_CONTEXT);
  return buildSetCookie(getRegistrationCookieName(config), proof, {
    path: '/api/auth',
    maxAge: REGISTRATION_TTL_SECONDS,
    sameSite: resolveCookieSameSite(req),
    secure: isSecureRequest(req)
  });
};

const buildClearedRegistrationCookie = (req) =>
  buildSetCookie(getRegistrationCookieName(getAuthConfig()), '', {
    path: '/api/auth',
    maxAge: 0,
    sameSite: resolveCookieSameSite(req),
    secure: isSecureRequest(req)
  });

const completeEmailRegistration = async (rawEmail, rawMemberName, req) => {
  const config = getAuthConfig();
  if (!config.isLoginReady) {
    return {
      ok: false,
      statusCode: 503,
      error: config.loginEnabled ? 'auth_config_missing' : 'login_disabled',
      message: '注册服务暂时不可用，请稍后重试。'
    };
  }

  const email = normalizeEmail(rawEmail);
  const subject = 'email:' + hashEmail(email);
  const cookies = parseCookies(getCookieHeader(req));
  const proof = await parseSignedPayload(
    cookies[getRegistrationCookieName(config)],
    config.sessionSecret,
    REGISTRATION_SIGNATURE_CONTEXT
  );
  if (!email || proof?.subject !== subject) {
    return {
      ok: false,
      statusCode: 401,
      error: 'registration_expired',
      message: '请重新验证该邮箱后继续注册。'
    };
  }

  const memberName = typeof rawMemberName === 'string' ? rawMemberName.trim() : '';
  if ((rawMemberName !== undefined && typeof rawMemberName !== 'string') ||
      memberName.length > MEMBER_NAME_MAX_LENGTH || /[\u0000-\u001f\u007f-\u009f]/u.test(memberName)) {
    return { ok: false, statusCode: 400, error: 'invalid_member_name', message: '请输入 24 字以内的单行会员名，或留空。' };
  }

  try {
    const profile = await createMemberProfile(getQuotaRuntime(), subject, memberName);
    return { ok: true, statusCode: 200, session: buildMemberSession(email, subject, profile, config) };
  } catch {
    return {
      ok: false,
      statusCode: 503,
      error: 'auth_storage_unavailable',
      message: '暂时无法保存会员资料，请重试。'
    };
  }
};

const readSessionFromRequest = async (req) => {
  const config = getAuthConfig();
  if (!config.loginEnabled || !config.sessionSecret) {
    return null;
  }
  const cookies = parseCookies(getCookieHeader(req));
  return parseSignedPayload(cookies[config.sessionCookieName], config.sessionSecret);
};

const buildLogoutRedirectUrl = () => getAuthConfig().logoutRedirectUrl;

const getSessionUser = (session) => ({
  displayName: session.displayName ?? '已登录用户',
  emailMasked: session.emailMasked,
  expiresAt: session.expiresAt,
  issuedAt: session.issuedAt,
  loginType: session.loginType,
  memberTier: session.memberTier,
  provider: session.provider,
  storage: session.storage,
  subject: session.subject
});

const respondWithEmailSession = async (req, res, session, message) => {
  const sessionCookie = await buildSessionCookie(session, req);
  const quota = await getAccountQuotaSnapshot(session.subject);
  res.setHeader('Set-Cookie', [sessionCookie, buildClearedRegistrationCookie(req)]);
  json(res, 200, { authenticated: true, message, ok: true, provider: 'email', quota, user: getSessionUser(session) });
};

export {
  buildClearedRegistrationCookie,
  buildClearedSessionCookie,
  buildConfigErrorMessage,
  buildLogoutRedirectUrl,
  buildRegistrationCookie,
  buildSessionCookie,
  completeEmailRegistration,
  getAuthConfig,
  getSessionUser,
  maskEmail,
  normalizeEmail,
  parseJsonRequestBody,
  readSessionFromRequest,
  requestEmailLoginCode,
  respondWithEmailSession,
  verifyEmailLoginCode
};
