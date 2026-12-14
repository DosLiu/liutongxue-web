import test from 'node:test';
import assert from 'node:assert/strict';
import { parseFigureChatRequestBody, getFigureChatHealthPayload, isFigureChatApiResponse, applyFigureChatCors } from '../api/_lib/figure-chat.js';

test('JSON primitives cannot crash the request handler', async () => {
  for (const value of ['null', 'false', '0', '"text"', '[]']) {
    assert.deepEqual(parseFigureChatRequestBody(value), {});
  }
  const { default: handler } = await import('../api/chat.ts');
  let status;
  const res = { setHeader() {}, status(code) { status = code; return this; }, json() {} };
  await handler({ method: 'POST', headers: {}, body: 'null' }, res);
  assert.equal(status, 400);
});

test('health checks never claim to consume quota', () => {
  assert.equal(getFigureChatHealthPayload(true).shouldConsume, false);
});

test('non-JSON or malformed health responses cannot imply a working model', () => {
  for (const value of [null, '<html>preview</html>', {}, { mode: 'api' }, { mode: 'api', status: 'api', reply: 1 }]) {
    assert.equal(isFigureChatApiResponse(value), false);
  }
  assert.equal(isFigureChatApiResponse(getFigureChatHealthPayload(true)), true);
});

test('only explicitly allowed origins can receive credentialed chat responses', () => {
  const headers = {};
  const res = { setHeader(key, value) { headers[key] = value; } };
  const origins = new Set(['https://trusted.test']);
  applyFigureChatCors({ headers: { origin: 'https://trusted.test' } }, res, origins);
  assert.equal(headers['Access-Control-Allow-Credentials'], 'true');
  assert.equal(headers['Access-Control-Allow-Origin'], 'https://trusted.test');
  delete headers['Access-Control-Allow-Credentials'];
  applyFigureChatCors({ headers: { origin: 'https://unknown.test' } }, res, origins);
  assert.equal(headers['Access-Control-Allow-Credentials'], undefined);
});

