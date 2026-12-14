import { completeEmailRegistration, parseJsonRequestBody, respondWithEmailSession } from '../_lib/auth.js';
import { applyCors, assertAllowedPostRequest, handleOptionsRequest, json, methodNotAllowed, readJsonBody } from '../_lib/http.js';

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
    json(res, 400, { error: 'invalid_json', message: '请求体 JSON 格式不正确。', provider: 'email' });
    return;
  }

  const body = parseJsonRequestBody(parsedBody.body);
  const result = await completeEmailRegistration(body.email, body.memberName, req);
  if (!result.ok) {
    json(res, result.statusCode, { error: result.error, message: result.message, provider: 'email' });
    return;
  }

  await respondWithEmailSession(req, res, result.session, '注册成功。');
}
