// Shared by the OpenAI-compatible upstream and our browser client. Network
// chunks may split both UTF-8 code points and SSE line/event boundaries.
export async function* readEventData(body) {
  if (!body) throw new Error('Missing event stream');
  const reader = body.getReader();
  const decoder = new TextDecoder('utf-8', { fatal: true });
  let buffer = '';
  let data = [];
  try {
    while (true) {
      const { done, value } = await reader.read();
      buffer += decoder.decode(value, { stream: !done });
      let start = 0;
      for (let i = 0; i < buffer.length; i++) {
        const char = buffer[i];
        if (char !== '\r' && char !== '\n') continue;
        if (char === '\r' && i + 1 === buffer.length && !done) break;
        const line = buffer.slice(start, i);
        if (char === '\r' && buffer[i + 1] === '\n') i++;
        start = i + 1;
        if (!line && data.length) {
          yield data.join('\n');
          data = [];
        } else if (line.startsWith('data:')) {
          data.push(line.slice(5).replace(/^ /, ''));
        }
      }
      buffer = buffer.slice(start);
      if (done) break;
    }
  } finally {
    await reader.cancel().catch(() => undefined);
    reader.releaseLock();
  }
}

export function getReasoningEffort(model, configured = 'high') {
  // Do not send DeepSeek-specific options to unrelated OpenAI-compatible models.
  if (!/^(?:deepseek-ai\/)?deepseek-v4(?:\.\d+)?-(?:flash|pro)(?:[-:]|$)/i.test(model.trim())) return undefined;
  const value = configured.trim().toLowerCase();
  return ['none', 'low', 'high', 'max'].includes(value) ? value : undefined;
}

export async function readModelReply(response, onDelta) {
  if (!response.headers.get('content-type')?.includes('text/event-stream')) {
    // Some compatible providers ignore stream=true and return one JSON response.
    const data = await response.json();
    const choice = data?.choices?.[0];
    if (data?.error || (choice?.finish_reason && choice.finish_reason !== 'stop')) throw new Error('Incomplete reply');
    return choice?.message?.content;
  }

  let reply = '';
  let finished = false;
  for await (const data of readEventData(response.body)) {
    if (data.trim() === '[DONE]') return reply;
    const frame = JSON.parse(data);
    if (frame.error) throw new Error('Model stream error');
    const choice = frame.choices?.[0];
    if (!choice) continue; // usage-only chunks
    if (choice.finish_reason && choice.finish_reason !== 'stop') throw new Error('Incomplete reply');
    // Only forward visible answer text. In particular, never forward reasoning_content.
    const delta = choice.delta?.content;
    if (typeof delta === 'string' && delta) {
      reply += delta;
      if (onDelta) await onDelta(delta);
    }
    if (choice.finish_reason === 'stop') finished = true;
  }
  if (!finished) throw new Error('Model stream closed early');
  return reply;
}