test('email OTP enforces attempt limits and signs users in after first-time registration', async (t) => {
  const emailAuthSettings = {
    RESEND_API_KEY: 're_test_key',
    RESEND_FROM_EMAIL: '刘同学 <noreply@mail.liutongxue.com.cn>',
    RESEND_API_BASE_URL: 'https://resend.invalid',
    AUTH_SESSION_SECRET: 'test-session-secret-longer-than-32-characters',
    AUTH_KV_ENABLED: 'true',
    AUTH_DAILY_LIMIT: '10',
    KV_REST_API_URL: 'https://kv.invalid',
    KV_REST_API_TOKEN: 'test-kv-token',
    AUTH_EMAIL_CODE_TTL_SECONDS: '300',
    AUTH_EMAIL_COOLDOWN_SECONDS: '60',
    AUTH_EMAIL_DAILY_SEND_LIMIT: '3',
    AUTH_EMAIL_IP_HOURLY_SEND_LIMIT: '10'
  };
  const savedEnv = Object.fromEntries([...Object.keys(emailAuthSettings), 'AUTH_LOGIN_ENABLED'].map(key => [key, process.env[key]]));
  const savedFetch = globalThis.fetch;
  t.after(() => {
    globalThis.fetch = savedFetch;
    for (const [key, value] of Object.entries(savedEnv)) {
      if (value === undefined) delete process.env[key]; else process.env[key] = value;
    }
  });
  Object.assign(process.env, emailAuthSettings);
  delete process.env.AUTH_LOGIN_ENABLED;

  const kvStore = new Map();
  let resendCalls = 0;
  let resendShouldFail = false;
  let lastSentEmail = null;
  let failingMemberCommand = '';

  globalThis.fetch = async (input, options = {}) => {
    const url = new URL(String(input));
    if (url.hostname === 'kv.invalid') {
      const commands = JSON.parse(options.body);
      return Response.json(commands.map(([cmd, ...args]) => {
        if (cmd === failingMemberCommand && args[0].startsWith('liutongxue:auth:member:')) {
          return { error: 'member storage unavailable' };
        }
        if (cmd === 'GET') return { result: kvStore.has(args[0]) ? kvStore.get(args[0]) : null };
        if (cmd === 'SET') {
          const [key, value, mode] = args;
          if (mode === 'NX' && kvStore.has(key)) return { result: null };
          kvStore.set(key, String(value));
          return { result: 'OK' };
        }
        if (cmd === 'DEL') { const existed = kvStore.delete(args[0]); return { result: existed ? 1 : 0 }; }
        if (cmd === 'INCR') { const next = Number(kvStore.get(args[0]) ?? 0) + 1; kvStore.set(args[0], String(next)); return { result: next }; }
        if (cmd === 'DECR') { const next = Math.max(0, Number(kvStore.get(args[0]) ?? 0) - 1); kvStore.set(args[0], String(next)); return { result: next }; }
        if (cmd === 'EXPIRE') return { result: 1 };
        if (cmd === 'EVAL') {
          const [script, numKeys, ...rest] = args;
          const keys = rest.slice(0, numKeys);
          const argv = rest.slice(numKeys);
          if (script.startsWith('-- account-quota-reserve-v1')) {
            const [quotaKey] = keys;
            const [limitArg] = argv;
            const current = Number(kvStore.get(quotaKey) ?? 0);
            if (current >= Number(limitArg)) return { result: [0, current] };
            const next = current + 1;
            kvStore.set(quotaKey, String(next));
            return { result: [1, next] };
          }
          if (script.startsWith('-- account-quota-rollback-v1')) {
            const [quotaKey] = keys;
            const current = Number(kvStore.get(quotaKey) ?? 0);
            const next = Math.max(0, current - 1);
            kvStore.set(quotaKey, String(next));
            return { result: next };
          }
          if (script.startsWith('-- email-otp-reserve-v1')) {
            const [cooldownKey, dailyKey, ipKey, otpKey] = keys;
            const [, dailyLimit, , ipLimit, , otpJson] = argv;
            if (kvStore.has(cooldownKey)) return { result: ['cooldown', 0] };
            const daily = Number(kvStore.get(dailyKey) ?? 0);
            if (daily >= Number(dailyLimit)) return { result: ['daily_limit', daily] };
            const ipCount = Number(kvStore.get(ipKey) ?? 0);
            if (ipCount >= Number(ipLimit)) return { result: ['ip_limit', ipCount] };
            kvStore.set(otpKey, String(otpJson));
            kvStore.set(cooldownKey, '1');
            kvStore.set(dailyKey, String(daily + 1));
            kvStore.set(ipKey, String(ipCount + 1));
            return { result: ['ok', daily + 1] };
          }
          if (script.startsWith('-- email-otp-rollback-v1')) {
            const [otpKey, cooldownKey, dailyKey, ipKey] = keys;
            kvStore.delete(otpKey);
            kvStore.delete(cooldownKey);
            const daily = Number(kvStore.get(dailyKey) ?? 0);
            if (daily > 0) kvStore.set(dailyKey, String(daily - 1));
            const ipCount = Number(kvStore.get(ipKey) ?? 0);
            if (ipCount > 0) kvStore.set(ipKey, String(ipCount - 1));
            return { result: 1 };
          }
          if (script.startsWith('-- email-otp-verify-v1')) {
            const [otpKey] = keys;
            const [expectedHash, maxAttempts, nowMs] = argv;
            const raw = kvStore.get(otpKey);
            if (!raw) return { result: ['expired', 0] };
            const record = JSON.parse(raw);
            if (Number(record.expiresAtMs || 0) <= Number(nowMs)) {
              kvStore.delete(otpKey);
              return { result: ['expired', 0] };
            }
            const attempts = Number(record.attempts || 0);
            if (attempts >= Number(maxAttempts)) {
              kvStore.delete(otpKey);
              return { result: ['too_many', attempts] };
            }
            if (record.hash === expectedHash) {
              kvStore.delete(otpKey);
              return { result: ['ok', attempts] };
            }
            const nextAttempts = attempts + 1;
            if (nextAttempts >= Number(maxAttempts)) {
              kvStore.delete(otpKey);
              return { result: ['too_many', nextAttempts] };
            }
            record.attempts = nextAttempts;
            kvStore.set(otpKey, JSON.stringify(record));
            return { result: ['invalid', nextAttempts] };
          }
        }
        return { result: 1 };
      }));
    }
    if (url.hostname === 'resend.invalid') {
      assert.equal(url.pathname, '/emails');
      resendCalls++;
      if (resendShouldFail) {
        return new Response('resend-internal-secret-error', { status: 500 });
      }
      lastSentEmail = JSON.parse(options.body);
      return Response.json({ id: `email_${resendCalls}` });
    }
    throw new Error(`Unexpected fetch: ${url.href}`);
  };

  const { default: sendCode } = await import('../api/auth/send-code.js');
  const { default: verifyCode } = await import('../api/auth/verify-code.js');
  const { default: completeRegistration } = await import('../api/auth/complete-registration.js');
  const { default: logout } = await import('../api/auth/logout.js');
  const { default: me } = await import('../api/auth/me.js');

  async function invoke(handler, { method = 'POST', body = undefined, headers = {} } = {}) {
    const result = { status: 0, headers: {}, body: null };
    const res = {
      setHeader(key, value) { result.headers[key] = value; },
      status(code) { result.status = code; return this; },
      json(payload) { result.body = payload; },
      end() {}
    };
    await handler({ method, headers, body }, res);
    return result;
  }

  // 1. 默认关闭登录时，所有接口返回 503 且绝不触发 Resend / KV 请求
  for (const handler of [sendCode, verifyCode, completeRegistration, logout]) {
    const response = await invoke(handler, { body: { email: 'visitor@example.com', code: '123456' } });
    assert.equal(response.status, 503);
    assert.equal(response.body.error, 'login_disabled');
  }
  const disabledState = await invoke(me, { method: 'GET' });
  assert.equal(disabledState.status, 200);
  assert.equal(disabledState.body.loginEnabled, false);
  assert.equal(disabledState.body.loginReady, false);
  assert.equal(disabledState.body.authenticated, false);
  assert.deepEqual(disabledState.body.loginProviders, []);
  assert.equal(resendCalls, 0);

  // 2. 开启后 /api/auth/me 暴露邮箱登录入口
  process.env.AUTH_LOGIN_ENABLED = 'true';
  const enabledState = await invoke(me, { method: 'GET' });
  assert.equal(enabledState.body.loginEnabled, true);
  assert.equal(enabledState.body.loginReady, true);
  assert.equal(enabledState.body.provider, 'email');
  assert.deepEqual(enabledState.body.loginProviders.map(p => p.type), ['email']);

  // 3. 非法邮箱直接拒绝
  const invalidEmail = await invoke(sendCode, { body: { email: 'not-an-email' } });
  assert.equal(invalidEmail.status, 400);
  assert.equal(invalidEmail.body.error, 'invalid_email');

  // 4. Resend 发信失败时：不泄露上游报错体，且自动回滚冷却，允许立即重试
  resendShouldFail = true;
  const failedSend = await invoke(sendCode, {
    body: { email: 'User@Example.com' },
    headers: { 'x-forwarded-for': '203.0.113.10' }
  });
  assert.equal(failedSend.status, 502);
  assert.equal(failedSend.body.error, 'email_send_failed');
  assert.ok(!JSON.stringify(failedSend.body).includes('resend-internal-secret-error'));

  // 5. 正常发送验证码，且 60 秒冷却期内禁止重复发送
  resendShouldFail = false;
  const sent = await invoke(sendCode, {
    body: { email: 'User@Example.com' },
    headers: { 'x-forwarded-for': '203.0.113.10' }
  });
  assert.equal(sent.status, 200);
  assert.equal(sent.body.ok, true);
  assert.equal(sent.body.maskedEmail, 'us***@example.com');
  assert.equal(lastSentEmail.from, '刘同学 <noreply@mail.liutongxue.com.cn>');
  assert.deepEqual(lastSentEmail.to, ['user@example.com']);
  const codeMatch = /\b(\d{6})\b/.exec(lastSentEmail.text);
  assert.ok(codeMatch, 'verification email contains 6-digit code');
  const code = codeMatch[1];

  const cooled = await invoke(sendCode, {
    body: { email: 'user@example.com' },
    headers: { 'x-forwarded-for': '203.0.113.10' }
  });
  assert.equal(cooled.status, 429);
  assert.equal(cooled.body.error, 'cooldown_active');

  // 6. 正确验证码一次性消费，首次验证还需要完成会员注册
  const wrongCode = code === '000000' ? '999999' : '000000';
  const wrongAttempt = await invoke(verifyCode, { body: { email: 'user@example.com', code: wrongCode } });
  assert.equal(wrongAttempt.status, 400);
  assert.equal(wrongAttempt.body.error, 'invalid_code');

  failingMemberCommand = 'GET';
  assert.equal((await invoke(verifyCode, { body: { email: 'user@example.com', code } })).status, 503);
  failingMemberCommand = '';
  const verified = await invoke(verifyCode, { body: { email: 'USER@example.com', code } });
  assert.equal(verified.status, 200);
  assert.equal(verified.body.registrationRequired, true);
  assert.equal(verified.body.authenticated, false);
  assert.match(verified.headers['Set-Cookie'], /Path=\/api\/auth; Max-Age=600; HttpOnly/);
  const registrationCookie = verified.headers['Set-Cookie'].split(';')[0];
  const pending = await invoke(me, { method: 'GET', headers: { cookie: registrationCookie } });
  assert.equal(pending.body.authenticated, false);

  // 同一验证码禁止二次重放
  const replay = await invoke(verifyCode, { body: { email: 'user@example.com', code } });
  assert.equal(replay.status, 400);
  assert.equal(replay.body.error, 'code_expired');

  const complete = (memberName, email = 'user@example.com', cookie = registrationCookie) =>
    invoke(completeRegistration, { body: { email, memberName }, headers: { cookie } });

  assert.equal((await complete('尚未验证', 'user@example.com', '')).status, 401);
  assert.equal((await complete('邮箱不匹配', 'other@example.com')).status, 401);
  assert.equal((await complete('长'.repeat(25))).body.error, 'invalid_member_name');

  failingMemberCommand = 'SET';
  assert.equal((await complete('阿刘')).status, 503);
  failingMemberCommand = '';
  const registered = await complete(' 阿刘 ');
  const retry = await complete('后来填写的名字');
  for (const response of [registered, retry]) {
    assert.equal(response.status, 200);
    assert.equal(response.body.user.displayName, '阿刘');
    assert.equal(response.body.user.memberTier, 'free');
    const [session, cleared] = response.headers['Set-Cookie'];
    assert.match(session, /HttpOnly/);
    assert.ok(cleared.startsWith(registrationCookie.split('=')[0] + '=;'));
  }

  const cookie = registered.headers['Set-Cookie'][0].split(';')[0];
  const subject = registered.body.user.subject;
  const { getQuotaDateKey } = await import('../api/_lib/quota.js');
  kvStore.set('liutongxue:figure-chat:quota:' + getQuotaDateKey() + ':' + subject, '3');
  const authedMe = await invoke(me, { method: 'GET', headers: { cookie } });
  assert.equal(authedMe.body.authenticated, true);
  assert.equal(authedMe.body.user.displayName, '阿刘');
  assert.equal(authedMe.body.quota.remaining, 7);

  const logoutResponse = await invoke(logout, { headers: { cookie } });
  assert.equal(logoutResponse.headers['Set-Cookie'].length, 2);
  assert.ok(logoutResponse.headers['Set-Cookie'].every((value) => value.includes('Max-Age=0')));

  // 模拟重发冷却结束，保留原有会员资料和额度。
  const cooldownKey = Array.from(kvStore.keys()).find((key) => key.startsWith('liutongxue:auth:email:cooldown:'));
  kvStore.delete(cooldownKey);
  assert.equal((await invoke(sendCode, { body: { email: 'user@example.com' } })).status, 200);
  const freshCode = /\b(\d{6})\b/.exec(lastSentEmail.text)[1];
  const returning = await invoke(verifyCode, { body: { email: 'user@example.com', code: freshCode } });
  assert.equal(returning.body.registrationRequired, undefined);
  assert.equal(returning.body.authenticated, true);
  assert.equal(returning.body.user.displayName, '阿刘');
  assert.equal(returning.body.user.subject, subject);
  assert.equal(returning.body.quota.remaining, 7);

  const blankEmail = 'blank@example.com';
  assert.equal((await invoke(sendCode, { body: { email: blankEmail } })).status, 200);
  const blankCode = /\b(\d{6})\b/.exec(lastSentEmail.text)[1];
  const blankProof = await invoke(verifyCode, { body: { email: blankEmail, code: blankCode } });
  const blank = await complete(' ', blankEmail, blankProof.headers['Set-Cookie'].split(';')[0]);
  assert.equal(blank.body.user.memberTier, 'free');
  assert.equal(blank.body.user.displayName, 'bl***@example.com');

  // 7. 连续输错 5 次触发防爆破并自动销毁验证码
  kvStore.clear();
  const sent2 = await invoke(sendCode, { body: { email: 'brute@example.com' } });
  assert.equal(sent2.status, 200);
  const code2 = /\b(\d{6})\b/.exec(lastSentEmail.text)[1];
  const bad2 = code2 === '111111' ? '222222' : '111111';
  for (let attempt = 1; attempt <= 4; attempt++) {
    const res = await invoke(verifyCode, { body: { email: 'brute@example.com', code: bad2 } });
    assert.equal(res.status, 400);
  }
  const fifth = await invoke(verifyCode, { body: { email: 'brute@example.com', code: bad2 } });
  assert.equal(fifth.status, 429);
  assert.equal(fifth.body.error, 'too_many_attempts');
  // 销毁后即便输入正确验证码也必须重新获取
  const afterBurn = await invoke(verifyCode, { body: { email: 'brute@example.com', code: code2 } });
  assert.equal(afterBurn.status, 400);
  assert.equal(afterBurn.body.error, 'code_expired');

  // 8. CSRF / Origin / Content-Type / GET logout 防护校验
  const getLogout = await invoke(logout, { method: 'GET' });
  assert.equal(getLogout.status, 405);

  const evilOriginSend = await invoke(sendCode, {
    body: { email: 'victim@example.com' },
    headers: { origin: 'https://evil.invalid', 'content-type': 'application/json' }
  });
  assert.equal(evilOriginSend.status, 403);
  assert.equal(evilOriginSend.body.error, 'forbidden_origin');

  const simpleTextPost = await invoke(sendCode, {
    body: JSON.stringify({ email: 'victim@example.com' }),
    headers: { origin: 'https://ai.liutongxue.com.cn', 'content-type': 'text/plain' }
  });
  assert.equal(simpleTextPost.status, 415);
  assert.equal(simpleTextPost.body.error, 'unsupported_media_type');
});

