import { useCallback, useEffect, useRef, useState } from 'react';
import { getFigureChatApiUrl } from '../figure-chat/runtime';
import type { FigureChatQuota } from '../figure-chat/core';

export type EmailAuthUser = {
  avatarUrl?: string;
  displayName: string;
  emailMasked?: string;
  expiresAt?: string;
  issuedAt?: string;
  loginType?: string;
  memberTier?: 'free';
  provider?: string;
  subject: string;
};

export type EmailAuthState = {
  loaded: boolean;
  loginEnabled: boolean;
  loginReady: boolean;
  authenticated: boolean;
  dailyLimit: number;
  cooldownSeconds: number;
  codeTtlSeconds: number;
  user: EmailAuthUser | null;
  quota: FigureChatQuota | null;
};

export type SendEmailCodeResponse = {
  ok: boolean;
  maskedEmail?: string;
  cooldownSeconds?: number;
  expiresInSeconds?: number;
  error?: string;
  message?: string;
};

export type VerifyEmailCodeResponse = {
  ok: boolean;
  authenticated?: boolean;
  registrationRequired?: boolean;
  user?: EmailAuthUser | null;
  quota?: FigureChatQuota | null;
  error?: string;
  message?: string;
};

const INITIAL_STATE: EmailAuthState = {
  loaded: false,
  loginEnabled: false,
  loginReady: false,
  authenticated: false,
  dailyLimit: 10,
  cooldownSeconds: 60,
  codeTtlSeconds: 300,
  user: null,
  quota: null
};

const resolveAuthEndpoint = (subPath: string) => {
  const chatApiUrl = getFigureChatApiUrl();
  if (/\/api\/chat$/i.test(chatApiUrl)) {
    return chatApiUrl.replace(/\/api\/chat$/i, `/api/auth/${subPath}`);
  }
  if (typeof window !== 'undefined') {
    try {
      const origin = new URL(chatApiUrl, window.location.origin).origin;
      return `${origin}/api/auth/${subPath}`;
    } catch {
      return `/api/auth/${subPath}`;
    }
  }
  return `/api/auth/${subPath}`;
};

