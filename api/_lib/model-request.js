// Server only. Keep the model connection pool separate from GitHub, Redis and the browser.
import { setTimeout as delay } from 'node:timers/promises';
import { Agent } from 'undici';
import { readModelReply } from './chat-stream.js';

export function parseConnectTimeout(value) {
  const raw = value?.trim();
  return raw && /^\d+$/.test(raw) && Number(raw) <= 2_147_483_647 ? Number(raw) : 30_000;
}

const connectTimeoutMs = parseConnectTimeout(process.env.MODEL_CONNECT_TIMEOUT_MS);
const dispatcher = new Agent({ connectTimeout: connectTimeoutMs });

// Selection and generation share connection settings, never an overall response deadline.
export function fetchModel(url, init) {
  return fetch(url, { ...init, dispatcher });
}

const connectFailures = new Set([
  'UND_ERR_CONNECT_TIMEOUT', 'ECONNREFUSED', 'EAI_AGAIN', 'ENOTFOUND', 'ENETUNREACH', 'EHOSTUNREACH'
]);
const knownErrors = new Set([
  ...connectFailures, 'ETIMEDOUT', 'ECONNRESET', 'EPIPE', 'UND_ERR_SOCKET', 'UND_ERR_HEADERS_TIMEOUT',
  'UND_ERR_BODY_TIMEOUT', 'CERT_HAS_EXPIRED', 'ERR_TLS_CERT_ALTNAME_INVALID', 'UNABLE_TO_VERIFY_LEAF_SIGNATURE'
]);

function failedToConnect(error) {
  if (error instanceof AggregateError) return error.errors.length > 0 && error.errors.every(failedToConnect);
  return connectFailures.has(error?.code) || (error?.code === 'ETIMEDOUT' && error.syscall === 'connect');
}

// Never log the URL, headers, request/response bodies, raw messages or exception stacks.
export function logModelFailure(stage, started, { error, status, attempt = 1, retry = false } = {}) {
  const code = error?.cause?.code ?? error?.code;
  const record = JSON.stringify({
    event: 'model_request_failed', stage, attempt, retry, elapsedMs: Date.now() - started,
    connectTimeoutMs,
    status, code: knownErrors.has(code) ? code : error?.name === 'AbortError' ? 'ABORTED'
      : error instanceof SyntaxError ? 'INVALID_JSON' : undefined
  });
  if (retry || stage === 'router') console.warn(record);
  else console.error(record);
}

export async function requestModelReply(url, { apiKey, payload, signal, onDelta }) {
  const init = {
    signal, method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  };
  let response;
  let attempt = 1;
  let started;
  for (;;) {
    signal.throwIfAborted();
    started = Date.now();
    try {
      response = await fetchModel(url, init);
      break;
    } catch (error) {
      if (signal.aborted) throw error;
      // A POST may already have been billed if a socket breaks after sending.
      const connecting = failedToConnect(error?.cause ?? error);
      const retry = connecting && attempt === 1;
      logModelFailure(connecting ? 'connect' : 'fetch', started, { error, attempt, retry });
      if (!retry) throw error;
      await delay(300, undefined, { signal });
      attempt++;
    }
  }

  // Never replay an HTTP response or a partially read stream.
  if (!response.ok) {
    logModelFailure('http', started, { status: response.status, attempt });
    await response.body?.cancel().catch(() => undefined);
    return { ok: false };
  }
  try {
    const reply = await readModelReply(response, onDelta);
    if (!reply?.trim()) logModelFailure('empty', started, { attempt });
    return { ok: true, reply };
  } catch (error) {
    if (!signal.aborted) logModelFailure('read', started, { error, attempt });
    throw error;
  }
}