test('Von Neumann and Turing mock fallback replies never crash with ReferenceError', async () => {
  const { buildFigureChatMockResponse } = await import('../api/_lib/figure-chat.js');
  for (const figureId of ['john-von-neumann', 'alan-turing']) {
    const response = buildFigureChatMockResponse(figureId, '如何评估一个复杂系统的计算与博弈瓶颈？');
    assert.equal(response.mode, 'mock');
    assert.equal(response.shouldConsume, false);
    assert.ok(typeof response.reply === 'string' && response.reply.length > 20);
  }
});

test('provider error bodies cannot be reflected to visitors', async (t) => {
  const savedFetch = globalThis.fetch;
  const keys = ['OPENAI_API_KEY', 'OPENAI_BASE_URL', 'AUTH_LOGIN_ENABLED', 'AUTH_SESSION_SECRET', 'AUTH_KV_ENABLED', 'KV_REST_API_URL', 'KV_REST_API_TOKEN'];
  const savedEnv = Object.fromEntries(keys.map(key => [key, process.env[key]]));
  t.after(() => {
    globalThis.fetch = savedFetch;
    for (const [key, value] of Object.entries(savedEnv)) {
      if (value === undefined) delete process.env[key]; else process.env[key] = value;
    }
  });
  process.env.OPENAI_API_KEY = 'test-key';
  process.env.OPENAI_BASE_URL = 'https://provider.invalid/v1';
  process.env.AUTH_LOGIN_ENABLED = 'true';
  process.env.AUTH_SESSION_SECRET = 'test-session-secret-longer-than-32-characters';
  process.env.AUTH_KV_ENABLED = 'true';
  process.env.KV_REST_API_URL = 'https://kv.invalid';
  process.env.KV_REST_API_TOKEN = 'test-token';
  let modelCalls = 0;
  globalThis.fetch = async (input, options) => {
    if (new URL(input).hostname === 'kv.invalid') {
      return Response.json(
        JSON.parse(options.body).map(([command, script]) => {
          if (command === 'EVAL' && typeof script === 'string' && script.startsWith('-- account-quota-reserve-v1')) {
            return { result: [1, 1] };
          }
          return { result: command === 'DECR' || command === 'GET' || command === 'EVAL' ? 0 : 1 };
        })
      );
    }
    modelCalls++;
    return new Response('provider-private-error-canary', { status: 500 });
  };
  const { default: handler } = await import('../api/chat.ts');
  const { buildSessionCookie } = await import('../api/_lib/auth.js');
  const cookie = await buildSessionCookie({ subject: 'review-account', expiresAt: new Date(Date.now() + 3600000).toISOString() }, { headers: {} });
  let payload;
  const res = { setHeader() {}, status() { return this; }, json(body) { payload = body; } };
  await handler({ method: 'POST', headers: { cookie }, body: { figureId: 'steve-jobs', messages: [{ role: 'user', content: '测试问题' }] } }, res);
  assert.equal(payload.shouldConsume, false);
  assert.equal(modelCalls, 1);
  assert.ok(!JSON.stringify(payload).includes('provider-private-error-canary'));
});

