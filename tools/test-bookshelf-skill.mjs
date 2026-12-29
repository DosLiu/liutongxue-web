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

test('bookshelf index.json, all 29 books, and Scheme B hybrid routing integrate cleanly with bookshelf & digital human chat', async (t) => {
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
    if (filePath.startsWith('qishilu/')) {
      return filePath.endsWith('SKILL.md')
        ? (isRaw ? '---\nname: qishilu\n---\n\n# 启示录 Raw\n先用最轻原型和真实客户证据验证四大产品风险。' : '---\nname: qishilu\n---\n\n# 启示录 · 核心原则\n让跨职能产品团队围绕结果型 OKR 开展持续发现。\n')
        : '# 启示录速查卡\n41 项产品发现与团队授权能力。';
    }
    if (filePath.startsWith('hasabisigugeAIzhinao/')) {
      return filePath.endsWith('SKILL.md')
        ? (isRaw ? '---\nname: hasabisigugeAIzhinao\n---\n\n# 哈萨比斯：谷歌AI之脑 Raw\n把长期难题拆成可外部核验的阶段里程碑并压测上线监督权。' : '---\nname: hasabisigugeAIzhinao\n---\n\n# 哈萨比斯：谷歌AI之脑 · 核心原则\n优先用小实验检验最可能推翻方向的关键假设。\n')
        : '# 哈萨比斯：谷歌AI之脑速查卡\n14 项 AI 研发与治理能力。';
    }
    if (filePath.startsWith('makesiyuanli/')) {
      return filePath.endsWith('SKILL.md')
        ? (isRaw ? '---\nname: makesiyuanli\n---\n\n# 马斯克原理 Raw\n按五步工作法先质疑需求与删减，自动化排在最后。' : '---\nname: makesiyuanli\n---\n\n# 马斯克原理 · 核心原则\n从总效用与底层物理约束出发，定位全流程吞吐瓶颈。\n')
        : '# 马斯克原理速查卡\n20 项工程管理与创业决策能力。';
    }
    if (filePath.startsWith('zengzhangheike/')) {
      return filePath.endsWith('SKILL.md')
        ? (isRaw ? '---\nname: zengzhangheike\n---\n\n# 增长黑客 Raw\n先用不可或缺性调查与同龄留存确认核心价值，再按 ICE 快节奏试验。' : '---\nname: zengzhangheike\n---\n\n# 增长黑客 · 核心原则\n建立基本增长等式与北极星指标修复全生命周期漏损。\n')
        : '# 增长黑客速查卡\n25 项产品增长试验能力。';
    }
    if (filePath.startsWith('liuliangchi/')) {
      return filePath.endsWith('SKILL.md')
        ? (isRaw ? '---\nname: liuliangchi\n---\n\n# 流量池 Raw\n用三端六环联查媒体、页面与销售，从存量里找增量。' : '---\nname: liuliangchi\n---\n\n# 流量池 · 核心原则\n把获取的注意力接到可追踪业务动作与可持续留存关系。\n')
        : '# 流量池速查卡\n23 项移动营销与流量运营能力。';
    }
    if (filePath.startsWith('heitiane/')) {
      return filePath.endsWith('SKILL.md')
        ? (isRaw ? '---\nname: heitiane\n---\n\n# 黑天鹅 Raw\n先锁死不可承受的第四象限下行，并用独立冗余排查共因失效。' : '---\nname: heitiane\n---\n\n# 黑天鹅 · 核心原则\n把事前可知信息与事后叙述分开，以杠铃策略保留正面意外。\n')
        : '# 黑天鹅速查卡\n12 项尾部风险与稳健决策能力。';
    }
    if (filePath.startsWith('guojiaweishenmehuipochan/')) {
      return filePath.endsWith('SKILL.md')
        ? (isRaw ? '---\nname: guojiaweishenmehuipochan\n---\n\n# 国家为什么会破产 Raw\n同口径核算债务收入比、到期展期缺口与五大力量情景。' : '---\nname: guojiaweishenmehuipochan\n---\n\n# 国家为什么会破产 · 核心原则\n从财政现金流、币种发行权与边际买家判断主权债务出清路径。\n')
        : '# 国家为什么会破产速查卡\n23 项主权债务与宏观情景能力。';
    }
    if (filePath.startsWith('zhenxuqiu/')) {
      return filePath.endsWith('SKILL.md')
        ? (isRaw ? '---\nname: zhenxuqiu\n---\n\n# 真需求 Raw\n用价值—共识—模式与产品场景匹配定位商业闭环卡点。' : '---\nname: zhenxuqiu\n---\n\n# 真需求 · 核心原则\n拆清功能、情绪与资产价值，在安全边界内跑通成交回款小闭环。\n')
        : '# 真需求速查卡\n26 项产品场景与商业闭环能力。';
    }
    if (filePath.startsWith('yinweidute/')) {
      return filePath.endsWith('SKILL.md')
        ? (isRaw ? '---\nname: yinweidute\n---\n\n# 因为独特 Raw\n先验证小品类并减宽加深，核清授权依赖与工厂首件规格。' : '---\nname: yinweidute\n---\n\n# 因为独特 · 核心原则\n按同口径反馈双向调整 IP 资源并依本地承载分阶段出海。\n')
        : '# 因为独特速查卡\n16 项消费品牌与 IP 运营能力。';
    }
    if (filePath.startsWith('dadao/')) {
      return filePath.endsWith('SKILL.md')
        ? (isRaw ? '---\nname: dadao\n---\n\n# 大道 Raw\n买股票就是买整家公司，先守能力圈、不为清单与本分。' : '---\nname: dadao\n---\n\n# 大道 · 核心原则\n用所有者视角核对长期净现金流、护城河与企业文化代价证据。\n')
        : '# 大道速查卡\n29 项价值投资与企业经营能力。';
    }
    if (filePath.startsWith('yuandaima/')) {
      return filePath.endsWith('SKILL.md')
        ? (isRaw ? '---\nname: yuandaima\n---\n\n# 源代码 Raw\n用短反馈练习与真机验收落地交付，核清资源授权与软件报价。' : '---\nname: yuandaima\n---\n\n# 源代码 · 核心原则\n硬期限下分阶段交付，并把模拟成功与目标设备真机验收分开。\n')
        : '# 源代码速查卡\n13 项学习反馈与软件创业能力。';
    }
    if (filePath.startsWith('shendugongzuo/')) {
      return filePath.endsWith('SKILL.md')
        ? (isRaw ? '---\nname: shendugongzuo\n---\n\n# 深度工作 Raw\n按任务深度与响应义务保护专注时段，用浮浅工作预算和完工仪式守住恢复。' : '---\nname: shendugongzuo\n---\n\n# 深度工作 · 核心原则\n用可持续节奏、预约联网与手艺人工具筛选减少注意力残留。\n')
        : '# 深度工作速查卡\n25 项专注训练与日程管理能力。';
    }
    if (filePath.startsWith('zhinengjianshi/')) {
      return filePath.endsWith('SKILL.md')
        ? (isRaw ? '---\nname: zhinengjianshi\n---\n\n# 智能简史 Raw\n沿五次智能突破拆解延迟反馈与有限推演，用成对新例检验 AI 能力。' : '---\nname: zhinengjianshi\n---\n\n# 智能简史 · 核心原则\n用状态变化新对照而非熟题表现检验模型与技能迁移。\n')
        : '# 智能简史速查卡\n13 项智能演化与 AI 能力评估方法。';
    }
    if (filePath.startsWith('dengxiaopingshidai/')) {
      return filePath.endsWith('SKILL.md')
        ? (isRaw ? '---\nname: dengxiaopingshidai\n---\n\n# 邓小平时代 Raw\n同源归并核查冲突证据，打通交付瓶颈并按条件推进限域试点。' : '---\nname: dengxiaopingshidai\n---\n\n# 邓小平时代 · 核心原则\n向实干班子清晰授权，按资源硬账排序并签清有限协议。\n')
        : '# 邓小平时代速查卡\n9 项组织整顿与改革试验能力。';
    }
    if (filePath.startsWith('anshizhiluan/')) {
      return filePath.endsWith('SKILL.md')
        ? (isRaw ? '---\nname: anshizhiluan\n---\n\n# 安史之乱 Raw\n用财政后勤算账与多源史料交叉祛魅，拆穿宣传神话与注水战报。' : '---\nname: anshizhiluan\n---\n\n# 安史之乱 · 核心原则\n还原当事人现实约束，审计资金跑道、代理错位与联军结构裂痕。\n')
        : '# 安史之乱速查卡\n9 项史料祛魅与财政后勤分析能力。';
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
  assert.equal(apiCatalog.books.length, 29);
  assert.ok(buildBookshelfCatalogIndexText(apiCatalog).includes('【集思录 · 已点亮书籍能力索引（共 29 本）】'));

  const loaded = await loadBookshelfBookSkill('xuehuitiwen', 'bookshelf-api-token', apiCatalog);
  assert.equal(loaded.source, 'api');
  assert.equal(loaded.bookId, 'xuehuitiwen');
  assert.equal(loaded.documents.length, 2);
  assert.ok(loaded.documents[0].content.includes('先还原论题、结论与理由'));
  assert.ok(!loaded.documents[0].content.includes('name: xuehuitiwen'));

  apiMode = 'fine-grained-403';
  const rawCatalog = await loadBookshelfCatalog('private-only-token');
  assert.equal(rawCatalog.source, 'raw');
  assert.equal(rawCatalog.books.length, 29);

  const rawLoaded = await loadBookshelfBookSkill('xuehuitiwen', 'private-only-token', rawCatalog);
  assert.equal(rawLoaded.source, 'raw');
  assert.ok(rawCalls >= 3);
  assert.ok(rawLoaded.documents[0].content.includes('查隐含假设与关键省略'));

  const bookPrompt = buildBookshelfSystemPrompt('xuehuitiwen', [rawLoaded], rawCatalog);
  assert.ok(bookPrompt.includes('《学会提问》'));
  assert.ok(bookPrompt.includes('不要提及代码仓库或外部链接'));

  const allSnapshots = await loadAllBookshelfSkills('private-only-token', rawCatalog);
  assert.equal(allSnapshots.length, 29);
  const appendix = buildDigitalHumanBookshelfAppendix(allSnapshots, rawCatalog);
  assert.ok(appendix.includes('所思所想'));
  assert.ok(appendix.includes('【集思录 · 已点亮书籍能力索引（共 29 本）】'));
  for (const title of [
    '《学会提问》', '《定位》', '《一个广告人的自白》', '《镜头的语法》', '《借势》', '《主角》',
    '《潜意识》', '《潜意识之门》', '《引爆点》', '《影响力》', '《一切从广告开始》',
    '《博弈论与经济行为》', '《我的奋斗》', '《第一性原理》',
    '《启示录》', '《哈萨比斯：谷歌AI之脑》', '《马斯克原理》', '《增长黑客》', '《流量池》',
    '《黑天鹅》', '《国家为什么会破产》', '《真需求》', '《因为独特》', '《大道》',
    '《源代码》', '《深度工作》', '《智能简史》', '《邓小平时代》', '《安史之乱》'
  ]) {
    assert.ok(appendix.includes(title), `appendix missing ${title}`);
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

  // 3a. All 29 single-book requests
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
    ['diyixingyuanli', '旧增长打法突然失灵，怎么审查非连续性与隐含假设？', '审查经验外推边界，用破界创新重构基石假设'],
    ['qishilu', '怎么用机会评估和产品发现验证四大产品风险？', '先用最轻原型和真实客户证据验证四大产品风险'],
    ['hasabisigugeAIzhinao', '怎么给长期 AI 研发排里程碑并压测上线监督权？', '把长期难题拆成可外部核验的阶段里程碑并压测上线监督权'],
    ['makesiyuanli', '准备上自动化前怎么按马斯克五步工作法审查流程？', '按五步工作法先质疑需求与删减，自动化排在最后'],
    ['zengzhangheike', '新产品怎么用不可或缺性调查和 ICE 安排增长试验？', '先用不可或缺性调查与同龄留存确认核心价值，再按 ICE 快节奏试验'],
    ['liuliangchi', '平台点击和实付订单对不上，怎么用三端六环对账？', '用三端六环联查媒体、页面与销售，从存量里找增量'],
    ['heitiane', '主备方案共用底层枢纽怎么排查第四象限共因失效？', '先锁死不可承受的第四象限下行，并用独立冗余排查共因失效'],
    ['guojiaweishenmehuipochan', '怎么同口径核算主权债务收入比、国债展期缺口和五大力量？', '同口径核算债务收入比、到期展期缺口与五大力量情景'],
    ['zhenxuqiu', '用户好评却不复购，怎么用价值—共识—模式和 PSF 找卡点？', '用价值—共识—模式与产品场景匹配定位商业闭环卡点'],
    ['yinweidute', '代理爆品限制新店上架，怎么核清授权依赖并减宽加深？', '先验证小品类并减宽加深，核清授权依赖与工厂首件规格'],
    ['dadao', '接手一家企业前怎么用所有者视角、能力圈和不为清单评估？', '买股票就是买整家公司，先守能力圈、不为清单与本分'],
    ['yuandaima', '模拟能跑通但没拿到真机，怎么安排真机验收和软件授权报价？', '用短反馈练习与真机验收落地交付，核清资源授权与软件报价'],
    ['shendugongzuo', '天天被消息例会打断，怎么协商浮浅工作预算和设计完工仪式？', '按任务深度与响应义务保护专注时段，用浮浅工作预算和完工仪式守住恢复'],
    ['zhinengjianshi', '怎么用五次智能突破和成对状态变化新例检验 AI 能力？', '沿五次智能突破拆解延迟反馈与有限推演，用成对新例检验 AI 能力'],
    ['dengxiaopingshidai', '怎么归并同源冲突证据、定位交付瓶颈并做限域试点？', '同源归并核查冲突证据，打通交付瓶颈并按条件推进限域试点'],
    ['anshizhiluan', '怎么用财政后勤算账和五重约束核验宣传神话与注水战报？', '用财政后勤算账与多源史料交叉祛魅，拆穿宣传神话与注水战报']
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
  assert.ok(greetingPrompt.includes('【集思录 · 已点亮书籍能力索引（共 29 本）】'));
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
  const idxCatalog = localPrompt.indexOf('【集思录 · 已点亮书籍能力索引（共 29 本）】');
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
  assert.ok(wholePrompt.includes('【集思录 · 已点亮书籍能力索引（共 29 本）】'));
  assert.ok(wholePrompt.includes('把已有认知、资源和受众所在触点接到具体行动'), 'whole bookshelf should load matched jieshi');
  assert.ok(!wholePrompt.includes('把发生的事、本人体验与对事的解释分别记录'), 'whole bookshelf should skip unrelated books');

  // 3h. Remote index.json missing a newly-added builtin book (e.g. anshizhiluan) auto-merges cleanly
  const { parseBookshelfCatalogJson } = await import('../api/_lib/bookshelf-skill.js');
  const remoteWithoutAnshizhiluan = JSON.stringify({
    schemaVersion: 1,
    books: JSON.parse(mockIndexJson).books.filter((b) => b.bookId !== 'anshizhiluan')
  });
  const mergedCatalog = parseBookshelfCatalogJson(remoteWithoutAnshizhiluan, { source: 'api', sha });
  assert.equal(mergedCatalog.books.length, 29, 'remote index missing anshizhiluan must auto-merge builtin entry');
  assert.ok(mergedCatalog.bookMap.anshizhiluan, 'anshizhiluan must be present after auto-merge');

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