export function useEmailAuth() {
  const [state, setState] = useState<EmailAuthState>(INITIAL_STATE);
  const stateVersionRef = useRef(0);
  const refreshAbortRef = useRef<AbortController | null>(null);

  const refresh = useCallback(async () => {
    if (typeof window === 'undefined') return null;
    refreshAbortRef.current?.abort();
    const controller = new AbortController();
    refreshAbortRef.current = controller;
    const version = ++stateVersionRef.current;

    try {
      const response = await fetch(resolveAuthEndpoint('me'), {
        method: 'GET',
        credentials: 'include',
        headers: { Accept: 'application/json' },
        cache: 'no-store',
        signal: controller.signal
      });
      if (version !== stateVersionRef.current) return null;
      if (!response.ok) {
        setState((prev) => ({ ...prev, loaded: true }));
        return null;
      }
      const data = await response.json();
      if (version !== stateVersionRef.current) return null;
      if (!data || typeof data !== 'object') {
        setState((prev) => ({ ...prev, loaded: true }));
        return null;
      }

      const next: EmailAuthState = {
        loaded: true,
        loginEnabled: Boolean(data.loginEnabled),
        loginReady: Boolean(data.loginReady),
        authenticated: Boolean(data.authenticated && data.user),
        dailyLimit: typeof data.dailyLimit === 'number' && data.dailyLimit > 0 ? data.dailyLimit : 10,
        cooldownSeconds: typeof data.cooldownSeconds === 'number' && data.cooldownSeconds > 0 ? data.cooldownSeconds : 60,
        codeTtlSeconds: typeof data.codeTtlSeconds === 'number' && data.codeTtlSeconds > 0 ? data.codeTtlSeconds : 300,
        user: data.user ?? null,
        quota: data.quota ?? null
      };
      setState(next);
      return next;
    } catch {
      if (version !== stateVersionRef.current) return null;
      setState((prev) => ({ ...prev, loaded: true }));
      return null;
    } finally {
      if (refreshAbortRef.current === controller) {
        refreshAbortRef.current = null;
      }
    }
  }, []);

  useEffect(() => {
    void refresh();
    const handlePageShow = (event: PageTransitionEvent) => {
      if (event.persisted) {
        void refresh();
      }
    };
    window.addEventListener('pageshow', handlePageShow);
    return () => {
      window.removeEventListener('pageshow', handlePageShow);
      refreshAbortRef.current?.abort();
    };
  }, [refresh]);

  const sendCode = useCallback(async (email: string): Promise<SendEmailCodeResponse> => {
    try {
      const response = await fetch(resolveAuthEndpoint('send-code'), {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ email })
      });
      const data = await response.json().catch(() => null);
      if (!response.ok || !data?.ok) {
        return {
          ok: false,
          cooldownSeconds: typeof data?.cooldownSeconds === 'number' ? data.cooldownSeconds : undefined,
          error: typeof data?.error === 'string' ? data.error : 'send_failed',
          message: typeof data?.message === 'string' ? data.message : '验证码发送失败，请稍后重试。'
        };
      }
      return {
        ok: true,
        maskedEmail: typeof data.maskedEmail === 'string' ? data.maskedEmail : undefined,
        cooldownSeconds: typeof data.cooldownSeconds === 'number' ? data.cooldownSeconds : 60,
        expiresInSeconds: typeof data.expiresInSeconds === 'number' ? data.expiresInSeconds : 300,
        message: typeof data.message === 'string' ? data.message : '验证码已发送，请查收邮件。'
      };
    } catch {
      return {
        ok: false,
        error: 'network_error',
        message: '网络连接异常，请稍后重试。'
      };
    }
  }, []);

  const submitAuthentication = useCallback(async (
    endpoint: 'verify-code' | 'complete-registration',
    details: { email: string; code: string } | { email: string; memberName: string }
  ): Promise<VerifyEmailCodeResponse> => {
    try {
      const response = await fetch(resolveAuthEndpoint(endpoint), {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(details)
      });
      const data = await response.json().catch(() => null);
      const isVerification = endpoint === 'verify-code';
      const registrationRequired = isVerification && data?.registrationRequired === true;
      if (!response.ok || !data?.ok || (!data.user && !registrationRequired)) {
        const fallback = isVerification
          ? { error: 'verify_failed', message: '验证码校验失败，请重试。' }
          : { error: 'registration_failed', message: '注册失败，请重试。' };
        return {
          ok: false,
          error: typeof data?.error === 'string' ? data.error : fallback.error,
          message: typeof data?.message === 'string' ? data.message : fallback.message
        };
      }
      if (registrationRequired) return { ok: true, registrationRequired };

      refreshAbortRef.current?.abort();
      stateVersionRef.current += 1;
      setState((prev) => ({
        ...prev,
        loaded: true,
        authenticated: true,
        user: data.user,
        quota: data.quota ?? prev.quota
      }));
      return {
        ok: true,
        authenticated: true,
        user: data.user,
        quota: data.quota ?? null,
        message: typeof data.message === 'string' ? data.message : '登录成功。'
      };
    } catch {
      return {
        ok: false,
        error: 'network_error',
        message: '网络连接异常，请稍后重试。'
      };
    }
  }, []);

  const verifyCode = useCallback(
    (email: string, code: string) => submitAuthentication('verify-code', { email, code }),
    [submitAuthentication]
  );

  const completeRegistration = useCallback(
    (email: string, memberName: string) => submitAuthentication('complete-registration', { email, memberName }),
    [submitAuthentication]
  );

  const logout = useCallback(async () => {
    refreshAbortRef.current?.abort();
    stateVersionRef.current += 1;
    try {
      await fetch(resolveAuthEndpoint('logout'), {
        method: 'POST',
        credentials: 'include',
        headers: { Accept: 'application/json' }
      });
    } catch {
      // 网络波动时仍清空前端登录态，下次刷新重新以服务端为准
    }
    setState((prev) => ({
      ...prev,
      authenticated: false,
      user: null,
      quota: null
    }));
  }, []);

  const syncQuota = useCallback((quota: FigureChatQuota | null) => {
    if (!quota) return;
    setState((prev) => {
      if (quota.scope !== 'account' || !prev.authenticated) return prev;
      return { ...prev, quota };
    });
  }, []);

  return {
    ...state,
    refresh,
    sendCode,
    verifyCode,
    completeRegistration,
    logout,
    syncQuota
  };
}
