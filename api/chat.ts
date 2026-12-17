import { once } from 'node:events';
import { readSessionFromRequest } from './_lib/auth.js';
import { getReasoningEffort } from './_lib/chat-stream.js';
import { requestModelReply } from './_lib/model-request.js';
import { assertAllowedPostRequest, readJsonBody } from './_lib/http.js';
import {
  applyFigureChatCors,
  buildFigureChatMockResponse,
  buildFigureChatResponse,
  getFigureChatHealthPayload,
  getFigureChatModelDefinition,
  normalizeChatTargetId,
  normalizeFigureChatText,
  parseFigureChatAllowedOrigins,
  parseFigureChatRequestBody,
  polishZhangYimingReply,
  resolveFigureChatDirectReply,
  sanitizeFigureChatMessages,
  trimTrailingSlash,
  type FigureChatQuota,
  type FigureChatApiResponse
} from './_lib/figure-chat.js';
import { getAccountQuotaSnapshot, reserveAccountQuotaSlot, rollbackAccountQuotaSlot } from './_lib/quota.js';
import { buildDigitalHumanSystemPrompt, loadDigitalHumanKnowledge } from './_lib/digital-human-skill.js';
import {
  buildBookshelfBookFallbackPrompt,
  buildBookshelfSystemPrompt,
  buildDigitalHumanBookshelfAppendix,
  hasBookshelfBookSkill,
  loadBookshelfBookSkill,
  loadBookshelfCatalog,
  loadBookshelfSkillsByIds,
  selectBookshelfBooksForQuery
} from './_lib/bookshelf-skill.js';
import { buildRemoteFigureSkillSystemPrompt, hasRemoteFigureSkill, loadRemoteFigureSkill } from './_lib/remote-skill.js';
import {
  commitGuestQuotaSlot, getFreshGuestQuotaSnapshot, getGuestQuotaSnapshot, getUnavailableGuestQuota,
  keepGuestQuotaAlive, readOrCreateGuestIdentity, reserveGuestQuotaSlot, rollbackGuestQuotaSlot,
  type GuestReservation
} from './_lib/guest-quota.js';

