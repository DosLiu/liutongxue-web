import { buildConfigErrorMessage, getAuthConfig, readSessionFromRequest } from '../_lib/auth.js';
import { GUEST_LIMIT } from '../_lib/guest-quota.js';
import { applyCors, handleOptionsRequest, json, methodNotAllowed } from '../_lib/http.js';
import { getAccountQuotaSnapshot } from '../_lib/quota.js';

const getStatus = (isLoginReady, hasSession) => {
  if (hasSession) {
    return 'authenticated';
  }
  if (!isLoginReady) {
    return 'disabled';
  }
  return 'signed_out';
};

export default async function handler(req, res) {
  applyCors(req, res, 'GET, OPTIONS');
  if (req.method === 'OPTIONS') {
    handleOptionsRequest(res);
    return;
  }
  if (req.method !== 'GET') {
    methodNotAllowed(res);
    return;
  }

  const config = getAuthConfig();
  const session = await readSessionFromRequest(req);
  const status = getStatus(config.isLoginReady, Boolean(session));
  const quota = session?.subject ? await getAccountQuotaSnapshot(session.subject) : null;

  json(res, 200, {
    authenticated: Boolean(session),
    codeTtlSeconds: config.codeTtlSeconds,
    cooldownSeconds: config.cooldownSeconds,
    dailyLimit: config.dailyLimit,
    endpoints: {
      logout: '/api/auth/logout',
      me: '/api/auth/me',
      sendCode: '/api/auth/send-code',
      verifyCode: '/api/auth/verify-code'
    },
    kv: {
      enabled: config.kv.enabled,
      configured: config.isKvConfigured,
      mode: config.kv.mode
    },
    loginEnabled: config.loginEnabled,
    loginProviders: config.isLoginReady
      ? [
          {
            label: '邮箱验证码登录',
            sendCodeUrl: '/api/auth/send-code',
            type: 'email',
            verifyCodeUrl: '/api/auth/verify-code'
          }
        ]
      : [],
    loginReady: config.isLoginReady,
    logoutUrl: '/api/auth/logout',
    message: !config.loginEnabled
      ? '当前开放游客体验。'
      : status === 'disabled'
        ? buildConfigErrorMessage(config.missingLoginEnv)
        : status === 'authenticated'
          ? quota?.reason || '已登录，可继续对话。'
          : `游客每天可体验 ${GUEST_LIMIT} 次，邮箱登录后每天可聊 ${config.dailyLimit} 次。`,
    missingEnv: config.loginEnabled ? config.missingLoginEnv : [],
    provider: 'email',
    quota,
    status,
    user: session
      ? {
          displayName: session.displayName ?? '已登录用户',
          emailMasked: session.emailMasked,
          expiresAt: session.expiresAt,
          issuedAt: session.issuedAt,
          loginType: session.loginType,
          provider: session.provider,
          storage: session.storage,
          subject: session.subject
        }
      : null
  });
}