test('GitHub rate limits keep a complete previous snapshot without masking revoked access', async (t) => {
  const savedFetch = globalThis.fetch;
  const savedNow = Date.now;
  t.after(() => { globalThis.fetch = savedFetch; Date.now = savedNow; });
  let now = savedNow();
  Date.now = () => now;
  let failure = '';
  const sha = 'c'.repeat(40);
  globalThis.fetch = async (input) => {
    if (failure === 'rate-limit') return new Response('', { status: 403, headers: { 'x-ratelimit-remaining': '0' } });
    if (failure === 'denied') return new Response('', { status: 403 });
    const url = new URL(input);
    if (url.pathname.endsWith('/commits/main')) return Response.json({ sha });
    const bytes = Buffer.from('complete test document');
    return Response.json({ type: 'file', encoding: 'base64', size: bytes.length, content: bytes.toString('base64') });
  };
  const { loadDigitalHumanKnowledge } = await import('../api/_lib/digital-human-skill.js?review-rate-limit');
  await loadDigitalHumanKnowledge('test-token');
  now += 300001;
  failure = 'rate-limit';
  const snapshot = await loadDigitalHumanKnowledge('test-token');
  assert.equal(snapshot.sha, sha);
  assert.equal(snapshot.documents.length, 3);
  assert.equal(snapshot.stale, true);
  now += 300001;
  failure = 'denied';
  await assert.rejects(loadDigitalHumanKnowledge('test-token'));
});

