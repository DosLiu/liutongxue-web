import { buildClearedRegistrationCookie, buildClearedSessionCookie, buildLogoutRedirectUrl, getAuthConfig } from '../_lib/auth.js';
import { applyCors, assertAllowedPostRequest, handleOptionsRequest, json, methodNotAllowed } from '../_lib/http.js';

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
  if (!assertAllowedPostRequest(req, res, { requireJson: false })) {
    return;
  }
  if (!getAuthConfig().loginEnabled) {
    json(res, 503, { error: 'login_disabled', message: '登录暂未开放，可使用游客模式。' });
    return;
  }
  res.setHeader('Set-Cookie', [buildClearedSessionCookie(req), buildClearedRegistrationCookie(req)]);
  json(res, 200, {
    ok: true,
    redirectTo: buildLogoutRedirectUrl(),
    logoutUrl: '/api/auth/logout'
  });
}
