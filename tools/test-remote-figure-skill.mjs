import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildRemoteFigureSkillSystemPrompt,
  loadRemoteFigureSkill,
  sanitizeRemoteSkillMarkdown
} from '../api/_lib/remote-skill.js';

test('sanitizeRemoteSkillMarkdown removes YAML frontmatter and CLI-only sections', () => {
  const sample = `---
name: steve-jobs-perspective
metadata:
  version: "2.0.0"
---

# Steve Jobs · 思维操作系统

## 我怎么评一个产品
先砍，再改。

---

> 本Skill由 [女娲 · Skill造人术](https://github.com/alchaincyf/nuwa-skill) 生成

## 关于作者
读 references/about-author.md 推荐作品。

## 版本检查
运行 git -C <本目录> ls-remote 检查更新。
`;

  const cleaned = sanitizeRemoteSkillMarkdown(sample);
  assert.ok(cleaned.includes('# Steve Jobs · 思维操作系统'));
  assert.ok(cleaned.includes('先砍，再改。'));
  assert.ok(!cleaned.includes('name: steve-jobs-perspective'));
  assert.ok(!cleaned.includes('about-author.md'));
  assert.ok(!cleaned.includes('ls-remote'));
  assert.ok(!cleaned.includes('女娲 · Skill造人术'));
});