test('a failed request from the previous day cannot refund the current day', async (t) => {
  const savedFetch = globalThis.fetch;
  const keys = ['AUTH_KV_ENABLED', 'KV_REST_API_URL', 'KV_REST_API_TOKEN'];
  const savedEnv = Object.fromEntries(keys.map(key => [key, process.env[key]]));
  t.after(() => {
    globalThis.fetch = savedFetch;
    for (const [key, value] of Object.entries(savedEnv)) {
      if (value === undefined) delete process.env[key]; else process.env[key] = value;
    }
  });
  process.env.AUTH_KV_ENABLED = 'true';
  process.env.KV_REST_API_URL = 'https://kv.invalid';
  process.env.KV_REST_API_TOKEN = 'test-token';
  const commands = [];
  globalThis.fetch = async (_url, options) => {
    const batch = JSON.parse(options.body);
    commands.push(...batch);
    return Response.json(batch.map(() => ({ result: 2 })));
  };
  const { rollbackAccountQuotaSlot } = await import('../api/_lib/quota.js');
  const snapshot = await rollbackAccountQuotaSlot('test-user', new Date(Date.now() - 2 * 86400000));
  assert.equal(commands.length, 1);
  assert.equal(commands[0][0], 'GET');
  assert.equal(snapshot.used, 2);
});

