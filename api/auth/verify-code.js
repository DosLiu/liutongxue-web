import { buildSessionCookie, parseJsonRequestBody, verifyEmailLoginCode } from '../_lib/auth.js';
import { applyCors, assertAllowedPostRequest, handleOptionsRequest, json, methodNotAllowed, readJsonBody } from '../_lib/http.js';
import { getAccountQuotaSnapshot } from '../_lib/quota.js';

export default async function handler(req, res) {
  applyCors(req, res, 'POST, OPTIONS');
  if (req.method === 'OPTIONS') {
    handleOptionsRequest(res);
    return;
  }
  if (req.method !== 'POST') {
    methodNotAllowed(res);
    return;
  }
  if (!assertAllowedPostRequest(req, res, { requireJson: true })) {
    return;
  }

  const parsedBody = readJsonBody(req);
  if (!parsedBody.ok) {
    json(res, 400, {
      error: 'invalid_json',
      message: '请求体 JSON 格式不正确。',
      provider: 'email'
    });
    return;
  }

  const body = parseJsonRequestBody(parsedBody.body);
  const result = await verifyEmailLoginCode(body.email, body.code);

  if (!result.ok) {
    json(res, result.statusCode, {
      error: result.error,
      message: result.message,
      missingEnv: result.missingEnv,
      provider: 'email'
    });
    return;
  }

  const session = result.session;
  const sessionCookie = await buildSessionCookie(session, req);
  const quota = await getAccountQuotaSnapshot(session.subject);
  res.setHeader('Set-Cookie', sessionCookie);

  json(res, 200, {
    authenticated: true,
    message: '登录成功。',
    ok: true,
    provider: 'email',
    quota,
    user: {
      displayName: session.displayName ?? '已登录用户',
      emailMasked: session.emailMasked,
      expiresAt: session.expiresAt,
      issuedAt: session.issuedAt,
      loginType: session.loginType,
      provider: session.provider,
      storage: session.storage,
      subject: session.subject
    }
  });
}