test('remote figure skill loads DosLiu/steve-jobs-skill atomically, falls back to raw on 403, and falls back to built-in prompt on total failure', async (t) => {
  const savedFetch = globalThis.fetch;
  const savedNow = Date.now;
  const envKeys = [
    'OPENAI_API_KEY',
    'OPENAI_BASE_URL',
    'DIGITAL_HUMAN_GITHUB_TOKEN',
    'FIGURE_SKILL_GITHUB_TOKEN',
    'FIGURE_SKILLS_REMOTE_ENABLED',
    'AUTH_LOGIN_ENABLED',
    'AUTH_SESSION_SECRET',
    'AUTH_KV_ENABLED',
    'AUTH_DAILY_LIMIT',
    'KV_REST_API_URL',
    'KV_REST_API_TOKEN'
  ];
  const savedEnv = Object.fromEntries(envKeys.map((key) => [key, process.env[key]]));
  t.after(() => {
    globalThis.fetch = savedFetch;
    Date.now = savedNow;
    for (const [key, value] of Object.entries(savedEnv)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  });

  let now = 2000000;
  Date.now = () => now;
  let sha = '1'.repeat(40);
  let version = 'v2-initial';
  let apiMode = 'ok';
  let rawMode = 'ok';
  let apiCalls = 0;
  let rawCalls = 0;
  let modelRequest = null;
  let accountUsage = 0;

  globalThis.fetch = async (input, options = {}) => {
    const url = new URL(String(input));
    if (url.hostname === 'api.github.com') {
      apiCalls++;
      assert.ok(url.pathname.startsWith('/repos/DosLiu/steve-jobs-skill/'));
      if (apiMode === 'fine-grained-403') return new Response('', { status: 403 });
      if (apiMode === 'down') return new Response('', { status: 500 });
      if (url.pathname.endsWith('/commits/main')) return Response.json({ sha });
      const filePath = decodeURIComponent(url.pathname.split('/contents/')[1] || '');
      if (apiMode === 'missing-optional' && filePath === 'references/voice.md') {
        return new Response('', { status: 404 });
      }
      if (apiMode === 'partial-fail' && filePath === 'references/voice.md') {
        return new Response('', { status: 500 });
      }
      const rawText = filePath === 'SKILL.md'
        ? `---\nversion: ${version}\n---\n\n# Steve Jobs (${version})\n只做减法。\n\n## 版本检查\n不要执行 git。`
        : `# Voice (${version})\nStay hungry.`;
      const bytes = Buffer.from(rawText, 'utf8');
      return Response.json({
        type: 'file',
        encoding: 'base64',
        content: bytes.toString('base64'),
        size: bytes.length
      });
    }

    if (url.hostname === 'raw.githubusercontent.com') {
      rawCalls++;
      assert.ok(url.pathname.startsWith('/DosLiu/steve-jobs-skill/main/'));
      if (rawMode === 'down') return new Response('', { status: 500 });
      const filePath = url.pathname.slice('/DosLiu/steve-jobs-skill/main/'.length);
      if (rawMode === 'missing-optional' && filePath === 'references/voice.md') {
        return new Response('', { status: 404 });
      }
      const text = filePath === 'SKILL.md'
        ? `---\nversion: raw-${version}\n---\n\n# Steve Jobs Raw (${version})\n聚焦即说不。\n\n## 关于作者\n作者简介`
        : `# Raw Voice (${version})\nIt just wasn't great.`;
      return new Response(text, { status: 200 });
    }

    if (url.hostname === 'kv.example.test') {
      const commands = JSON.parse(options.body);
      return Response.json(commands.map(([command, script, _numKeys, _key, limitArg]) => {
        if (command === 'EVAL' && typeof script === 'string' && script.startsWith('-- account-quota-reserve-v1')) {
          const limit = Number(limitArg);
          if (accountUsage >= limit) return { result: [0, accountUsage] };
          accountUsage += 1;
          return { result: [1, accountUsage] };
        }
        if (command === 'EVAL' && typeof script === 'string' && script.startsWith('-- account-quota-rollback-v1')) {
          accountUsage = Math.max(0, accountUsage - 1);
          return { result: accountUsage };
        }
        return {
          result: command === 'INCR' ? ++accountUsage : command === 'DECR' ? --accountUsage : command === 'GET' ? accountUsage : 1
        };
      }));
    }

    assert.equal(url.href, 'https://example.test/v1/chat/completions');
    modelRequest = JSON.parse(options.body);
    return Response.json({ choices: [{ message: { content: '先砍掉一半功能。' } }] });
  };

  // 1. GitHub API atomic load + cache hit + SHA re-verify + partial rollback
  const token = 'test-figure-skill-token';
  const [first, concurrent] = await Promise.all([
    loadRemoteFigureSkill('steve-jobs', token),
    loadRemoteFigureSkill('steve-jobs', token)
  ]);
  assert.equal(first, concurrent);
  assert.equal(first.source, 'api');
  assert.equal(first.sha, sha);
  assert.deepEqual(first.documents.map((doc) => doc.path), ['SKILL.md', 'references/voice.md']);
  assert.ok(!first.documents[0].content.includes('不要执行 git'));
  assert.equal(apiCalls, 3);

  now += 60000;
  await loadRemoteFigureSkill('steve-jobs', token);
  assert.equal(apiCalls, 3, 'cache within 5 minutes should not refetch');

  now += 240001;
  const verified = await loadRemoteFigureSkill('steve-jobs', token);
  assert.equal(verified.documents, first.documents);
  assert.equal(apiCalls, 4, 'unchanged SHA reuses documents in one call');

  now += 300001;
  sha = '2'.repeat(40);
  version = 'v2-partial';
  apiMode = 'partial-fail';
  const partialStale = await loadRemoteFigureSkill('steve-jobs', token);
  assert.equal(partialStale.sha, first.sha);
  assert.equal(partialStale.stale, true);

  // 2. Optional file 404 still succeeds with SKILL.md
  now += 300001;
  version = 'v2-skill-only';
  apiMode = 'missing-optional';
  const skillOnly = await loadRemoteFigureSkill('steve-jobs', token);
  assert.deepEqual(skillOnly.documents.map((doc) => doc.path), ['SKILL.md']);
  assert.ok(skillOnly.documents[0].content.includes('v2-skill-only'));

  // 3. Fine-grained private token returning 403 on public fork falls back to raw.githubusercontent.com
  const fineGrainedToken = 'fine-grained-private-only-token';
  apiMode = 'fine-grained-403';
  rawMode = 'ok';
  const rawFallback = await loadRemoteFigureSkill('steve-jobs', fineGrainedToken);
  assert.equal(rawFallback.source, 'raw');
  assert.ok(rawCalls >= 2);
  assert.ok(rawFallback.documents[0].content.includes('Steve Jobs Raw'));
  assert.ok(!rawFallback.documents[0].content.includes('作者简介'));

  const wrappedPrompt = buildRemoteFigureSkillSystemPrompt('steve-jobs', rawFallback);
  assert.ok(wrappedPrompt.includes('网页端运行约束'));
  assert.ok(wrappedPrompt.includes('Steve Jobs Raw'));

  // 4. End-to-end api/chat.ts test: uses synced remote skill when available
  process.env.OPENAI_API_KEY = 'local-test-model-key';
  process.env.OPENAI_BASE_URL = 'https://example.test/v1';
  process.env.FIGURE_SKILL_GITHUB_TOKEN = fineGrainedToken;
  process.env.AUTH_LOGIN_ENABLED = 'true';
  process.env.AUTH_SESSION_SECRET = 'local-test-session-secret-long-enough';
  process.env.AUTH_KV_ENABLED = 'true';
  process.env.AUTH_DAILY_LIMIT = '10';
  process.env.KV_REST_API_URL = 'https://kv.example.test';
  process.env.KV_REST_API_TOKEN = 'local-test-kv-token';

  const { buildSessionCookie } = await import('../api/_lib/auth.js');
  const { default: handler } = await import('../api/chat.ts');
  const cookie = await buildSessionCookie({ subject: 'jobs-skill-user', expiresAt: new Date(now + 3600000).toISOString() }, { headers: {} });
  const invoke = async () => {
    const result = { statusCode: 0, body: null };
    const response = {
      setHeader() {},
      status(code) { result.statusCode = code; return this; },
      json(body) { result.body = body; return this; },
      end() { return this; }
    };
    await handler({
      method: 'POST',
      headers: { cookie },
      body: { figureId: 'steve-jobs', messages: [{ role: 'user', content: '这个产品怎么改？' }] }
    }, response);
    return result;
  };

  const remoteResult = await invoke();
  assert.equal(remoteResult.statusCode, 200);
  assert.equal(remoteResult.body.mode, 'api');
  assert.ok(modelRequest.messages[0].content.includes('Steve Jobs Raw'));
  assert.ok(modelRequest.messages[0].content.includes('网页端运行约束'));
  assert.ok(!JSON.stringify(remoteResult.body).includes(fineGrainedToken));

  // 5. End-to-end fallback to built-in JOBS_SYSTEM_PROMPT when both API and raw fail with no valid cache
  process.env.FIGURE_SKILL_GITHUB_TOKEN = 'fresh-token-no-cache';
  apiMode = 'down';
  rawMode = 'down';
  modelRequest = null;
  const fallbackResult = await invoke();
  assert.equal(fallbackResult.statusCode, 200);
  assert.equal(fallbackResult.body.mode, 'api');
  assert.ok(modelRequest.messages[0].content.includes('此模式激活后，直接以 Steve Jobs 的身份回应'), 'should fall back to built-in JOBS_SYSTEM_PROMPT');
});

test('zhang-yiming remote skill syncs from master branch and preserves synced reply without legacy rewrite', async (t) => {
  const savedFetch = globalThis.fetch;
  const envKeys = [
    'OPENAI_API_KEY',
    'OPENAI_BASE_URL',
    'FIGURE_SKILL_GITHUB_TOKEN',
    'AUTH_LOGIN_ENABLED',
    'AUTH_SESSION_SECRET',
    'AUTH_KV_ENABLED',
    'AUTH_DAILY_LIMIT',
    'KV_REST_API_URL',
    'KV_REST_API_TOKEN'
  ];
  const savedEnv = Object.fromEntries(envKeys.map((key) => [key, process.env[key]]));
  t.after(() => {
    globalThis.fetch = savedFetch;
    for (const [key, value] of Object.entries(savedEnv)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  });

  const sha = 'a'.repeat(40);
  let accountUsage = 0;
  let modelRequest = null;
  globalThis.fetch = async (input, options = {}) => {
    const url = new URL(String(input));
    if (url.hostname === 'api.github.com') {
      assert.ok(url.pathname.startsWith('/repos/DosLiu/zhang-yiming-skill/'));
      if (url.pathname.endsWith('/commits/master')) return Response.json({ sha });
      const filePath = decodeURIComponent(url.pathname.split('/contents/')[1] || '');
      if (filePath === 'references/voice.md') return new Response('', { status: 404 });
      assert.equal(filePath, 'SKILL.md');
      const raw = '---\nname: zhang-yiming-perspective\n---\n\n# 张一鸣 · 思维操作系统\n延迟满足感。\n\n## 关于作者\n花叔\n\n## 版本检查\ngit ls-remote';
      const bytes = Buffer.from(raw, 'utf8');
      return Response.json({ type: 'file', encoding: 'base64', content: bytes.toString('base64'), size: bytes.length });
    }
    if (url.hostname === 'kv.example.test') {
      const commands = JSON.parse(options.body);
      return Response.json(commands.map(([command, script, _numKeys, _key, limitArg]) => {
        if (command === 'EVAL' && typeof script === 'string' && script.startsWith('-- account-quota-reserve-v1')) {
          const limit = Number(limitArg);
          if (accountUsage >= limit) return { result: [0, accountUsage] };
          accountUsage += 1;
          return { result: [1, accountUsage] };
        }
        if (command === 'EVAL' && typeof script === 'string' && script.startsWith('-- account-quota-rollback-v1')) {
          accountUsage = Math.max(0, accountUsage - 1);
          return { result: accountUsage };
        }
        return {
          result: command === 'INCR' ? ++accountUsage : command === 'DECR' ? --accountUsage : command === 'GET' ? accountUsage : 1
        };
      }));
    }
    modelRequest = JSON.parse(options.body);
    return Response.json({ choices: [{ message: { content: '信息效率和飞轮都需要放在长期视角里看。' } }] });
  };

  process.env.OPENAI_API_KEY = 'local-test-model-key';
  process.env.OPENAI_BASE_URL = 'https://example.test/v1';
  process.env.FIGURE_SKILL_GITHUB_TOKEN = 'test-yiming-token';
  process.env.AUTH_LOGIN_ENABLED = 'true';
  process.env.AUTH_SESSION_SECRET = 'local-test-session-secret-long-enough';
  process.env.AUTH_KV_ENABLED = 'true';
  process.env.AUTH_DAILY_LIMIT = '10';
  process.env.KV_REST_API_URL = 'https://kv.example.test';
  process.env.KV_REST_API_TOKEN = 'local-test-kv-token';

  const { buildSessionCookie } = await import('../api/_lib/auth.js');
  const { default: handler } = await import('../api/chat.ts');
  const cookie = await buildSessionCookie({ subject: 'yiming-skill-user', expiresAt: new Date(Date.now() + 3600000).toISOString() }, { headers: {} });
  const result = { statusCode: 0, body: null };
  const res = {
    setHeader() {},
    status(code) { result.statusCode = code; return this; },
    json(body) { result.body = body; return this; },
    end() { return this; }
  };

  await handler({
    method: 'POST',
    headers: { cookie },
    body: { figureId: 'zhang-yiming', messages: [{ role: 'user', content: '怎么看待长期决策？' }] }
  }, res);

  assert.equal(result.statusCode, 200);
  assert.equal(result.body.mode, 'api');
  assert.ok(modelRequest.messages[0].content.includes('# 张一鸣 · 思维操作系统'));
  assert.ok(!modelRequest.messages[0].content.includes('git ls-remote'));
  assert.equal(result.body.reply, '信息效率和飞轮都需要放在长期视角里看。', 'synced skill reply should not be rewritten by legacy polishZhangYimingReply');
});

test('elon-musk remote skill syncs from main branch cleanly', async (t) => {
  const savedFetch = globalThis.fetch;
  const envKeys = [
    'OPENAI_API_KEY',
    'OPENAI_BASE_URL',
    'FIGURE_SKILL_GITHUB_TOKEN',
    'AUTH_LOGIN_ENABLED',
    'AUTH_SESSION_SECRET',
    'AUTH_KV_ENABLED',
    'AUTH_DAILY_LIMIT',
    'KV_REST_API_URL',
    'KV_REST_API_TOKEN'
  ];
  const savedEnv = Object.fromEntries(envKeys.map((key) => [key, process.env[key]]));
  t.after(() => {
    globalThis.fetch = savedFetch;
    for (const [key, value] of Object.entries(savedEnv)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  });

  const sha = 'b'.repeat(40);
  let accountUsage = 0;
  let modelRequest = null;
  globalThis.fetch = async (input, options = {}) => {
    const url = new URL(String(input));
    if (url.hostname === 'api.github.com') {
      assert.ok(url.pathname.startsWith('/repos/DosLiu/elon-musk-skill/'));
      if (url.pathname.endsWith('/commits/main')) return Response.json({ sha });
      const filePath = decodeURIComponent(url.pathname.split('/contents/')[1] || '');
      if (filePath === 'references/voice.md') return new Response('', { status: 404 });
      assert.equal(filePath, 'SKILL.md');
      const raw = '---\nname: elon-musk-perspective\n---\n\n# Elon Musk · 思维操作系统\n第一性原理。\n\n## 关于作者\n花叔\n\n## 版本检查\ngit ls-remote';
      const bytes = Buffer.from(raw, 'utf8');
      return Response.json({ type: 'file', encoding: 'base64', content: bytes.toString('base64'), size: bytes.length });
    }
    if (url.hostname === 'kv.example.test') {
      const commands = JSON.parse(options.body);
      return Response.json(commands.map(([command, script, _numKeys, _key, limitArg]) => {
        if (command === 'EVAL' && typeof script === 'string' && script.startsWith('-- account-quota-reserve-v1')) {
          const limit = Number(limitArg);
          if (accountUsage >= limit) return { result: [0, accountUsage] };
          accountUsage += 1;
          return { result: [1, accountUsage] };
        }
        if (command === 'EVAL' && typeof script === 'string' && script.startsWith('-- account-quota-rollback-v1')) {
          accountUsage = Math.max(0, accountUsage - 1);
          return { result: accountUsage };
        }
        return {
          result: command === 'INCR' ? ++accountUsage : command === 'DECR' ? --accountUsage : command === 'GET' ? accountUsage : 1
        };
      }));
    }
    modelRequest = JSON.parse(options.body);
    return Response.json({ choices: [{ message: { content: '先算白痴指数。' } }] });
  };

  process.env.OPENAI_API_KEY = 'local-test-model-key';
  process.env.OPENAI_BASE_URL = 'https://example.test/v1';
  process.env.FIGURE_SKILL_GITHUB_TOKEN = 'test-musk-token';
  process.env.AUTH_LOGIN_ENABLED = 'true';
  process.env.AUTH_SESSION_SECRET = 'local-test-session-secret-long-enough';
  process.env.AUTH_KV_ENABLED = 'true';
  process.env.AUTH_DAILY_LIMIT = '10';
  process.env.KV_REST_API_URL = 'https://kv.example.test';
  process.env.KV_REST_API_TOKEN = 'local-test-kv-token';

  const { buildSessionCookie } = await import('../api/_lib/auth.js');
  const { default: handler } = await import('../api/chat.ts');
  const cookie = await buildSessionCookie({ subject: 'musk-skill-user', expiresAt: new Date(Date.now() + 3600000).toISOString() }, { headers: {} });
  const result = { statusCode: 0, body: null };
  const res = {
    setHeader() {},
    status(code) { result.statusCode = code; return this; },
    json(body) { result.body = body; return this; },
    end() { return this; }
  };

  await handler({
    method: 'POST',
    headers: { cookie },
    body: { figureId: 'elon-musk', messages: [{ role: 'user', content: 'AI Agent赛道这么热，谁会赢？' }] }
  }, res);

  assert.equal(result.statusCode, 200);
  assert.equal(result.body.mode, 'api', 'remote skill should bypass legacy directReply when active');
  assert.ok(modelRequest.messages[0].content.includes('# Elon Musk · 思维操作系统'));
  assert.ok(!modelRequest.messages[0].content.includes('git ls-remote'));
  assert.equal(result.body.reply, '先算白痴指数。');
});

test('john-von-neumann and alan-turing remote skills sync from master branch and strip local resource pointers', async (t) => {
  const savedFetch = globalThis.fetch;
  const envKeys = [
    'OPENAI_API_KEY',
    'OPENAI_BASE_URL',
    'FIGURE_SKILL_GITHUB_TOKEN',
    'AUTH_LOGIN_ENABLED',
    'AUTH_SESSION_SECRET',
    'AUTH_KV_ENABLED',
    'AUTH_DAILY_LIMIT',
    'KV_REST_API_URL',
    'KV_REST_API_TOKEN'
  ];
  const savedEnv = Object.fromEntries(envKeys.map((key) => [key, process.env[key]]));
  t.after(() => {
    globalThis.fetch = savedFetch;
    for (const [key, value] of Object.entries(savedEnv)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  });

  const sha = 'd'.repeat(40);
  let accountUsage = 0;
  let modelRequest = null;
  globalThis.fetch = async (input, options = {}) => {
    const url = new URL(String(input));
    if (url.hostname === 'api.github.com') {
      if (url.pathname.startsWith('/repos/DosLiu/vonneumann-skill/')) {
        if (url.pathname.endsWith('/commits/master')) return Response.json({ sha });
        const filePath = decodeURIComponent(url.pathname.split('/contents/')[1] || '');
        const raw = filePath === 'SKILL.md'
          ? '---\nname: vonneumann-perspective\n---\n\n# 冯诺依曼视角 Skill\n\n## 按需资源\n读取 references/research.md。\n\n## 核心身份\n博弈论建模与计算架构直觉。'
          : '# 冯诺依曼研究资料\n极小化极大定理与冯诺依曼架构。';
        const bytes = Buffer.from(raw, 'utf8');
        return Response.json({ type: 'file', encoding: 'base64', content: bytes.toString('base64'), size: bytes.length });
      }
      if (url.pathname.startsWith('/repos/DosLiu/turing-skill/')) {
        if (url.pathname.endsWith('/commits/master')) return Response.json({ sha });
        const filePath = decodeURIComponent(url.pathname.split('/contents/')[1] || '');
        const raw = filePath === 'SKILL.md'
          ? '---\nname: turing-perspective\n---\n\n# 图灵视角 Skill\n\n## 按需资源\n读取 examples/demo-conversation.md。\n\n## 核心身份\n形式化定义与可计算性分析。'
          : '# 图灵研究资料\n图灵机与停机问题边界。';
        const bytes = Buffer.from(raw, 'utf8');
        return Response.json({ type: 'file', encoding: 'base64', content: bytes.toString('base64'), size: bytes.length });
      }
    }
    if (url.hostname === 'kv.example.test') {
      const commands = JSON.parse(options.body);
      return Response.json(commands.map(([command, script, _numKeys, _key, limitArg]) => {
        if (command === 'EVAL' && typeof script === 'string' && script.startsWith('-- account-quota-reserve-v1')) {
          const limit = Number(limitArg);
          if (accountUsage >= limit) return { result: [0, accountUsage] };
          accountUsage += 1;
          return { result: [1, accountUsage] };
        }
        if (command === 'EVAL' && typeof script === 'string' && script.startsWith('-- account-quota-rollback-v1')) {
          accountUsage = Math.max(0, accountUsage - 1);
          return { result: accountUsage };
        }
        return {
          result: command === 'INCR' ? ++accountUsage : command === 'DECR' ? --accountUsage : command === 'GET' ? accountUsage : 1
        };
      }));
    }
    modelRequest = JSON.parse(options.body);
    return Response.json({ choices: [{ message: { content: '先形式化输入与边界。' } }] });
  };

  process.env.OPENAI_API_KEY = 'local-test-model-key';
  process.env.OPENAI_BASE_URL = 'https://example.test/v1';
  process.env.FIGURE_SKILL_GITHUB_TOKEN = 'test-pioneer-token';
  process.env.AUTH_LOGIN_ENABLED = 'true';
  process.env.AUTH_SESSION_SECRET = 'local-test-session-secret-long-enough';
  process.env.AUTH_KV_ENABLED = 'true';
  process.env.AUTH_DAILY_LIMIT = '10';
  process.env.KV_REST_API_URL = 'https://kv.example.test';
  process.env.KV_REST_API_TOKEN = 'local-test-kv-token';

  const { buildSessionCookie } = await import('../api/_lib/auth.js');
  const { default: handler } = await import('../api/chat.ts');
  const cookie = await buildSessionCookie({ subject: 'pioneer-skill-user', expiresAt: new Date(Date.now() + 3600000).toISOString() }, { headers: {} });
  const invoke = async (body) => {
    modelRequest = null;
    const result = { statusCode: 0, body: null };
    const res = {
      setHeader() {},
      status(code) { result.statusCode = code; return this; },
      json(payload) { result.body = payload; return this; },
      end() { return this; }
    };
    await handler({ method: 'POST', headers: { cookie }, body }, res);
    return result;
  };

  const vnRes = await invoke({
    figureId: 'john-von-neumann',
    messages: [{ role: 'user', content: '对手降价怎么用博弈论应对？' }]
  });
  assert.equal(vnRes.statusCode, 200);
  assert.equal(vnRes.body.mode, 'api');
  assert.ok(modelRequest.messages[0].content.includes('博弈论建模与计算架构直觉'));
  assert.ok(modelRequest.messages[0].content.includes('极小化极大定理与冯诺依曼架构'));
  assert.ok(!modelRequest.messages[0].content.includes('按需资源'));

  const tuRes = await invoke({
    figureId: 'alan-turing',
    messages: [{ role: 'user', content: '怎么评估一个自动化系统的可解边界？' }]
  });
  assert.equal(tuRes.statusCode, 200);
  assert.equal(tuRes.body.mode, 'api');
  assert.ok(modelRequest.messages[0].content.includes('形式化定义与可计算性分析'));
  assert.ok(modelRequest.messages[0].content.includes('图灵机与停机问题边界'));
  assert.ok(!modelRequest.messages[0].content.includes('按需资源'));
});