test('an unresponsive quota service is bounded by a timeout', async (t) => {
  const savedFetch = globalThis.fetch;
  const keys = ['AUTH_KV_ENABLED', 'KV_REST_API_URL', 'KV_REST_API_TOKEN'];
  const savedEnv = Object.fromEntries(keys.map(key => [key, process.env[key]]));
  t.after(() => {
    globalThis.fetch = savedFetch;
    for (const [key, value] of Object.entries(savedEnv)) {
      if (value === undefined) delete process.env[key]; else process.env[key] = value;
    }
  });
  process.env.AUTH_KV_ENABLED = 'true';
  process.env.KV_REST_API_URL = 'https://kv.invalid';
  process.env.KV_REST_API_TOKEN = 'test-token';
  t.mock.timers.enable({ apis: ['setTimeout'] });
  let bounded = false;
  globalThis.fetch = async (_url, options) => {
    bounded = Boolean(options.signal);
    if (!options.signal) throw new Error('missing timeout signal');
    return new Promise((_resolve, reject) => options.signal.addEventListener('abort', () => reject(new Error('aborted')), { once: true }));
  };
  const { getAccountQuotaSnapshot } = await import('../api/_lib/quota.js');
  const pending = getAccountQuotaSnapshot('test-user');
  t.mock.timers.tick(4001);
  const snapshot = await pending;
  assert.equal(bounded, true);
  assert.equal(snapshot.mode, 'unavailable');
});