const env = ((globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env ?? {});

export default async function handler(req: any, res: any) {
  const allowedOrigins = parseFigureChatAllowedOrigins(env.ALLOWED_ORIGINS);
  applyFigureChatCors(req, res, allowedOrigins);
  res.setHeader('Cache-Control', 'no-store');

  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }

  const session = req.method === 'GET' || req.method === 'POST' ? await readSessionFromRequest(req) : null;
  const subject = session?.subject;

  if (req.method === 'GET') {
    const quota = subject ? await getAccountQuotaSnapshot(subject) : await getGuestQuotaSnapshot(readOrCreateGuestIdentity(req, res).identity);
    const sendHealth = (payload: ReturnType<typeof getFigureChatHealthPayload>) => res.status(200).json({ ...payload, quota });
    if (env.OPENAI_API_KEY && !quota.enforced) {
      sendHealth(buildFigureChatResponse({ reply: '', mode: 'mock', status: 'offline', reason: quota.reason || '次数校验暂时不可用。', shouldConsume: false }));
      return;
    }
    if (req.query?.figureId === 'liu-dongsheng') {
      if (!env.OPENAI_API_KEY || !env.DIGITAL_HUMAN_GITHUB_TOKEN) {
        sendHealth(buildFigureChatResponse({ reply: '', mode: 'mock', status: 'offline', reason: '数字分身服务尚未配置完成。', shouldConsume: false }));
        return;
      }
      try {
        const knowledge = await loadDigitalHumanKnowledge(env.DIGITAL_HUMAN_GITHUB_TOKEN);
        sendHealth(buildFigureChatResponse({ reply: '', mode: 'api', status: 'api', reason: knowledge.stale ? '资料暂时未能更新，当前使用上次成功读取的版本。' : '资料已连接，模型将在对话时验证。', shouldConsume: false }));
      } catch {
        sendHealth(buildFigureChatResponse({ reply: '', mode: 'mock', status: 'offline', reason: '数字分身资料暂时无法连接。', shouldConsume: false }));
      }
      return;
    }
    sendHealth(getFigureChatHealthPayload(Boolean(env.OPENAI_API_KEY)));
    return;
  }

  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  if (!assertAllowedPostRequest(req, res, { requireJson: true, allowedOrigins })) {
    return;
  }

  const parsedBody = readJsonBody(req);
  if (!parsedBody.ok) {
    res.status(400).json({ error: 'invalid_json', message: '请求体 JSON 格式不正确。' });
    return;
  }

  const body = parseFigureChatRequestBody(parsedBody.body);
  const figureId = normalizeChatTargetId(body.figureId);
  const bookId = typeof body.bookId === 'string' ? body.bookId.trim() : '';
  const messages = sanitizeFigureChatMessages(body.messages);
  const latestUserMessage = [...messages].reverse().find((item) => item.role === 'user');
  const content = latestUserMessage?.content || '';

  if (!content) {
    res.status(400).json({ error: 'Message content is required.' });
    return;
  }

  const apiKey = env.OPENAI_API_KEY;
  const hasApiKey = Boolean(apiKey);
  const model = env.OPENAI_MODEL || 'gpt-4.1-mini';
  const baseUrl = trimTrailingSlash(env.OPENAI_BASE_URL || 'https://api.openai.com/v1');
  const figureDefinition = getFigureChatModelDefinition(figureId);
  const remoteSkillToken = env.FIGURE_SKILL_GITHUB_TOKEN || env.DIGITAL_HUMAN_GITHUB_TOKEN;
  const bookshelfSkillsEnabled = env.BOOKSHELF_SKILLS_ENABLED !== 'false';
  let systemPrompt = figureDefinition.systemPrompt;
  let usingStaleKnowledge = false;
  if (figureId === 'liu-dongsheng' && apiKey && !env.DIGITAL_HUMAN_GITHUB_TOKEN?.trim()) {
    res.status(200).json(buildFigureChatMockResponse(figureId, content, '数字分身资料暂时无法连接，请稍后再试。', 'offline'));
    return;
  }
  const remoteSkillsEnabled = env.FIGURE_SKILLS_REMOTE_ENABLED !== 'false' &&
    Boolean(remoteSkillToken?.trim() || env.FIGURE_SKILLS_REMOTE_ENABLED === 'true');
  const shouldUseRemoteFigureSkill = Boolean(hasApiKey && hasRemoteFigureSkill(figureId) && remoteSkillsEnabled);
  const directReply = shouldUseRemoteFigureSkill ? null : resolveFigureChatDirectReply(figureId, content);
  const shouldUseDirectReply = Boolean(directReply);
  const shouldCallModel = hasApiKey && !shouldUseDirectReply;
  let accountQuota: FigureChatQuota | undefined;
  let reservedAccountQuota = false;
  let quotaReservationDate: Date | undefined;
  let guestReservation: GuestReservation | undefined;
  const restoreQuota = async () => {
    if (guestReservation) {
      const reservation = guestReservation;
      guestReservation = undefined;
      return rollbackGuestQuotaSlot(reservation);
    }
    if (reservedAccountQuota && subject) {
      reservedAccountQuota = false;
      return rollbackAccountQuotaSlot(subject, quotaReservationDate);
    }
    return accountQuota;
  };

  if (subject) {
    if (shouldCallModel) {
      quotaReservationDate = new Date();
      const reservation = await reserveAccountQuotaSlot(subject, quotaReservationDate);
      accountQuota = reservation.quota;
      reservedAccountQuota = reservation.reserved;

      if (!reservation.allowed) {
        const unavailable = reservation.quota.mode === 'unavailable';
        res.status(unavailable ? 503 : 429).json(
          buildFigureChatResponse({
            error: unavailable ? 'quota_unavailable' : 'quota_exhausted',
            quota: reservation.quota,
            reply: '',
            mode: unavailable ? 'mock' : 'api',
            status: unavailable ? 'offline' : 'api',
            reason: reservation.quota.reason || '当前账号今日次数已用完。',
            shouldConsume: false
          })
        );
        return;
      }
    } else {
      accountQuota = await getAccountQuotaSnapshot(subject);

      if (accountQuota.exhausted) {
        res.status(429).json(
          buildFigureChatResponse({
            error: 'quota_exhausted',
            quota: accountQuota,
            reply: '',
            mode: 'mock',
            status: 'mock',
            reason: accountQuota.reason || '当前账号今日次数已用完。',
            shouldConsume: false
          })
        );
        return;
      }
    }
  }

  if (!subject && shouldCallModel) {
    const guest = readOrCreateGuestIdentity(req, res);
    if (!guest.identity || guest.created) {
      const quota = guest.identity ? getFreshGuestQuotaSnapshot() : getUnavailableGuestQuota();
      const ready = Boolean(quota.enforced);
      res.status(ready ? 428 : 503).json(buildFigureChatResponse({
        error: ready ? 'guest_session_required' : 'guest_quota_unavailable', quota, reply: '', mode: 'mock', status: 'offline',
        reason: ready ? '需要启用浏览器 Cookie 才能使用游客体验，请重试。' : quota.reason || '游客体验暂时不可用。',
        shouldConsume: false
      }));
      return;
    }
    const reservation = await reserveGuestQuotaSlot(guest.identity);
    accountQuota = reservation.quota;
    guestReservation = reservation.reservation;
    if (!reservation.allowed) {
      const exhausted = Boolean(reservation.quota.exhausted);
      res.status(exhausted ? 429 : 503).json(buildFigureChatResponse({
        error: exhausted ? 'quota_exhausted' : 'guest_quota_unavailable', quota: reservation.quota,
        reply: '', mode: 'mock', status: exhausted ? 'mock' : 'offline',
        reason: reservation.quota.reason || '游客体验暂时不可用。', shouldConsume: false
      }));
      return;
    }
  }

  if (directReply) {
    res.status(200).json(
      buildFigureChatResponse({
        quota: accountQuota,
        reply: figureId === 'zhang-yiming' ? polishZhangYimingReply(directReply.reply, content) : directReply.reply,
        mode: 'mock',
        status: 'mock',
        reason: directReply.reason,
        shouldConsume: false
      })
    );
    return;
  }

  if (!apiKey) {
    res.status(200).json(buildFigureChatMockResponse(figureId, content, '当前未配置模型 key，已自动切到演示模式。', 'mock', accountQuota));
    return;
  }

  const stream = body.stream === true;
  const controller = new AbortController();
  const onClose = () => controller.abort();
  res.once?.('close', onClose);
  const stopRenewal = guestReservation && keepGuestQuotaAlive(guestReservation);
  let heartbeat: ReturnType<typeof setInterval> | undefined;
  let sentText = false;
  const writeDelta = async (delta: string) => {
    controller.signal.throwIfAborted();
    if (res.write('data: ' + JSON.stringify({ delta }) + '\n\n') === false) {
      await once(res, 'drain', { signal: controller.signal });
    }
    sentText = true;
  };
  const finish = (payload: FigureChatApiResponse, status = 200) => {
    if (controller.signal.aborted || res.destroyed || res.writableEnded) return;
    if (!stream) return res.status(status).json(payload);
    res.end('data: ' + JSON.stringify({ result: payload }) + '\n\n');
  };

  try {
    if (res.destroyed) throw new Error('Client disconnected');
    if (stream) {
      res.status(200);
      res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
      res.setHeader('Cache-Control', 'no-store, no-transform');
      res.setHeader('X-Accel-Buffering', 'no');
      res.write(': connected\n\n');
      heartbeat = setInterval(() => {
        if (!controller.signal.aborted && !res.writableNeedDrain) res.write(': keep-alive\n\n');
      }, 15_000);
    }

    let usingRemoteFigureSkill = false;
    const bookshelfLlmConfig = {
      signal: controller.signal,
      enabled: env.BOOKSHELF_LLM_ROUTER_ENABLED !== 'false',
      apiKey,
      baseUrl,
      model,
      routerModel: env.BOOKSHELF_ROUTER_MODEL?.trim() || model
    };
    if (figureId === 'liu-dongsheng') {
      const [knowledgeResult, catalogResult] = await Promise.allSettled([
        loadDigitalHumanKnowledge(env.DIGITAL_HUMAN_GITHUB_TOKEN),
        bookshelfSkillsEnabled ? loadBookshelfCatalog(remoteSkillToken) : Promise.resolve(null)
      ]);
      if (knowledgeResult.status === 'rejected') {
        const quota = await restoreQuota();
        finish(buildFigureChatMockResponse(figureId, content, '数字分身资料暂时无法连接，请稍后再试。', 'offline', quota));
        return;
      }
      const knowledge = knowledgeResult.value;
      systemPrompt = buildDigitalHumanSystemPrompt(knowledge);
      usingStaleKnowledge = Boolean(knowledge.stale);

      if (bookshelfSkillsEnabled && catalogResult.status === 'fulfilled' && catalogResult.value) {
        try {
          const catalog = catalogResult.value;
          const selection = await selectBookshelfBooksForQuery({
            catalog,
            messages,
            mode: 'digital-human',
            llmConfig: bookshelfLlmConfig
          });
          const bookshelfSnapshots = selection.bookIds.length
            ? await loadBookshelfSkillsByIds(selection.bookIds, remoteSkillToken, catalog)
            : [];
          const appendix = buildDigitalHumanBookshelfAppendix(bookshelfSnapshots, catalog);
          if (appendix) {
            systemPrompt = `${systemPrompt}\n${appendix}`;
          }
        } catch {
          // Keep core digital human prompt when bookshelf skill sync is transiently unavailable.
        }
      }
    } else if (figureId === 'bookshelf' && bookshelfSkillsEnabled) {
      try {
        const catalog = await loadBookshelfCatalog(remoteSkillToken);
        if (hasBookshelfBookSkill(bookId, catalog)) {
          const snapshots = [await loadBookshelfBookSkill(bookId, remoteSkillToken, catalog)];
          if (snapshots.length) {
            systemPrompt = buildBookshelfSystemPrompt(bookId, snapshots, catalog);
          }
        } else {
          const selection = await selectBookshelfBooksForQuery({
            catalog,
            messages,
            mode: 'bookshelf',
            llmConfig: bookshelfLlmConfig
          });
          const snapshots = selection.bookIds.length
            ? await loadBookshelfSkillsByIds(selection.bookIds, remoteSkillToken, catalog)
            : [];
          systemPrompt = buildBookshelfSystemPrompt('all', snapshots, catalog);
        }
      } catch {
        // Preserve single-book scoping when remote bookshelf sync fails, otherwise keep BOOKSHELF_FALLBACK_SYSTEM_PROMPT.
        const singleBookFallback = bookId ? buildBookshelfBookFallbackPrompt(bookId) : '';
        if (singleBookFallback) {
          systemPrompt = singleBookFallback;
        }
      }
    } else if (figureId === 'bookshelf' && bookId) {
      const singleBookFallback = buildBookshelfBookFallbackPrompt(bookId);
      if (singleBookFallback) {
        systemPrompt = singleBookFallback;
      }
    } else if (shouldUseRemoteFigureSkill) {
      try {
        const remoteSkill = await loadRemoteFigureSkill(figureId, remoteSkillToken);
        systemPrompt = buildRemoteFigureSkillSystemPrompt(figureId, remoteSkill);
        usingRemoteFigureSkill = true;
      } catch {
        // Keep the built-in systemPrompt as fallback when remote skill loading fails.
      }
    }

    controller.signal.throwIfAborted();
    const response = await requestModelReply(`${baseUrl}/chat/completions`, {
      apiKey,
      payload: {
        model,
        reasoning_effort: getReasoningEffort(model, env.OPENAI_REASONING_EFFORT),
        ...(stream ? { stream: true } : {}),
        temperature: figureDefinition.temperature ?? 0.1,
        messages: [{ role: 'system', content: systemPrompt }, ...messages]
      },
      onDelta: stream ? writeDelta : undefined,
      signal: controller.signal
    });

    if (!response.ok) {
      const restoredQuota = await restoreQuota();
      finish(
        buildFigureChatMockResponse(
          figureId,
          content,
          figureId === 'liu-dongsheng' ? '数字分身暂时无法连接模型，请稍后再试。' : '模型接口返回异常，已自动切到演示模式。',
          'mock',
          restoredQuota
        )
      );
      return;
    }

    const reply = normalizeFigureChatText(response.reply);
    controller.signal.throwIfAborted();
    const finalReply = figureId === 'zhang-yiming' && !usingRemoteFigureSkill ? polishZhangYimingReply(reply, content) : reply;

    if (!finalReply) {
      const restoredQuota = await restoreQuota();
      finish(buildFigureChatMockResponse(figureId, content, '模型接口返回了空内容，已自动切到演示模式。', 'mock', restoredQuota));
      return;
    }

    let replyQuota = accountQuota;
    if (guestReservation) {
      const reservation = guestReservation;
      const quota = await commitGuestQuotaSlot(reservation);
      if (!quota.enforced) {
        const restoredQuota = await restoreQuota();
        finish(buildFigureChatResponse({
          error: 'guest_quota_unavailable', quota: restoredQuota ?? quota, reply: '', mode: 'mock', status: 'offline',
          reason: '游客体验次数暂时无法校验，请稍后重试。', shouldConsume: false
        }), 503);
        return;
      }
      guestReservation = undefined;
      replyQuota = Date.parse(reservation.resetAt) <= Date.now() ? await getGuestQuotaSnapshot(reservation.identity) : quota;
    } else if (subject && replyQuota?.resetAt && Date.parse(replyQuota.resetAt) <= Date.now()) {
      replyQuota = await getAccountQuotaSnapshot(subject);
    }
    finish(
      buildFigureChatResponse({
        quota: replyQuota,
        reply: finalReply,
        mode: 'api',
        status: 'api',
        reason: usingStaleKnowledge ? '资料暂时未能更新，当前使用上次成功读取的版本。' : '当前回复来自真实模型。',
        shouldConsume: true
      })
    );
  } catch {
    const restoredQuota = await restoreQuota();
    if (sentText) {
      finish(buildFigureChatResponse({
        error: 'stream_interrupted', reply: '', quota: restoredQuota, mode: 'api', status: 'offline',
        reason: '回复中断，请重新发送。', shouldConsume: false
      }));
    } else {
      const reason = figureId === 'liu-dongsheng'
        ? '数字分身暂时无法连接模型，请稍后再试。'
        : '当前环境未连上模型 API，已自动切到演示模式。';
      finish(buildFigureChatMockResponse(figureId, content, reason, 'mock', restoredQuota));
    }
  } finally {
    clearInterval(heartbeat);
    stopRenewal?.();
    res.off?.('close', onClose);
  }
}
