import assert from 'node:assert/strict';
import test from 'node:test';
import { getReasoningEffort, readModelReply } from '../api/_lib/chat-stream.js';
import { parseConnectTimeout, requestModelReply } from '../api/_lib/model-request.js';
import { requestFigureChat } from '../src/features/figure-chat/request.ts';

const eventHeaders = { 'Content-Type': 'text/event-stream; charset=utf-8' };
const encode = text => new TextEncoder().encode(text);
const event = data => 'data: ' + JSON.stringify(data) + '\r\n\r\n';
const modelEvent = delta => event({ choices: [{ delta }] });

test('model connect timeout is in milliseconds and only an explicit zero disables it', () => {
  for (const value of [undefined, '', '  ', '-1', '5.5', '10s', '2147483648']) {
    assert.equal(parseConnectTimeout(value), 30000);
  }
  assert.equal(parseConnectTimeout(' 60000 '), 60000);
  assert.equal(parseConnectTimeout('0'), 0);
});

const send = (onDelta, signal = new AbortController().signal) => requestModelReply('https://provider.invalid/private', {
  apiKey: 'secret-auth', payload: { messages: ['secret-message'], stream: true }, signal, onDelta
});

test('a failed connection is retried once before streaming, with no sensitive error data in logs', async t => {
  const logs = [];
  t.mock.method(console, 'warn', line => logs.push(line));
  t.mock.method(console, 'error', line => logs.push(line));
  const fetch = t.mock.method(globalThis, 'fetch', async () =>
    new Response(modelEvent({ content: '完成' }) + 'data: [DONE]\n\n', { headers: eventHeaders }));
  fetch.mock.mockImplementationOnce(async (url, init) => {
    const cause = Object.assign(new Error('secret-error'), { code: 'UND_ERR_CONNECT_TIMEOUT' });
    throw new TypeError(url + init.headers.Authorization + init.body, { cause });
  });
  const deltas = [];
  assert.deepEqual(await send(text => deltas.push(text)), { ok: true, reply: '完成' });
  assert.deepEqual(deltas, ['完成']);
  assert.equal(fetch.mock.callCount(), 2);
  const [a, b] = fetch.mock.calls.map(call => call.arguments[1]);
  assert.ok(a.dispatcher && a.dispatcher === b.dispatcher);
  assert.equal(a.body, b.body);
  assert.equal(logs.length, 1);
  assert.doesNotMatch(logs[0], /secret|provider|private/);
  const log = JSON.parse(logs[0]);
  assert.equal(log.code, 'UND_ERR_CONNECT_TIMEOUT');
  assert.equal(log.attempt, 1);
  assert.equal(log.retry, true);
});

test('never replay HTTP errors, ambiguous socket failures or a response that has started', async t => {
  const logs = [];
  t.mock.method(console, 'error', line => logs.push(line));
  const fetch = t.mock.method(globalThis, 'fetch', async () => new Response('secret-body', { status: 429 }));
  assert.deepEqual(await send(), { ok: false });
  fetch.mock.mockImplementation(async () => { throw Object.assign(new Error('secret'), { code: 'ECONNRESET' }); });
  await assert.rejects(send());
  fetch.mock.mockImplementation(async () => new Response(modelEvent({ content: '部分' }), { headers: eventHeaders }));
  const deltas = [];
  await assert.rejects(send(text => deltas.push(text)));
  assert.deepEqual(deltas, ['部分']);
  assert.equal(fetch.mock.callCount(), 3);
  assert.doesNotMatch(logs.join(''), /secret|部分/);
  assert.deepEqual(logs.map(line => JSON.parse(line).stage), ['http', 'fetch', 'read']);
  assert.equal(JSON.parse(logs[0]).status, 429);
});

test('disconnect during the retry delay cancels the second attempt', async t => {
  const controller = new AbortController();
  t.mock.method(console, 'warn', () => queueMicrotask(() => controller.abort()));
  const fetch = t.mock.method(globalThis, 'fetch', async () => { throw Object.assign(new Error(), { code: 'EAI_AGAIN' }); });
  await assert.rejects(send(undefined, controller.signal), { name: 'AbortError' });
  assert.equal(fetch.mock.callCount(), 1);
});

test('reasoning defaults to high for DeepSeek V4 only and respects supported overrides', () => {
  const id = 'deepseek-ai/DeepSeek-V4.1-Flash-1017';
  assert.equal(getReasoningEffort(id), 'high');
  for (const value of ['high', 'low', 'max', 'none']) {
    assert.equal(getReasoningEffort(id, value), value);
  }
  assert.equal(getReasoningEffort('deepseek-v4-flash', ' HIGH '), 'high');
  for (const value of ['auto', 'invalid', '']) assert.equal(getReasoningEffort(id, value), undefined);
  assert.equal(getReasoningEffort('gpt-4.1-mini', 'high'), undefined);
});

test('SSE handles split UTF-8, split CRLF, comments, reasoning and usage-only frames', async () => {
  const wire = ': ping\r\n\r\n' + modelEvent({ role: 'assistant', reasoning_content: '隐私' }) +
    modelEvent({ content: '中文🙂' }) + modelEvent({ content: '\n第二段' }) +
    event({ choices: [], usage: {} }) + 'data: [DONE]\n\n';
  const body = new ReadableStream({ start(controller) {
    for (const byte of encode(wire)) controller.enqueue(Uint8Array.of(byte));
    controller.close();
  } });
  const deltas = [];
  const reply = await readModelReply(new Response(body, { headers: eventHeaders }), async text => deltas.push(text));
  assert.deepEqual(deltas, ['中文🙂', '\n第二段']);
  assert.equal(reply, '中文🙂\n第二段');
});

test('upstream errors and incomplete replies cannot be mistaken for complete answers', async () => {
  for (const suffix of ['', 'data: broken\n\n', event({ error: { message: 'private' } }),
    event({ choices: [{ finish_reason: 'length' }] })]) {
    await assert.rejects(readModelReply(new Response(modelEvent({ content: '部分' }) + suffix, { headers: eventHeaders })));
  }
  assert.equal(await readModelReply(Response.json({ choices: [{ message: { content: '兼容回复' } }] })), '兼容回复');
});

test('browser sees text before completion, retries the guest handshake once, then uses final quota and polished text', async t => {
  let calls = 0;
  let writer;
  const body = new ReadableStream({ start(controller) { writer = controller; } });
  t.mock.method(globalThis, 'fetch', async (_url, options) => {
    assert.equal(JSON.parse(options.body).stream, true);
    if (!calls++) return Response.json({ reply: '', mode: 'mock', status: 'offline', error: 'guest_session_required' }, { status: 428 });
    return new Response(body, { headers: eventHeaders });
  });
  const first = Promise.withResolvers();
  const pending = requestFigureChat('/api/chat', {}, new AbortController().signal, first.resolve);
  writer.enqueue(encode(event({ delta: '第一段' })));
  assert.equal(await first.promise, '第一段');
  assert.equal(calls, 2);
  const result = { reply: '整理后的正文', status: 'api', mode: 'api', quota: { remaining: 4 } };
  writer.enqueue(encode(event({ delta: '第二段' }) + event({ result })));
  writer.close();
  assert.deepEqual((await pending).payload, result);
});

test('browser rejects a disconnected stream without resubmitting the prompt', async t => {
  const fetch = t.mock.method(globalThis, 'fetch', async () => new Response(event({ delta: '部分' }), { headers: eventHeaders }));
  await assert.rejects(requestFigureChat('/api/chat', {}, new AbortController().signal, () => {}), /without a result/);
  assert.equal(fetch.mock.callCount(), 1);
});
