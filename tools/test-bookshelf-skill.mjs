import test from 'node:test';
import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import {
  BOOKSHELF_SKILL_BOOKS,
  buildBookshelfCatalogIndexText,
  buildBookshelfSystemPrompt,
  buildDigitalHumanBookshelfAppendix,
  loadAllBookshelfSkills,
  loadBookshelfBookSkill,
  loadBookshelfCatalog,
  selectBookshelfBooksForQuery
} from '../api/_lib/bookshelf-skill.js';

function buildMockIndexJson(extraBooks = []) {
  const books = Object.values(BOOKSHELF_SKILL_BOOKS).map((book) => ({
    bookId: book.bookId,
    title: book.title,
    fullTitle: book.fullTitle,
    author: book.author,
    category: book.category,
    domain: book.domain,
    capabilityCount: book.capabilityCount,
    files: [...book.files],
    optionalFiles: [...book.optionalFiles],
    brief: book.brief,
    aliases: [...book.aliases],
    strongTerms: [...book.strongTerms],
    sceneTerms: [...book.sceneTerms],
    nonTriggers: [...book.nonTriggers]
  }));
  return JSON.stringify({
    schemaVersion: 1,
    repository: 'DosLiu/shujia-skill',
    branch: 'main',
    totalBooks: books.length + extraBooks.length,
    books: [...books, ...extraBooks]
  });
}

