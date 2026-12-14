type ApiRequest = {
  body?: unknown;
  headers?: Record<string, string | string[] | undefined>;
  query?: Record<string, string | string[] | undefined>;
  url?: string;
};

export type AuthStatus = 'disabled' | 'signed_out' | 'authenticated';

export type AuthSession = {
  avatarUrl?: string;
  displayName?: string;
  emailMasked?: string;
  expiresAt: string;
  issuedAt: string;
  loginType: 'email';
  memberTier?: 'free';
  provider: 'email';
  storage: 'cookie';
  subject: string;
};

export type SendEmailCodeResult =
  | {
      ok: true;
      statusCode: 200;
      cooldownSeconds: number;
      expiresInSeconds: number;
      maskedEmail: string;
      message: string;
    }
  | {
      ok: false;
      statusCode: number;
      error: string;
      message: string;
      cooldownSeconds?: number;
      missingEnv?: string[];
    };

type EmailSessionResult =
  | {
      ok: true;
      statusCode: 200;
      session: AuthSession;
    }
  | {
      ok: false;
      statusCode: number;
      error: string;
      message: string;
      missingEnv?: string[];
    };

export type VerifyEmailCodeResult = EmailSessionResult | {
  ok: true;
  statusCode: 200;
  registrationSubject: string;
};

export declare const getAuthConfig: () => {
  codeTtlSeconds: number;
  cooldownSeconds: number;
  dailyLimit: number;
  dailySendLimit: number;
  ipHourlySendLimit: number;
  isKvConfigured: boolean;
  isLoginReady: boolean;
  kv: {
    enabled: boolean;
    kvRestApiToken: string;
    kvRestApiUrl: string;
    mode: string;
  };
  loginEnabled: boolean;
  logoutRedirectUrl: string;
  missingLoginEnv: string[];
  provider: 'email';
  resendApiBaseUrl: string;
  resendApiKey: string;
  resendFromEmail: string;
  sessionCookieName: string;
  sessionSecret: string;
  sessionTtlSeconds: number;
};

export declare const buildConfigErrorMessage: (missingEnv: string[]) => string;
export declare const normalizeEmail: (value: unknown) => string;
export declare const maskEmail: (email: string) => string;
export declare const parseJsonRequestBody: (body: unknown) => Record<string, unknown>;
export declare const requestEmailLoginCode: (rawEmail: unknown, req?: ApiRequest) => Promise<SendEmailCodeResult>;
export declare const verifyEmailLoginCode: (rawEmail: unknown, rawCode: unknown) => Promise<VerifyEmailCodeResult>;
export declare const buildSessionCookie: (session: AuthSession, req: ApiRequest) => Promise<string>;
export declare const buildClearedSessionCookie: (req: ApiRequest) => string;
export declare const buildRegistrationCookie: (subject: string, req: ApiRequest) => Promise<string>;
export declare const buildClearedRegistrationCookie: (req: ApiRequest) => string;
export declare const completeEmailRegistration: (rawEmail: unknown, rawMemberName: unknown, req: ApiRequest) =>
  Promise<EmailSessionResult>;
export declare const getSessionUser: (session: AuthSession) => AuthSession;
export declare const respondWithEmailSession: (
  req: ApiRequest,
  res: Parameters<typeof import('./http.js').json>[0],
  session: AuthSession,
  message: string
) => Promise<void>;
export declare const readSessionFromRequest: (req: ApiRequest) => Promise<AuthSession | null>;
export declare const buildLogoutRedirectUrl: () => string;
