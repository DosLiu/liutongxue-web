const DEFAULT_ALLOWED_ORIGINS = [
  "https://ai.liutongxue.com.cn",
  "https://test.liutongxue.com.cn",
  "https://dosliu.github.io",
  "http://localhost:5173",
  "http://127.0.0.1:5173"
];
const env = globalThis.process?.env ?? {};
const normalizeHeaderValue = (value) => Array.isArray(value) ? value[0] : typeof value === "string" ? value : void 0;
const trimTrailingSlash = (value) => value.replace(/\/+$/, "");
const parseAllowedOrigins = () => {
  const configured = env.ALLOWED_ORIGINS?.split(",").map((item) => trimTrailingSlash(item.trim())).filter(Boolean);
  return new Set(configured?.length ? configured : DEFAULT_ALLOWED_ORIGINS);
};
const getRequestHost = (req) => {
  const forwardedHost = normalizeHeaderValue(req?.headers?.["x-forwarded-host"]);
  const host = normalizeHeaderValue(req?.headers?.host);
  return (forwardedHost || host || "").split(",")[0].trim().toLowerCase();
};
const isSameOriginRequest = (req, origin) => {
  if (!origin) return false;
  const requestHost = getRequestHost(req);
  if (!requestHost) return false;
  try {
    const parsedOrigin = new URL(origin);
    if (parsedOrigin.host.toLowerCase() !== requestHost) return false;
    const isLocalHost = parsedOrigin.hostname === "localhost" || parsedOrigin.hostname === "127.0.0.1";
    const forwardedProto = normalizeHeaderValue(req?.headers?.["x-forwarded-proto"])?.split(",")[0].trim().toLowerCase();
    const requestIsHttps = forwardedProto === "https" || (!forwardedProto && env.NODE_ENV === "production" && !isLocalHost);
    if (requestIsHttps && parsedOrigin.protocol !== "https:") return false;
    return true;
  } catch {
    return false;
  }
};
const isAllowedOrigin = (origin, allowedOrigins) => {
  if (!origin) {
    return false;
  }
  return allowedOrigins.has(trimTrailingSlash(origin));
};
const isRequestOriginAllowed = (req, customAllowedOrigins) => {
  const requestOrigin = normalizeHeaderValue(req?.headers?.origin);
  if (!requestOrigin) return true;
  const normalizedOrigin = trimTrailingSlash(requestOrigin.trim());
  const allowedOrigins = customAllowedOrigins ?? parseAllowedOrigins();
  return isSameOriginRequest(req, normalizedOrigin) || isAllowedOrigin(normalizedOrigin, allowedOrigins);
};
const isCrossSiteAllowedOrigin = (req, customAllowedOrigins) => {
  const requestOrigin = normalizeHeaderValue(req?.headers?.origin);
  if (!requestOrigin) return false;
  const normalizedOrigin = trimTrailingSlash(requestOrigin.trim());
  if (isSameOriginRequest(req, normalizedOrigin)) return false;
  const allowedOrigins = customAllowedOrigins ?? parseAllowedOrigins();
  return isAllowedOrigin(normalizedOrigin, allowedOrigins);
};
const applyCors = (req, res, methods = "GET, POST, OPTIONS") => {
  const allowedOrigins = parseAllowedOrigins();
  const requestOrigin = normalizeHeaderValue(req.headers?.origin);
  const normalizedOrigin = requestOrigin ? trimTrailingSlash(requestOrigin.trim()) : void 0;
  const originAllowed = Boolean(
    normalizedOrigin && (isSameOriginRequest(req, normalizedOrigin) || isAllowedOrigin(normalizedOrigin, allowedOrigins))
  );
  const allowOrigin = originAllowed ? normalizedOrigin ?? DEFAULT_ALLOWED_ORIGINS[0] : DEFAULT_ALLOWED_ORIGINS[0];
  res.setHeader("Access-Control-Allow-Origin", allowOrigin);
  if (originAllowed) {
    res.setHeader("Access-Control-Allow-Credentials", "true");
  }
  res.setHeader("Access-Control-Allow-Methods", methods);
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("Vary", "Origin");
};
const assertAllowedPostRequest = (req, res, options = {}) => {
  const { requireJson = true, allowedOrigins } = options;
  const requestOrigin = normalizeHeaderValue(req?.headers?.origin);
  const secFetchSite = normalizeHeaderValue(req?.headers?.["sec-fetch-site"])?.trim().toLowerCase();

  if (requestOrigin && !isRequestOriginAllowed(req, allowedOrigins)) {
    json(res, 403, { error: "forbidden_origin", message: "不允许的请求来源。" });
    return false;
  }

  if (secFetchSite === "cross-site" && (!requestOrigin || !isRequestOriginAllowed(req, allowedOrigins))) {
    json(res, 403, { error: "forbidden_origin", message: "不允许的跨站请求。" });
    return false;
  }

  if (requireJson) {
    const contentType = normalizeHeaderValue(req?.headers?.["content-type"])?.trim().toLowerCase() ?? "";
    const isJsonContentType = contentType === "application/json" || contentType.startsWith("application/json;");
    if (contentType && !isJsonContentType) {
      json(res, 415, { error: "unsupported_media_type", message: "仅支持 application/json 请求。" });
      return false;
    }
  }

  return true;
};
const resolveCookieSameSite = (req) => (isSecureRequest(req) && isCrossSiteAllowedOrigin(req) ? "None" : "Lax");
const noStore = (res) => {
  res.setHeader("Cache-Control", "no-store");
};
const json = (res, statusCode, payload) => {
  noStore(res);
  res.status(statusCode).json(payload);
};
const redirect = (res, statusCode, location, cookies) => {
  noStore(res);
  if (cookies?.length) {
    res.setHeader("Set-Cookie", cookies);
  }
  res.setHeader("Location", location);
  res.status(statusCode).end();
};
const methodNotAllowed = (res) => {
  json(res, 405, { error: "Method not allowed." });
};
const handleOptionsRequest = (res) => {
  res.status(204).end();
};
const parseCookies = (cookieHeader) => {
  if (!cookieHeader) {
    return {};
  }
  return cookieHeader.split(";").map((part) => part.trim()).filter(Boolean).reduce((cookies, part) => {
    const separatorIndex = part.indexOf("=");
    if (separatorIndex <= 0) {
      return cookies;
    }
    const key = part.slice(0, separatorIndex).trim();
    const value = part.slice(separatorIndex + 1).trim();
    cookies[key] = value;
    return cookies;
  }, {});
};
const buildSetCookie = (name, value, options = {}) => {
  const parts = [`${name}=${value}`];
  parts.push(`Path=${options.path ?? "/"}`);
  if (typeof options.maxAge === "number") {
    parts.push(`Max-Age=${Math.max(0, Math.floor(options.maxAge))}`);
  }
  if (options.httpOnly !== false) {
    parts.push("HttpOnly");
  }
  if (options.sameSite) {
    parts.push(`SameSite=${options.sameSite}`);
  }
  if (options.secure) {
    parts.push("Secure");
  }
  return parts.join("; ");
};
const getRequestOrigin = (req) => normalizeHeaderValue(req.headers?.origin);
const getCookieHeader = (req) => normalizeHeaderValue(req.headers?.cookie);
const readJsonBody = (req) => {
  try {
    return { ok: true, body: req?.body };
  } catch {
    return { ok: false, body: undefined };
  }
};
const isSecureRequest = (req) => {
  const forwardedProto = normalizeHeaderValue(req.headers?.["x-forwarded-proto"])?.split(",")[0].trim().toLowerCase();
  const origin = getRequestOrigin(req)?.toLowerCase();
  return forwardedProto === "https" || origin?.startsWith("https://") || env.NODE_ENV === "production";
};
export {
  applyCors,
  assertAllowedPostRequest,
  buildSetCookie,
  getCookieHeader,
  getRequestOrigin,
  handleOptionsRequest,
  isCrossSiteAllowedOrigin,
  isRequestOriginAllowed,
  isSameOriginRequest,
  isSecureRequest,
  json,
  methodNotAllowed,
  noStore,
  parseCookies,
  readJsonBody,
  redirect,
  resolveCookieSameSite
};
