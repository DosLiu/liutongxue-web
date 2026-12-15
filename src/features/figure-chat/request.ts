import { isFigureChatApiResponse, type RequestBody } from '../../../api/_lib/figure-chat.js';
import { readEventData } from '../../../api/_lib/chat-stream.js';

export const isStaticChatResponse = (response: Response) => response.status === 404 || response.status === 405 ||
  (response.ok && response.headers.get('content-type')?.includes('text/html'));

export async function requestFigureChatHealth(apiUrl: string, signal: AbortSignal, allowStaticFallback = false) {
  const response = await fetch(apiUrl, { method: 'GET', credentials: 'include', signal });
  if (allowStaticFallback && isStaticChatResponse(response)) return null;
  const payload = await response.json().catch(() => null);
  if (!response.ok || !isFigureChatApiResponse(payload)) throw new Error('Invalid chat health response');
  return payload;
}

async function readChatStream(response: Response, onProgress?: (text: string) => void) {
  let text = '';
  let lastUpdate = -Infinity;
  for await (const data of readEventData(response.body)) {
    const frame = JSON.parse(data);
    // The terminal result owns quota, server-side polishing and error handling.
    if (isFigureChatApiResponse(frame.result)) return frame.result;
    if (typeof frame.delta !== 'string') throw new Error('Invalid chat event');
    text += frame.delta;
    const now = performance.now();
    if (now - lastUpdate >= 32) {
      lastUpdate = now;
      onProgress?.(text);
    }
  }
  throw new Error('Chat stream ended without a result');
}

export async function requestFigureChat(
  apiUrl: string,
  body: RequestBody,
  signal: AbortSignal,
  onProgress?: (text: string) => void
) {
  const send = async () => {
    const response = await fetch(apiUrl, {
      method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(onProgress ? { ...body, stream: true } : body), signal
    });
    if (response.headers.get('content-type')?.includes('text/event-stream')) {
      return { response, payload: await readChatStream(response, onProgress) };
    }
    const raw = await response.json().catch(() => null);
    return { response, payload: isFigureChatApiResponse(raw) ? raw : null };
  };
  const result = await send();
  // A first visit can receive its anonymous cookie here if the health request failed.
  if (result.response.status === 428 && result.payload?.error === 'guest_session_required') return send();
  return result;
}