test('bookshelf index.json, all 14 books, and Scheme B hybrid routing integrate cleanly with bookshelf & digital human chat', async (t) => {
  const savedFetch = globalThis.fetch;
  const savedNow = Date.now;
  const envKeys = [
    'OPENAI_API_KEY',
    'OPENAI_BASE_URL',
    'OPENAI_MODEL',
    'BOOKSHELF_ROUTER_MODEL',
    'BOOKSHELF_LLM_ROUTER_ENABLED',
    'DIGITAL_HUMAN_GITHUB_TOKEN',
    'FIGURE_SKILL_GITHUB_TOKEN',
    'BOOKSHELF_SKILLS_ENABLED',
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

  let now = 5000000;
  Date.now = () => now;
  const sha = 'c'.repeat(40);
  let apiMode = 'ok';
  let rawCalls = 0;
  let accountUsage = 0;
  let modelRequests = [];
  let triageBehavior = 'ok';
  let onTriage;
  const mockIndexJson = buildMockIndexJson();

  const resolveBookDoc = (filePath, isRaw) => {
    if (filePath.startsWith('dingwei/')) {
      return filePath.endsWith('SKILL.md')
        ? (isRaw ? '---\nname: dingwei\n---\n\n# 定位 Raw\n先确定有需求、可区分且能兑现的心智位置。' : '---\nname: dingwei\n---\n\n# 定位 · 核心原则\n从同一选择情境下受众已知的选项、词语和依据开始。\n')
        : (isRaw ? '# 定位 Raw 速查卡\n用顾客能查到的证明支撑承诺。' : '# 定位速查卡\n21 项心智定位能力。');
    }
    if (filePath.startsWith('guanggaorendezibai/')) {
      return filePath.endsWith('SKILL.md')
        ? (isRaw ? '---\nname: guanggaorendezibai\n---\n\n# 一个广告人的自白 Raw\n让标题、主图、分镜和证明都能指向同一品牌和承诺。' : '---\nname: guanggaorendezibai\n---\n\n# 一个广告人的自白 · 核心原则\n用产品事实和当事人的需求发现可兑现的利益。\n')
        : '# 广告人的自白速查卡\n19 项广告实务能力。';
    }
    if (filePath.startsWith('jingtoudeyufa/')) {
      return filePath.endsWith('SKILL.md')
        ? (isRaw ? '---\nname: jingtoudeyufa\n---\n\n# 镜头的语法 Raw\n先写观众必须看懂的信息，再选景别和机位。' : '---\nname: jingtoudeyufa\n---\n\n# 镜头的语法 · 核心原则\n先写观众必须看懂的信息，再选景别。\n')
        : '# 镜头的语法速查卡\n25 项影视镜头语言能力。';
    }
    if (filePath.startsWith('jinqiangdashu/jieshi/')) {
      return filePath.endsWith('SKILL.md')
        ? (isRaw ? '---\nname: jieshi\n---\n\n# 借势 Raw\n把已有认知、资源和受众所在触点接到具体行动。' : '---\nname: jieshi\n---\n\n# 借势 · 核心原则\n从真实用户、对照商品和可检查的事实开始。\n')
        : '# 借势速查卡\n38 项小品牌借力与起盘能力。';
    }
    if (filePath.startsWith('jinqiangdashu/zhujue/')) {
      return filePath.endsWith('SKILL.md')
        ? (isRaw ? '---\nname: zhujue\n---\n\n# 主角 Raw\n让记忆线索与持续交付的价值对应。' : '---\nname: zhujue\n---\n\n# 主角 · 核心原则\n从可核实的经历、成果和产品事实开始。\n')
        : '# 主角速查卡\n26 项个人品牌与表达能力。';
    }
    if (filePath.startsWith('qianyishi/')) {
      return filePath.endsWith('SKILL.md')
        ? (isRaw ? '---\nname: qianyishi\n---\n\n# 潜意识 Raw\n接受还是拒绝一句暗示，要回到原话、具体情境与事实。' : '---\nname: qianyishi\n---\n\n# 潜意识 · 核心原则\n先把原书解释、现在能做的动作和可查的实际结果写清。\n')
        : '# 潜意识速查卡\n16 项自我观察与习惯排练能力。';
    }
    if (filePath.startsWith('qianyishizhimen/')) {
      return filePath.endsWith('SKILL.md')
        ? (isRaw ? '---\nname: qianyishizhimen\n---\n\n# 潜意识之门 Raw\n把发生的事、本人体验与对事的解释分别记录。' : '---\nname: qianyishizhimen\n---\n\n# 潜意识之门 · 核心原则\n以本人确认的正向意图、中正和资源定方向。\n')
        : '# 潜意识之门速查卡\n22 项生生不息创造性状态能力。';
    }
    if (filePath.startsWith('yinbaodian/')) {
      return filePath.endsWith('SKILL.md')
        ? (isRaw ? '---\nname: yinbaodian\n---\n\n# 引爆点 Raw\n从传播者、信息或体验、具体情境提出可区分的假说。' : '---\nname: yinbaodian\n---\n\n# 引爆点 · 核心原则\n先定目标行为、对象、分母与观察窗。\n')
        : '# 引爆点速查卡\n17 项传播扩散与附着力能力。';
    }
    if (filePath.startsWith('yingxiangli/')) {
      return filePath.endsWith('SKILL.md')
        ? (isRaw ? '---\nname: yingxiangli\n---\n\n# 影响力 Raw\n给必要事项明确理由，并让接受者拥有真实的拒绝或退出空间。' : '---\nname: yingxiangli\n---\n\n# 影响力 · 核心原则\n先写实际目标、收益、代价和可逆性。\n')
        : '# 影响力速查卡\n27 项七大说服原则与防操控能力。';
    }
    if (filePath.startsWith('yiqiecongguanggaokaishi/')) {
      return filePath.endsWith('SKILL.md')
        ? (isRaw ? '---\nname: yiqiecongguanggaokaishi\n---\n\n# 一切从广告开始 Raw\n保留有效基线，先用可承受的小试比较。' : '---\nname: yiqiecongguanggaokaishi\n---\n\n# 一切从广告开始 · 核心原则\n从一个真实买家的使用任务出发，在产品事实中找他愿意行动的理由。\n')
        : '# 一切从广告开始速查卡\n19 项直效广告与销售验证能力。';
    }
    if (filePath.startsWith('boyilun/')) {
      return filePath.endsWith('SKILL.md')
        ? (isRaw ? '---\nname: boyilun\n---\n\n# 博弈论与经济行为 Raw\n以双侧保障核对零和矩阵值与稳定集。' : '---\nname: boyilun\n---\n\n# 博弈论与经济行为 · 核心原则\n先给出参与者、动作、信息、概率、支付和协议约束。\n')
        : '# 博弈论与经济行为速查卡\n20 项博弈论与联盟分配能力。';
    }
    if (filePath.startsWith('wodefendou/')) {
      return filePath.endsWith('SKILL.md')
        ? (isRaw ? '---\nname: wodefendou\n---\n\n# 我的奋斗（历史批判研读） Raw\n先标材料角色和版本，拆开事实、定性与因果机制。' : '---\nname: wodefendou\n---\n\n# 我的奋斗（历史批判研读） · 核心原则\n以读者侧事实核查与史料校勘审读历史材料。\n')
        : '# 我的奋斗（历史批判研读）速查卡\n7 项史料校勘与宣传识读能力。';
    }
    if (filePath.startsWith('diyixingyuanli/')) {
      return filePath.endsWith('SKILL.md')
        ? (isRaw ? '---\nname: diyixingyuanli\n---\n\n# 第一性原理 Raw\n审查经验外推边界，用破界创新重构基石假设。' : '---\nname: diyixingyuanli\n---\n\n# 第一性原理 · 核心原则\n先写清旧经验成立条件，再以公理化演绎和逻辑三洽复核。\n')
        : '# 第一性原理速查卡\n12 项公理化思维与破界创新能力。';
    }
    return filePath.endsWith('SKILL.md')
      ? (isRaw ? '---\nname: xuehuitiwen\n---\n\n# 学会提问 Raw\n查隐含假设与关键省略。' : '---\nname: xuehuitiwen\n---\n\n# 学会提问 · 核心原则\n先还原论题、结论与理由。\n')
      : '# 学会提问速查卡\n19 项批判性思维能力。';
  };

  globalThis.fetch = async (input, options = {}) => {
    const url = new URL(String(input));

    if (url.hostname === 'api.github.com') {
      if (url.pathname.startsWith('/repos/DosLiu/liudongsheng-skill/')) {
        if (url.pathname.endsWith('/commits/main')) return Response.json({ sha });
        const filePath = decodeURIComponent(url.pathname.split('/contents/')[1] || '');
        const text = `digital-human-doc: ${filePath}`;
        const bytes = Buffer.from(text, 'utf8');
        return Response.json({ type: 'file', encoding: 'base64', content: bytes.toString('base64'), size: bytes.length });
      }
      if (url.pathname.startsWith('/repos/DosLiu/shujia-skill/')) {
        if (apiMode === 'fine-grained-403') return new Response('', { status: 403 });
        if (url.pathname.endsWith('/commits/main')) return Response.json({ sha });
        const filePath = decodeURIComponent(url.pathname.split('/contents/')[1] || '');
        const text = filePath === 'index.json' ? mockIndexJson : resolveBookDoc(filePath, false);
        const bytes = Buffer.from(text, 'utf8');
        return Response.json({ type: 'file', encoding: 'base64', content: bytes.toString('base64'), size: bytes.length });
      }
    }

    if (url.hostname === 'raw.githubusercontent.com' && url.pathname.startsWith('/DosLiu/shujia-skill/main/')) {
      rawCalls += 1;
      const filePath = url.pathname.slice('/DosLiu/shujia-skill/main/'.length);
      const text = filePath === 'index.json' ? mockIndexJson : resolveBookDoc(filePath, true);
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
    const payload = JSON.parse(options.body);
    modelRequests.push(payload);

    // Detect lightweight LLM triage call
    if (payload.messages?.[0]?.content?.includes('书籍方法论路由器')) {
      await onTriage?.(options.signal);
      if (triageBehavior === 'malformed') {
        return Response.json({ choices: [{ message: { content: 'not valid json' } }] });
      }
      if (triageBehavior === 'error') {
        return new Response('upstream error', { status: 500 });
      }
      return Response.json({
        choices: [{ message: { content: '{"books":["yingxiangli","xuehuitiwen"]}' } }]
      });
    }

    return Response.json({ choices: [{ message: { content: '先拆出论题、结论和理由。' } }] });
  };

  // 1. Load index.json via GitHub API, then verify 403 fallback to raw.githubusercontent.com
  const apiCatalog = await loadBookshelfCatalog('bookshelf-api-token');
  assert.equal(apiCatalog.source, 'api');
  assert.equal(apiCatalog.books.length, 14);
  assert.ok(buildBookshelfCatalogIndexText(apiCatalog).includes('【集思录 · 已点亮书籍能力索引（共 14 本）】'));

  const loaded = await loadBookshelfBookSkill('xuehuitiwen', 'bookshelf-api-token', apiCatalog);
  assert.equal(loaded.source, 'api');
  assert.equal(loaded.bookId, 'xuehuitiwen');
  assert.equal(loaded.documents.length, 2);
  assert.ok(loaded.documents[0].content.includes('先还原论题、结论与理由'));
  assert.ok(!loaded.documents[0].content.includes('name: xuehuitiwen'));

  apiMode = 'fine-grained-403';
  const rawCatalog = await loadBookshelfCatalog('private-only-token');
  assert.equal(rawCatalog.source, 'raw');
  assert.equal(rawCatalog.books.length, 14);

  const rawLoaded = await loadBookshelfBookSkill('xuehuitiwen', 'private-only-token', rawCatalog);
  assert.equal(rawLoaded.source, 'raw');
  assert.ok(rawCalls >= 3);
  assert.ok(rawLoaded.documents[0].content.includes('查隐含假设与关键省略'));

  const bookPrompt = buildBookshelfSystemPrompt('xuehuitiwen', [rawLoaded], rawCatalog);
  assert.ok(bookPrompt.includes('《学会提问》'));
  assert.ok(bookPrompt.includes('不要提及代码仓库或外部链接'));

  const allSnapshots = await loadAllBookshelfSkills('private-only-token', rawCatalog);
  assert.equal(allSnapshots.length, 14);
  const appendix = buildDigitalHumanBookshelfAppendix(allSnapshots, rawCatalog);
  assert.ok(appendix.includes('所思所想'));
  assert.ok(appendix.includes('【集思录 · 已点亮书籍能力索引（共 14 本）】'));
  for (const title of ['《学会提问》', '《定位》', '《一个广告人的自白》', '《镜头的语法》', '《借势》', '《主角》', '《潜意识》', '《潜意识之门》', '《引爆点》', '《影响力》', '《一切从广告开始》', '《博弈论与经济行为》', '《我的奋斗》', '《第一性原理》']) {
    assert.ok(appendix.includes(title));
  }

  // 2. Unit-check router guards directly
  const cssNoisePick = await selectBookshelfBooksForQuery({
    catalog: rawCatalog,
    messages: [{ role: 'user', content: 'CSS绝对定位老是偏移怎么修？' }],
    mode: 'digital-human',
    llmConfig: { enabled: false }
  });
  assert.deepEqual(cssNoisePick.bookIds, [], 'CSS positioning noise must not falsely trigger dingwei');

  const followUpPick = await selectBookshelfBooksForQuery({
    catalog: rawCatalog,
    messages: [
      { role: 'user', content: '新产品在龙头赛道怎么找心智空位？' },
      { role: 'assistant', content: '可以按《定位》的竞争认知地图来找心智空位。' },
      { role: 'user', content: '那宠物零食行业怎么落地？' }
    ],
    mode: 'digital-human',
    llmConfig: { enabled: false }
  });
  assert.ok(followUpPick.bookIds.includes('dingwei'), 'multi-turn follow-up must preserve active book context');

  // 3. End-to-end api/chat.ts
  process.env.OPENAI_API_KEY = 'local-test-model-key';
  process.env.OPENAI_BASE_URL = 'https://example.test/v1';
  process.env.OPENAI_MODEL = 'main-test-model';
  process.env.BOOKSHELF_ROUTER_MODEL = 'fast-router-model';
  process.env.BOOKSHELF_LLM_ROUTER_ENABLED = 'true';
  process.env.DIGITAL_HUMAN_GITHUB_TOKEN = 'dh-token';
  process.env.FIGURE_SKILL_GITHUB_TOKEN = 'private-only-token';
  process.env.BOOKSHELF_SKILLS_ENABLED = 'true';
  process.env.AUTH_LOGIN_ENABLED = 'true';
  process.env.AUTH_SESSION_SECRET = 'local-test-session-secret-long-enough';
  process.env.AUTH_KV_ENABLED = 'true';
  process.env.AUTH_DAILY_LIMIT = '50';
  process.env.KV_REST_API_URL = 'https://kv.example.test';
  process.env.KV_REST_API_TOKEN = 'local-test-kv-token';

  const { buildSessionCookie } = await import('../api/_lib/auth.js');
  const { default: handler } = await import('../api/chat.ts');
  const cookie = await buildSessionCookie({ subject: 'bookshelf-test-user', expiresAt: new Date(now + 3600000).toISOString() }, { headers: {} });

  const invoke = async (body, events = new EventEmitter()) => {
    modelRequests = [];
    const result = { statusCode: 0, body: null, frames: [] };
    const res = Object.assign(events, {
      setHeader() {},
      status(code) { result.statusCode = code; return this; },
      json(payload) { result.body = payload; return this; },
      write(frame) { result.frames.push(frame); return true; },
      end(frame) { result.frames.push(frame); return this; }
    });
    await handler({ method: 'POST', headers: { cookie }, body }, res);
    return result;
  };

  // 3a. All 14 single-book requests
  const singleBookCases = [
    ['xuehuitiwen', '大家都在用这个工具，我该马上切换吗？', '查隐含假设与关键省略'],
    ['dingwei', '新产品在龙头赛道怎么找心智空位？', '先确定有需求、可区分且能兑现的心智位置'],
    ['guanggaorendezibai', '新产品广告标题怎么写才不会自嗨？', '让标题、主图、分镜和证明都能指向同一品牌和承诺'],
    ['jingtoudeyufa', '拍人物对话怎样避免跳轴和视线错位？', '先写观众必须看懂的信息，再选景别和机位'],
    ['jieshi', '预算不多的新品牌怎么找外部借力点？', '把已有认知、资源和受众所在触点接到具体行动'],
    ['zhujue', '个人专业账号怎么排前三条视频并建品牌三系统？', '让记忆线索与持续交付的价值对应'],
    ['qianyishi', '受挫后总在脑子里预演失败，怎么筛查暗示？', '接受还是拒绝一句暗示，要回到原话、具体情境与事实'],
    ['qianyishizhimen', '开会紧张紧绷，怎么回到中正并用两极和解调整？', '把发生的事、本人体验与对事的解释分别记录'],
    ['yinbaodian', '活动曝光高但留存低，怎么用三法则诊断？', '从传播者、信息或体验、具体情境提出可区分的假说'],
    ['yingxiangli', '遇到限时优惠和赠品施压怎么守住独立判断？', '给必要事项明确理由，并让接受者拥有真实的拒绝或退出空间'],
    ['yiqiecongguanggaokaishi', '同正文对比两版标题怎么算获客成本并小试放量？', '保留有效基线，先用可承受的小试比较'],
    ['boyilun', '三人合作项目怎么用特征函数和稳定集校验分配方案？', '以双侧保障核对零和矩阵值与稳定集'],
    ['wodefendou', '怎么按史料校勘和宣传识读核对带有立场的历史材料？', '先标材料角色和版本，拆开事实、定性与因果机制'],
    ['diyixingyuanli', '旧增长打法突然失灵，怎么审查非连续性与隐含假设？', '审查经验外推边界，用破界创新重构基石假设']
  ];

  for (const [bookId, question, expectedSnippet] of singleBookCases) {
    const res = await invoke({
      figureId: 'bookshelf',
      bookId,
      messages: [{ role: 'user', content: question }]
    });
    assert.equal(res.statusCode, 200);
    assert.equal(res.body.mode, 'api');
    assert.equal(modelRequests.length, 1, `single-book ${bookId} should not invoke router LLM`);
    assert.ok(modelRequests[0].messages[0].content.includes(expectedSnippet), `single-book ${bookId} should include its distilled skill`);
  }

  // 3b. Digital human greeting/bio -> 0 full books, 0 triage calls, fixed L0 catalog present
  const dhGreeting = await invoke({
    figureId: 'liu-dongsheng',
    messages: [{ role: 'user', content: '你好，怎么联系你？微信号多少？' }]
  });
  assert.equal(dhGreeting.statusCode, 200);
  assert.equal(modelRequests.length, 1, 'personal bio query must not trigger LLM triage');
  const greetingPrompt = modelRequests[0].messages[0].content;
  assert.ok(greetingPrompt.includes('digital-human-doc: SKILL.md'));
  assert.ok(greetingPrompt.includes('【集思录 · 已点亮书籍能力索引（共 14 本）】'));
  assert.ok(!greetingPrompt.includes('以下为针对本次对话主题按需调用的详细方法论'), 'greeting/bio should inject 0 full books');

  // 3c. Digital human catalog question -> catalog-only, 0 full books, 0 triage calls
  const dhCatalog = await invoke({
    figureId: 'liu-dongsheng',
    messages: [{ role: 'user', content: '你书架上目前读过哪些书？' }]
  });
  assert.equal(dhCatalog.statusCode, 200);
  assert.equal(modelRequests.length, 1, 'catalog inquiry should answer from L0 without LLM triage');
  assert.ok(!modelRequests[0].messages[0].content.includes('以下为针对本次对话主题按需调用的详细方法论'));

  // 3d. Digital human high-confidence local hit -> loads ONLY targeted book, 0 triage calls, prefix-cache friendly order
  const dhLocalHit = await invoke({
    figureId: 'liu-dongsheng',
    messages: [{ role: 'user', content: '拍人物对话怎么避免跳轴和视线错位？' }]
  });
  assert.equal(dhLocalHit.statusCode, 200);
  assert.equal(modelRequests.length, 1, 'high-confidence local hit must skip LLM triage');
  const localPrompt = modelRequests[0].messages[0].content;
  const idxCore = localPrompt.indexOf('digital-human-doc: SKILL.md');
  const idxCatalog = localPrompt.indexOf('【集思录 · 已点亮书籍能力索引（共 14 本）】');
  const idxDynamic = localPrompt.indexOf('先写观众必须看懂的信息，再选景别和机位');
  assert.ok(idxCore >= 0 && idxCatalog > idxCore && idxDynamic > idxCatalog, 'prompt must keep core -> L0 catalog -> dynamic L1 order for prefix caching');
  assert.ok(!localPrompt.includes('保留有效基线，先用可承受的小试比较'), 'unrelated books must NOT be loaded');

  // 3e. Digital human ambiguous metaphorical query -> Scheme B LLM triage triggers using BOOKSHELF_ROUTER_MODEL
  triageBehavior = 'ok';
  const dhAmbiguous = await invoke({
    figureId: 'liu-dongsheng',
    messages: [{ role: 'user', content: '最近带团队总是推不动，会议上大伙儿都点头，散会之后全没动静，该怎么破？' }]
  });
  assert.equal(dhAmbiguous.statusCode, 200);
  assert.equal(modelRequests.length, 2, 'ambiguous query should run 1 lightweight triage call + 1 main call');
  assert.equal(modelRequests[0].model, 'fast-router-model', 'triage call should use BOOKSHELF_ROUTER_MODEL when set');
  assert.equal(modelRequests[1].model, 'main-test-model', 'main reply must use OPENAI_MODEL');
  const triagedPrompt = modelRequests[1].messages[0].content;
  assert.ok(triagedPrompt.includes('给必要事项明确理由，并让接受者拥有真实的拒绝或退出空间'), 'triage-selected yingxiangli must be injected');
  assert.ok(triagedPrompt.includes('查隐含假设与关键省略'), 'triage-selected xuehuitiwen must be injected');
  assert.ok(!triagedPrompt.includes('先写观众必须看懂的信息，再选景别和机位'), 'non-selected books must stay excluded');

  // 3f. LLM triage error / malformed response degrades silently without breaking chat
  triageBehavior = 'error';
  const dhTriageError = await invoke({
    figureId: 'liu-dongsheng',
    messages: [{ role: 'user', content: '最近和合伙人配合很不顺，总觉得大家节奏对不上，有什么思路？' }]
  });
  assert.equal(dhTriageError.statusCode, 200);
  assert.equal(dhTriageError.body.mode, 'api');
  assert.equal(modelRequests.length, 2);

  // 3g. Whole-bookshelf chat (without bookId) uses targeted selection + L0 catalog prefix
  triageBehavior = 'ok';
  const wholeBookshelfRes = await invoke({
    figureId: 'bookshelf',
    messages: [{ role: 'user', content: '预算不多的新品牌怎么写顺口广告语并打透局部市场？' }]
  });
  assert.equal(wholeBookshelfRes.statusCode, 200);
  assert.equal(modelRequests.length, 1);
  const wholePrompt = modelRequests[0].messages[0].content;
  assert.ok(wholePrompt.includes('【集思录 · 已点亮书籍能力索引（共 14 本）】'));
  assert.ok(wholePrompt.includes('把已有认知、资源和受众所在触点接到具体行动'), 'whole bookshelf should load matched jieshi');
  assert.ok(!wholePrompt.includes('把发生的事、本人体验与对事的解释分别记录'), 'whole bookshelf should skip unrelated books');

  // 3h. Remote index.json missing a newly-added builtin book (e.g. wodefendou) auto-merges cleanly
  const { parseBookshelfCatalogJson } = await import('../api/_lib/bookshelf-skill.js');
  const remoteWithoutWodefendou = JSON.stringify({
    schemaVersion: 1,
    books: JSON.parse(mockIndexJson).books.filter((b) => b.bookId !== 'wodefendou')
  });
  const mergedCatalog = parseBookshelfCatalogJson(remoteWithoutWodefendou, { source: 'api', sha });
  assert.equal(mergedCatalog.books.length, 14, 'remote index missing wodefendou must auto-merge builtin entry');
  assert.ok(mergedCatalog.bookMap.wodefendou, 'wodefendou must be present after auto-merge');

  const messages = [{ role: 'user', content: '最近带团队总是推不动，会议上大伙儿都点头，散会之后全没动静，该怎么破？' }];
  await t.test('slow book selection keeps the stream alive and supplies the selected books to both chats', async (t) => {
    t.mock.timers.enable({ apis: ['setTimeout', 'setInterval'] });
    onTriage = (signal) => {
      t.mock.timers.tick(60_000);
      signal.throwIfAborted();
    };
    for (const figureId of ['liu-dongsheng', 'bookshelf']) {
      const { frames } = await invoke({ figureId, stream: true, messages });
      assert.equal(frames[0], ': connected\n\n');
      assert.equal(frames.filter((frame) => frame === ': keep-alive\n\n').length, 4);
      assert.equal(modelRequests.length, 2);
      assert.ok(modelRequests[1].messages[0].content.includes('查隐含假设与关键省略'));
      assert.equal(JSON.parse(frames.at(-1).slice(6)).result.mode, 'api');
      const count = frames.length;
      t.mock.timers.tick(15_000);
      assert.equal(frames.length, count, 'heartbeats must stop after completion');
    }
  });

  await t.test('disconnect during selection aborts the router, skips the main reply and refunds quota', async () => {
    const events = new EventEmitter();
    const usageBefore = accountUsage;
    let routerSignal;
    onTriage = (signal) => {
      routerSignal = signal;
      events.emit('close');
      signal.throwIfAborted();
    };
    const { frames } = await invoke({ figureId: 'bookshelf', stream: true, messages }, events);
    assert.equal(routerSignal.aborted, true);
    assert.equal(modelRequests.length, 1);
    assert.equal(accountUsage, usageBefore);
    assert.deepEqual(frames, [': connected\n\n']);
  });
});
