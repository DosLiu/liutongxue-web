import xuehuitiwenCover from '../assets/meditations/xuehuitiwen-cover.webp';
import dingweiCover from '../assets/meditations/dingwei-cover.webp';
import guanggaorendezibaiCover from '../assets/meditations/guanggaorendezibai-cover.webp';
import jingtoudeyufaCover from '../assets/meditations/jingtoudeyufa-cover.webp';
import jieshiCover from '../assets/meditations/jieshi-cover.webp';
import zhujueCover from '../assets/meditations/zhujue-cover.webp';
import qianyishiCover from '../assets/meditations/qianyishi-cover.webp';
import qianyishizhimenCover from '../assets/meditations/qianyishizhimen-cover.webp';
import yinbaodianCover from '../assets/meditations/yinbaodian-cover.webp';
import yingxiangliCover from '../assets/meditations/yingxiangli-cover.webp';
import yiqiecongguanggaokaishiCover from '../assets/meditations/yiqiecongguanggaokaishi-cover.webp';
import boyilunCover from '../assets/meditations/boyilun-cover.webp';
import wodefendouCover from '../assets/meditations/wodefendou-cover.webp';
import diyixingyuanliCover from '../assets/meditations/diyixingyuanli-cover.webp';

export type MeditationBookCategory = 'thinking' | 'product' | 'ai' | 'mind';

export type MeditationStarterPrompt = {
  question: string;
  routes: readonly string[];
  fallbackReply: string;
};

export type MeditationPrinciple = {
  title: string;
  detail: string;
};

export type MeditationBook = {
  no: string;
  id: string;
  isLit: boolean;
  category: MeditationBookCategory;
  title: string;
  englishTitle: string;
  author: string;
  x: number;
  y: number;
  tilt: string;
  tone: 1 | 2 | 3;
  coverSrc?: string;
  thesis?: string;
  coreIdea?: string;
  principles?: readonly MeditationPrinciple[];
  scenarios?: readonly string[];
  starterPrompts?: readonly MeditationStarterPrompt[];
};

export const MEDITATION_WORLD_WIDTH = 2480;
export const MEDITATION_WORLD_HEIGHT = 1620;

export const MEDITATION_CATEGORY_LABELS: Record<MeditationBookCategory, string> = {
  thinking: '思辨与决策',
  product: '产品与商业',
  ai: 'AI 与系统',
  mind: '认知与表达'
};

export const MEDITATION_FILTER_ITEMS = [
  { key: 'all', label: '全部' },
  { key: 'lit', label: '已点亮' },
  { key: 'thinking', label: '思辨' },
  { key: 'product', label: '产品' },
  { key: 'ai', label: 'AI 系统' },
  { key: 'mind', label: '认知' }
] as const;

export type MeditationFilterKey = (typeof MEDITATION_FILTER_ITEMS)[number]['key'];

export const MEDITATION_ZONE_CENTERS: Record<MeditationFilterKey, { x: number; y: number; scale: number }> = {
  all: { x: 1232, y: 822, scale: 0.9 },
  lit: { x: 1365, y: 875, scale: 0.62 },
  thinking: { x: 810, y: 600, scale: 0.72 },
  product: { x: 1840, y: 740, scale: 0.8 },
  ai: { x: 560, y: 820, scale: 0.82 },
  mind: { x: 1180, y: 820, scale: 0.68 }
};

const XUEHUITIWEN_CORE_IDEA =
  '批判性思维不是挑刺抬杠，而是按「理解 → 评价 → 选择」三步展开的系统追问——先把对方在说什么还原清楚，再核查这套理由和证据可相信到什么程度，同时用同样标准审视自己的直觉与偏见。';

const XUEHUITIWEN_PRINCIPLES: readonly MeditationPrinciple[] = [
  {
    title: '放慢重要判断，保持对话',
    detail: '遇到重要决策或强烈倾向时先放慢，把初判与疑点写下来，用同样标准审查自己和对方的主张；先听和复述，再追问。'
  },
  {
    title: '先还原论证骨架',
    detail: '先拆出论题、结论与每一条支撑理由，分清原文陈述与个人推断，把支持关系理清之后再做评价。'
  },
  {
    title: '核查歧义、假设与推理跳跃',
    detail: '优先检查会改变结论的模糊关键词、价值观排序、未说出口的描述性假设，以及具体无效的那一步推理。'
  },
  {
    title: '按边界审查证据与数据口径',
    detail: '区分个案、证言、观察与研究的证明范围，比较替代原因；看到数字时必须追问分母基数、均值与中位数及比较口径。'
  },
  {
    title: '找出关键遗漏，打开备选方案',
    detail: '优先追问被隐去的长期代价、副作用与反例，把“要不要做”的二选一改成带条件、可随新证据修正的备选判断。'
  },
  {
    title: '用反问打磨自身表达并复盘',
    detail: '提前把读者会追问的关键问题写回自己的提案与演讲，通过真实案例复盘把这套提问练成条件反射。'
  }
];

const XUEHUITIWEN_SCENARIOS: readonly string[] = ['审查热点与从众观点', '核查报告与数据水分', '拆解提案逻辑漏洞', '防止直觉与确认偏见'];

const XUEHUITIWEN_STARTER_PROMPTS: readonly MeditationStarterPrompt[] = [
  {
    question: '“大家都在用这个 AI 工具，所以我必须马上切换”——帮我挑挑逻辑漏洞',
    routes: ['论证拆解', '逻辑谬误诊断'],
    fallbackReply:
      '1. 还原论证：结论是「你必须马上切换」，理由仅是「大家都在用」。\n2. 隐含假设：暗含了「多数人的选择 = 符合你当前场景与迁移成本的最优解」。\n3. 逻辑漏洞：典型「诉诸大众谬误」+ 关键省略（没说“大家”是谁、迁移学习成本多少、真实留存率如何）。\n4. 行动追问：如果先拿你手头最痛的 1 个高频场景试跑 3 天，什么量化结果会让你决定留下或放弃？'
  },
  {
    question: '看到文章写“权威研究表明效率暴涨 300%”，怎么快速追问核查？',
    routes: ['研究报告审查', '数据口径审计'],
    fallbackReply:
      '1. 查源头与利益：「权威」具体是哪家机构？研究由谁赞助？原文链接在哪？\n2. 核口径与基数：300% 的基准分母是多少？是从 10 秒变 3 秒的微任务，还是端到端大流程？看的是均值还是中位数？\n3. 划外推边界：实验样本是谁？和你真实工作流里有哪些前置条件完全不同？'
  },
  {
    question: '做重要选择前，如何用《学会提问》检查自己是不是被直觉带偏了？',
    routes: ['自我复核', '价值观权衡'],
    fallbackReply:
      '1. 强势自审：先写下你的第一直觉，然后专门替反方写出 2 条最强理由。\n2. 显性化价值排序：把你此刻看重的前两项（如成长性 vs 确定性）排个序，检查自己有没有拿次要理由包装情绪。\n3. 写下修正条件：提前约定「如果未来 3 个月出现哪 2 个客观信号，我就推翻当前判断」。'
  }
];

const DINGWEI_CORE_IDEA =
  '顾客手上早已有了一份按心智阶梯排好序的选择名单。定位不是企业内部拍脑袋造词，而是从顾客做选择的那一刻向内反推：先读懂已有阶梯，找到一个有需求、能凭真实差异占住的位置，再让命名、表达、信任状与一线经营持续兑现同一认知。';

const DINGWEI_PRINCIPLES: readonly MeditationPrinciple[] = [
  {
    title: '先读懂顾客已有的心智阶梯',
    detail: '从同一选择情境下受众已知的选项、词语和依据开始，用同一套量尺分别核对想起、选择与市场事实。'
  },
  {
    title: '先定可占位置，再谈命名与表达',
    detail: '先确定有需求、可区分且能兑现的位置，再确定命名和传播；已有强手时可借熟悉参照、选窄位置或检验对手的真实取舍。'
  },
  {
    title: '用可查信任状与服务兑现承诺',
    detail: '用顾客能查到的事实证明和可重复的服务支撑承诺，明确说明适用人群、时间、范围和证据边界。'
  },
  {
    title: '审慎评估母牌与新品延伸边界',
    detail: '推出新业务时同时检查母牌与新品在心智中的关系，把短期铺货便利与长期心智稀释分开算账。'
  },
  {
    title: '以试销验证并落实到持续经营',
    detail: '试点时同时观察正确描述率、真实选择及原有业务波动，让核心承诺通过日常运营持续兑现；个人职业定位亦遵循同一逻辑。'
  }
];

const DINGWEI_SCENARIOS: readonly string[] = ['新品寻找心智空位', '品牌起名与延伸取舍', '竞争差异化与信任状', '梳理个人职业定位'];

const DINGWEI_STARTER_PROMPTS: readonly MeditationStarterPrompt[] = [
  {
    question: '赛道里已经有强势龙头，新产品怎么找一个能守住的心智空位？',
    routes: ['寻找有需求的心智空位', '重排竞争参照'],
    fallbackReply:
      '1. 先画真实心智阶梯：别按内部功能表分类，先看顾客遇到这个痛点时第一反应想到谁、备选名单里还有哪几个名字。\n2. 找有需求的窄空位或参照点：避开与龙头在强项上硬碰硬，检验龙头强势背后必然伴随的取舍（如复杂度、价格、响应速度或细分场景），占住一个对方不好跟进且你真能兑现的位置。\n3. 配齐可查信任状：用同场景的客户案例、可复现数据或试用体验证明承诺，并先在预算能打透的首个细分市场试点验证。'
  },
  {
    question: '公司出了新品类，应该沿用母品牌延伸还是独立起新名字？',
    routes: ['品牌架构与延伸评估', '为定位选择品牌名'],
    fallbackReply:
      '1. 先看顾客心智冲突：母品牌在顾客脑子里已经绑定了什么品类？如果新品与原品类属性冲突或跨越过大，硬延伸短期省了铺货费，长期反而会稀释母牌主心智。\n2. 分开算短期与长期账：对比独立命名（需要独立起量但能占住新品类第一）与母牌延伸/背书（借势冷启动但易混淆认知）的真实代价。\n3. 做听辨与复述检验：把候选名字放进真实推荐和选购场景里测一遍，看陌生受众能不能一次听懂、不产生歧义。'
  },
  {
    question: '怎么用《定位》提炼个人职业定位，让决策者一眼记住我适合解决什么？',
    routes: ['聚焦个人职业定位', '建立可查信任状'],
    fallbackReply:
      '1. 锁定一类决策者与高频难题：不要说自己“什么都能做”，先明确最想服务的决策对象以及他此刻最急着解决的 1 个具体问题。\n2. 用对方听得懂的词语定义位置：把你的专业价值压成一句能被同事转述的清晰定位，借熟悉角色做参照说明你的独特差异。\n3. 用可查作品当信任状：每一句定位主张背后都要有真实上线项目、业务结果或同行反馈兜底，并持续在日常交付里兑现同一标签。'
  }
];

const GUANGGAORENDEZIBAI_CORE_IDEA =
  '广告的目的不是赢得同行掌声，而是让读到它的人记住并采取行动。全书把专业团队交付、客户合作契约与消费者购买理由放进同一场业务里——先从产品事实找到可兑现的承诺，再用不同媒介把理由讲清，通过可比测试与长期一致性积累品牌资产。';

const GUANGGAORENDEZIBAI_PRINCIPLES: readonly MeditationPrinciple[] = [
  {
    title: '以产品事实提炼消费者承诺',
    detail: '用产品事实和当事人的真实需求发现可兑现的买方利益，先定下核心承诺，再挑选表达方式。'
  },
  {
    title: '分清目标指标，用实效说话',
    detail: '分开记录喜爱、阅读、样品申请、订单和复购，动笔前先明确想促成哪一种行动，依据实际目标选用衡量指标。'
  },
  {
    title: '让所有媒介指向同一品牌与承诺',
    detail: '让标题、正文、主图、户外路牌、静音也能懂的视频分镜与产品证明始终指向同一个品牌印象和核心承诺。'
  },
  {
    title: '先备替代方案，按测试证据换稿',
    detail: '提前备好可比较的替代稿件并做小范围试投，在同一目标、时间窗与成本口径下决定换稿、继续或放量。'
  },
  {
    title: '用专业示范与清晰契约保障交付',
    detail: '无论是选聘代理、维系客户还是带创意团队，都必须明确真实服务人选、审批权责、费用激励与专业审稿底线。'
  }
];

const GUANGGAORENDEZIBAI_SCENARIOS: readonly string[] = ['打磨广告标题与正文', '设计产品推广分镜', '测试素材与换稿放量', '品牌形象与代理合作'];

const GUANGGAORENDEZIBAI_STARTER_PROMPTS: readonly MeditationStarterPrompt[] = [
  {
    question: '我要给一款新产品写广告标题和正文，怎么用奥格威的方法避免“自嗨”？',
    routes: ['选择并验证消费者承诺', '写可独立读懂的标题与正文'],
    fallbackReply:
      '1. 先定可兑现的消费者承诺：别先抖机灵，先从产品事实里列出 2–3 个买方真正在意的具体利益，挑出最能推动下单或留资的那 1 个主承诺。\n2. 标题必须独立成立：假设读者只看标题不看正文，标题里也要直接带出品牌/品类与具体买方利益，而不是抽象形容词。\n3. 正文用事实答疑：把读者可能怀疑的“凭什么、怎么用、有没有真实案例”按顺序列清，删掉没有证据支撑的空话。'
  },
  {
    question: '拍一条 30 秒产品推广短视频，怎么按《一个广告人的自白》安排分镜？',
    routes: ['静音也能懂的广告分镜', '审查广告事实与可能误读'],
    fallbackReply:
      '1. 前几秒直接亮出产品与要解决的问题：不要做漫长铺垫，让观众一上来就看到使用场景与核心痛点。\n2. 把产品示范拍成“看得见的证明”：用真实可拍的对比、过程或成品效果来证明承诺，避免只靠旁白硬说。\n3. 关掉声音复看一遍：如果静音看完全片，观众依然能明白卖什么、对谁有用、效果怎么来的，这条分镜才算过关。'
  },
  {
    question: '投放了两版广告素材，怎么科学判断该换稿、继续优化还是放量？',
    routes: ['用测试决定换稿与放量', '守护长期品牌形象'],
    fallbackReply:
      '1. 先对齐同一目标与口径：把点赞/阅读、留资/试样、成交和复购分开看，别拿“大家觉得好笑”替代真实的转化指标。\n2. 同条件小测对比：在同一人群、时间窗和预算条件下同时跑备选稿，先有可比较的替代方案再决定换稿。\n3. 检查长期品牌账：短期促销跑量之余，确认这条素材是在为长期品牌形象加分，还是在透支信任。'
  }
];

const JINGTOUDEYUFA_CORE_IDEA =
  '镜头不是孤立的漂亮单帧，而是服务于剪辑台和观众理解的视觉语言。每一次取景、构图、调焦、布光与运镜，都是在依次回答四个问题：人物去了哪里、看见了什么、做了什么、以及这件事对他产生了怎样的情绪影响。';

const JINGTOUDEYUFA_PRINCIPLES: readonly MeditationPrinciple[] = [
  {
    title: '先决定观众必须看懂的信息，再选景别',
    detail: '远景交代环境与空间位置，中景记录行动与手势，近景与特写揭示细节、目光和情绪，让每一次景别变化都带来新信息。'
  },
  {
    title: '守住画幅安全区与视觉重心',
    detail: '先明确最终交付画幅（横版/竖版/裁切安全框），再检查头顶留白、眼线前方的视线空间，以及焦点、光影和背景的注意力分配。'
  },
  {
    title: '按预剪顺序保住连续性与轴线',
    detail: '用剪辑思维统筹整场机位，维持 180° 轴线与银幕方向，让双人正反打机位匹配，并在动作衔接点前后为后期留足可剪覆盖。'
  },
  {
    title: '用可读动机引导运镜与调度',
    detail: '不要为动而动；先规划好起幅、途中构图、跟焦与落幅，再选支撑方式或变焦，确保每条素材保留完整动作与可用头尾。'
  },
  {
    title: '区分局部排障与整场覆盖设计',
    detail: '整场拍摄先从分镜表、机位图和主镜头覆盖起步；遇到穿帮、跳轴或视线错位等具体症状时，直接定位最关键的环节修正。'
  },
  {
    title: '给行业惯例留条件，以实拍回放为准',
    detail: '30° 机位差、三分线、经典光位与安全框都不是死教条，需结合当前场景的叙事信息与现场监视器回放结果灵活裁决。'
  }
];

const JINGTOUDEYUFA_SCENARIOS: readonly string[] = ['规划短视频分镜与景别', '排查穿帮跳轴与构图失衡', '人物采访与双人正反打', '设计运镜与可剪素材覆盖'];

const JINGTOUDEYUFA_STARTER_PROMPTS: readonly MeditationStarterPrompt[] = [
  {
    question: '我想拍一条 60 秒人物故事或产品演示短视频，怎么用《镜头的语法》安排景别顺序？',
    routes: ['按信息选择景别', '场景覆盖与分镜'],
    fallbackReply:
      '1. 先列「观众每一步必须新知道什么」：开头用远景/全景快速交代地点和主体位置，让观众建立空间坐标。\n2. 中段用中景与中近景推进核心动作与使用演示，让手势、操作过程和产品反应清晰可读。\n3. 关键转折切到特写放大细节、数据或人物眼神反应，同时多留 1–2 条空镜与反应镜头，确保后期剪辑有足够的覆盖余量。'
  },
  {
    question: '拍双人对话或人物访谈时，怎么摆机位才不会跳轴、视线错位或头顶留白难看？',
    routes: ['轴线与银幕方向', '正反打与视线匹配'],
    fallbackReply:
      '1. 先画 180° 关系轴线：把主副机位全部留在轴线同一侧，确保两人始终朝向画框相对方向，不会剪出“同向看空气”的跳轴感。\n2. 匹配双侧机位高度、焦距与构图比例：正反打两边的眼睛高度和景别保持对等，把人物放在背离视线的一侧，给目光前方留出呼吸空间。\n3. 紧景别宁可微收头顶也别切掉下巴，检查背景里有没有灯管、门框从头顶穿过抢走注意力。'
  },
  {
    question: '拍一条横竖版都要发的视频，怎么提前规划画幅安全区与运镜起落幅？',
    routes: ['画幅与安全区', '运镜起幅与可剪头尾'],
    fallbackReply:
      '1. 先把横版 16:9 和竖版 9:16 的共同可见安全窗标出来，确保人物面部、关键手势和核心产品信息都落在居中安全区内，不被裁切或平台 UI 挡住。\n2. 每段运镜都明确动机，先定稳起幅和落幅（各多停 2–3 秒纯稳画面），别在动作刚开始或刚结束时急停，方便后期干净切点。'
  }
];

const JIESHI_CORE_IDEA =
  '小品牌不必为每条认知、每次接触和每份信任从头付钱。先看顾客本来就懂什么、在哪里遇到问题、已经相信谁，再顺着真实交集借力起步；把有限资源集中到一个能兑现的局部，用听得懂的名字、广告语和低成本试错把一次次小胜滚成品牌资产。';

const JIESHI_PRINCIPLES: readonly MeditationPrinciple[] = [
  {
    title: '先找顾客已经懂什么与可比参照',
    detail: '定价、找卖点和诊断品牌老化时，先看真实用户拿什么对照、在哪一层卡住，把产品兑现、品牌辨识与传播行动分开查证据。'
  },
  {
    title: '借外部势能必须有真实交集',
    detail: '热点、社区、老物件与外部背书只能顺着商品与受众的真实交集来借，明确许可边界和用户接下来的具体动作，不硬蹭无关联流量。'
  },
  {
    title: '把能力集中打透一个看得清的局部',
    detail: '小团队先锁清客户、场景与交付范围，按竞争进度选主卖点、管好客户组合与接单启动条件，在局部打出可复制的第一胜再扩张。'
  },
  {
    title: '让用户用自己的话复述价值',
    detail: '取名先让人一眼看懂品类或好处，广告语写出用户自己会说出口的潜台词，低预算起步就用一个可重复视觉、一句短话和一次真实事件对齐认知。'
  },
  {
    title: '先查行业时点与真门槛再加码',
    detail: '区分行业窗口和品牌自身成熟度，逐项核对每条承诺背后的可查背书、现金承亏上限与现场责任，不把短期热闹错当护城河。'
  },
  {
    title: '用反对意见、记忆检查和短视频小试迭代',
    detail: '从投诉和生活小尴尬里找真漏洞与真需求；分开检验可见、听清、记住与留存，用短视频单变量试错并按同口径核算品牌与效果成本。'
  }
];

const JIESHI_SCENARIOS: readonly string[] = ['新品定价与卖点破局', '取名、广告语与品牌故事', '低预算借力与短视频试错', '小团队接单与局部起盘'];

const JIESHI_STARTER_PROMPTS: readonly MeditationStarterPrompt[] = [
  {
    question: '新产品没大预算，怎么用《借势》挑一个可落地的外部借力点，顺便把价格锚点讲明白？',
    routes: ['品牌锚点', '外部借力'],
    fallbackReply:
      '1. 先找用户手头的对照物定价格锚点：看目标顾客买同类用途时原本拿什么比价，顺着这个熟悉参照写出“为什么这个价位值得买”的第一句话，再配一条能直接感受到的体验事实。\n2. 借外部势能只挑有真实交集的触点：列出顾客高频出现的赛事、社区、节令或合作入口，核清使用许可范围，并设计好借来注意力之后用户立刻能做的一步行动。\n3. 避免硬蹭无关联热点：把看过、主动转述与实际行动分开记录，确认带来的是真实目标顾客而非围观流量。'
  },
  {
    question: '想给一款产品取名并写一句用户会主动复述的广告语，怎么避免自嗨、让竞品没法照抄？',
    routes: ['品类命名', '口语广告语'],
    fallbackReply:
      '1. 命名先省掉一次解释：先决定名字要让人一眼认出品类、直接利益还是熟悉联想，准备 2 个候选方向，让陌生目标用户只看一次复述用途，留下最不用解释的那个。\n2. 广告语写用户自己想说出口的潜台词：把主动权交回具体使用场景里的用户，用熟悉的日常体验配一条新关系，检查竞品能不能原封不动照抄。\n3. 事实不够先标待核项：如果手里还没实测数据，先落笔在当前已可兑现的事实上，同时记下需要补齐的证明材料。'
  },
  {
    question: '小团队接单又做品牌，怎么按《借势》切一个能打透的小市场，并用短视频低成本试错？',
    routes: ['局部市场试点', '短视频试错'],
    fallbackReply:
      '1. 先锁一个看得清的局部打第一胜：明确具体客户群、单一场景与可兑现的交付边界，接单前把预算决策人、验收标准和款项节点书面谈清，同时列出本周要拒绝的耗能杂事。\n2. 用最简三件套立住识别：预算有限时先固定一个可重复出现的视觉线索、一句顺口短话和一次真实交付事件，讲透同一个价值。\n3. 用短视频单变量试错：保持主题与发布窗口相近，每次只换开头、场景或卖点中的一个因素，分开看播放、有效提问与实际转化，再用相对结果决定下一版。'
  }
];

const ZHUJUE_CORE_IDEA =
  '能让人主动认识、记住并指名选择的人或品牌，才是掌握主动权的「主角」。流媒体压低了入场成本，但长期信任仍来自真实经历、鲜明反差、可验证代表作与稳定交付——先让人看见，再靠重复兑现把注意力沉淀为名字资产与商业溢价。';

const ZHUJUE_PRINCIPLES: readonly MeditationPrinciple[] = [
  {
    title: '从真实经历与缺点里确定主角',
    detail: '把限制、失败、小尴尬和真实选择当作可公开创作的素材；用前三条视频交代身份、建立共鸣并亮出目标，用三幕结构把亲历讲透。'
  },
  {
    title: '用反差、钩子和短句让人看见',
    detail: '观众先碰到钩子，才会留意产品差异；靠角色反差、故事对立面、同口径差异演示和高密度短句拉住注意力，同时守住真实事实。'
  },
  {
    title: '靠三系统、代表作与关键词建立记忆',
    detail: '搭好识别线索、代表作认知和可复述价值观三大系统，把用户真实搜索词与你的代表成果绑定，靠稳定连载培养条件反射与回访。'
  },
  {
    title: '把传播结果落到真实经营与报价',
    detail: '逐层核对曝光、回访、询盘与成交的落差；用有边界的免费试样换取明确机会，按客户潜在增量价值解释报价，靠产能底线双向筛选客户。'
  },
  {
    title: '资源受限时单点爆破、聚焦放大重复',
    detail: '先找到一项能在体验中兑现的真实差异，无论是小店引流、文旅路线还是预算缩减后的创意，都围绕同一信息点反复呈现、把快感前置。'
  },
  {
    title: '积累可带走的作品资产并守住事实底线',
    detail: '用作品集证明具体能力、用小步迭代积累跨平台名望；证据不足时保留未知、发布有误时及时做事实勘误，让名字本身成为长期信用货币。'
  }
];

const ZHUJUE_SCENARIOS: readonly string[] = ['打造个人品牌与起号', '短视频选题与口播打磨', '作品集背书与客户报价', '小店引流与事件传播'];

const ZHUJUE_STARTER_PROMPTS: readonly MeditationStarterPrompt[] = [
  {
    question: '我要起一个个人专业账号，怎么用《主角》排前三条视频，顺便搭好让人记住的「品牌三系统」？',
    routes: ['前三条视频', '个人品牌三系统'],
    fallbackReply:
      '1. 按「身份 → 共鸣 → 目标」排前三条视频：第 1 条亮清你是谁、做过什么可核实的事；第 2 条讲一次真实阻力、缺点或转折建立情感连接；第 3 条说明你接下来要带观众完成什么具体目标。\n2. 同步搭好个人品牌三系统：留一条一眼认出的视觉/人物识别线索、准备 1–2 个能看清你做了什么的代表作品、写一句受众能转述给别人的价值观或关键词主张。\n3. 用能持续兑现的节奏做连载，把观众的偶然刷到变成固定回访。'
  },
  {
    question: '怎么把产品真实卖点改写成让人停下来的开场钩子，并把一段平淡口播压成有反差的短句？',
    routes: ['产品钩子', '反差口播压缩'],
    fallbackReply:
      '1. 先定钩子再兑现卖点：开头别自说自话，先点出买家此刻最在意的处境、尴尬或反常识问题，再用一项可同口径核实的产品差异和实拍演示立刻接住。\n2. 用角色反差提炼笑点与记忆点：把强势语气与人物当下真实的小尴尬拉开反差，同时核对事实边界，不为了好玩编造不可证实的数据。\n3. 逐句压缩信息密度：检查每一句口播是不是带来了新事实、新动作或新结果，把不推进理解的空垫话整句删掉。'
  },
  {
    question: '做专业服务或小团队接单，怎么用作品集背书、有边界的免费试样和客户增量收益讲清报价？',
    routes: ['作品集背书', '价值报价与筛选'],
    fallbackReply:
      '1. 用作品集替自己说话：先明确客户此刻最想验证哪项能力，挑出能看清「你在其中具体做了什么、交付了什么结果」的真实案例，而不是只堆成果图。\n2. 免费试样必须先画清边界：只给一次低成本可控试样，并在动手前讲清“对方认可后会进入哪一步正式合作”，避免沦为无底洞免费比稿。\n3. 用潜在增量解释报价并守住产能底线：在同一时间窗与同一核算口径下，把报价和客户可能获得的增量收益摆在一起对照，按实有产能与对方决策意愿做接、缓或拒的判断。'
  }
];

const QIANYISHI_CORE_IDEA =
  '意识负责观察、判断和选择，潜意识储存惯常想法并形成自动反应。本书既讲如何借筛查暗示、改写短句、头脑电影和暂放难题把注意力从“害怕失败”移向“当下可做之事”，也提醒把一次练习、随后发生的事与真实因果机制分开核查，让内在练习服务于现实行动而非替代事实。';

const QIANYISHI_PRINCIPLES: readonly MeditationPrinciple[] = [
  {
    title: '分清原书解释、当下动作与可查结果',
    detail: '每次练习只围绕一项明确意图展开，把心理排练、眼下能做的一小步和事后可复核的现实结果清清楚楚分开。'
  },
  {
    title: '筛查暗示，回到原话与大前提',
    detail: '遇到负面评价或一次受挫时，先写清原话、真实证据和自己预演的成分，挑出藏在背后的大前提，改写成窄一点、能复核的新判断。'
  },
  {
    title: '短句与头脑电影服务于排练，而非强迫',
    detail: '避免“一边压制紧张、一边重放失败”的反转效应；先把目标缩到一个可辨认的结束点，用自己能接纳的短句和短场景轻松排练，再回到真实准备。'
  },
  {
    title: '先做足准备再暂放难题，醒来线索要核验',
    detail: '搜集可得资料并聚焦一道具体问题后再暂放；浮现的新念头或草图只作线索记录，必须回到实物、对照或小实验验证，同时区分结果报告与真正的作用机制。'
  },
  {
    title: '在关系、习惯与怯场中守住现实界线与安全',
    detail: '换位理解与自愿宽恕都可以和明确界线、保持距离并行；给日常小习惯配具体替代动作，给普通怯场安排安全可控的小试，遇到现实危险、健康诊疗或胁迫则优先按实际安全与专业证据处理。'
  }
];

const QIANYISHI_SCENARIOS: readonly string[] = ['识别暗示与改写自言自语', '排练目标场景与克服怯场', '难题孵化与核查因果归因', '替代旧习惯与守界线沟通'];

const QIANYISHI_STARTER_PROMPTS: readonly MeditationStarterPrompt[] = [
  {
    question: '一次没做好之后，我脑子里总反复冒出“我干不成这件事”的念头，怎么用《潜意识》筛查暗示并改写成能信的短句？',
    routes: ['识别暗示与大前提', '改写自我提示'],
    fallbackReply:
      '1. 先把原话、事实和预演拆开：写下触发这次念头的具体事件，问清“这一次受挫”能不能推出“我一直干不成”的大前提，把其中真实可改的限制保留下来。\n2. 改写成自己能接受的短句：别强迫自己念听起来像假话的绝对口号，把断言收窄成指向起手动作的句子（例如「我先把第一步的 3 条事实列清楚，再看反馈」）。\n3. 回到现实动作验证：念完短句立刻做那一小步，用真实推进替代空想。'
  },
  {
    question: '明天有一场重要汇报有点怯场，怎么按《潜意识》排练一段「头脑电影」并安排一次安全的实际试讲？',
    routes: ['头脑电影排练', '安全试讲与怯场'],
    fallbackReply:
      '1. 先收窄目标到一个清晰结束点：别同时要求“零紧张、征服所有人、顺便升职”，只选“清晰讲完前 3 分钟核心结论并请对方复述下一步”作为本次结束场景。\n2. 用第一视角排练短场景：放松后在脑中走一遍自己拿笔、翻页、说完结束句的声音与动作，明确标记对方的回应只是排练、不替代现实准备。\n3. 补一次低风险实测：把最担心的卡壳写成待检验预测，先对着一位可信同事或录音完整讲 1 分钟，记录真实反馈再微调。'
  },
  {
    question: '一遇到棘手任务就忍不住刷手机拖延，怎么用书里的「替代法则」和「难题暂放」把注意力拉回行动？',
    routes: ['习惯替代反应', '暂放难题并核验'],
    fallbackReply:
      '1. 给旧触发配一个当场能做的替代动作：记录每次伸手拿手机前卡在什么具体步骤，提前约定替代动作（例如先在纸上写 1 条要向同事确认的问题，再继续填已知信息）；走神时觉察到就关掉屏幕回到那一行。\n2. 卡死时先做足资料再暂放：如果确实找不到思路，把问题写清、列出手上已有材料与缺口后再暂放；之后冒出的念头先记成草图或线索，再回到实物与小实验核验。'
  }
];

const QIANYISHIZHIMEN_CORE_IDEA =
  '「生生不息催眠」不是被动失控，而是有方向又能接纳意外的创造过程：意识心智负责定正向意图、维持条件、选择与行动，创造性潜意识提供尚未想过的表达与新路径。按「准备 → 邀请编织 → 整合转化 → 带回日常」四步展开，始终把选择权和现实反馈交还当事人。';

const QIANYISHIZHIMEN_PRINCIPLES: readonly MeditationPrinciple[] = [
  {
    title: '分开记录事实、体验与解释，看清锁结',
    detail: '把外部事件、身体紧绷（4F 保护反应）与惯常解释分开写清，观察身体、注意、关系和环境如何共同限定了当下可见的选择。'
  },
  {
    title: '用中正、正向意图与资源打好准备底座',
    detail: '把“不想再怎样”改写成当事人有共鸣的正向意图，从身体支撑或正向回忆选入口回到中正，并确认当下可用的经验性或现实支持资源。'
  },
  {
    title: '按四步推进，遇阻回退并尊重暂停与拒绝',
    detail: '依「进入生生不息状态 → 邀请编织相关部分 → 整合转化 → 带回日常」展开；缺方向或支持就回到准备，始终保留停顿、拒绝与复评空间。'
  },
  {
    title: '借创造性接纳、互补性与无限可能性生发新选择',
    detail: '从已出现的体验出发做“跟随—邀请—反馈”，借两极和解让对立需求各自有位置，用多种路径、四方钻石、比喻故事或资源委员会打破单一重复方案。'
  },
  {
    title: '把学习落进下一次具体场景，用现实反馈更新',
    detail: '把收获连接到一个可回访的日常动作与观察时间，按来源分开记录主观体验、计划与实际结果；涉及诊疗或未知情诱导等议题严守安全与专业边界。'
  }
];

const QIANYISHIZHIMEN_SCENARIOS: readonly string[] = ['梳理反复卡点与人生转折', '回到中正与补足资源状态', '调和内在冲突与两极需求', '用四方钻石与资源委员会破局'];

const QIANYISHIZHIMEN_STARTER_PROMPTS: readonly MeditationStarterPrompt[] = [
  {
    question: '每次开会或遇到冲突我都自动紧绷、想逃避，怎么用《潜意识之门》梳理反复反应并回到「中正」状态？',
    routes: ['梳理反复反应', '中正入口与资源准备'],
    fallbackReply:
      '1. 先把两次同类场面拆成五栏记录：外部发生了什么、当时身体哪处发紧或屏气、第一保护反应（战/逃/僵/封闭）、脑中对它的解释、最后做了什么动作。\n2. 改写正向意图并选一个中正入口：把“别再慌乱”改成本人认可的小方向（如「先看一眼笔记再把核心观点说完整」），先通过脚底着地、放慢呼吸或一段安心回忆站稳，再盘点当下能依靠的人或工具资源。\n3. 约一个下一次会议里的最小动作并复评状态变化，把需要休整、个人调整和团队协商的事情分开处理。'
  },
  {
    question: '我既想全情投入冲事业，又觉得快透支了想彻底休息，怎么用书里的「两极和解」让两边都得到安放？',
    routes: ['两极互补和解', '三种原型资源'],
    fallbackReply:
      '1. 把「冲刺投入」与「彻底休息」分化开，分别认真听清各自在保护什么：一边守护成长与成就感，另一边守护精力边界与可持续性。\n2. 借温柔、勇猛、游戏性三种原型资源重新连接两边：用温柔承认疲惫，用勇猛守住不可妥协的休息红线，用游戏性设计一个可撤回的轻量节奏试运行。\n3. 落成一个兼顾两端的具体安排（如核心冲刺时段 + 明确收工边界），若现实中确实暂时无法兼得，就直接标出需要重新协商的条件。'
  },
  {
    question: '我卡在一个非此即彼的固定想法里走不出来，怎么用「四方钻石」或「资源委员会」帮我打开更多可选路径？',
    routes: ['四方钻石展开', '资源委员会多视角'],
    fallbackReply:
      '1. 用「四方钻石」松动固定叙述：把那句最笃定的原话放在中心，依次追问四个位置——原话在什么条件下成立？相反看法在什么条件下也成立？两者在什么安排下可以并存？如果暂时放下这两种框法，还能问出什么新问题？每看一处都回到中心再综合。\n2. 或者召集「资源委员会」：先写下自己的目标与初判，再依次请 3 位不同风格的向导视角（真实伙伴或具象榜样，注明来源）各给一条建议，每轮回到自己的位置筛选，最后挑 1 条最可行的现实小尝试去验证。'
  }
];

const YINBAODIAN_CORE_IDEA =
  '「引爆点」是一个稳定或缓慢变化的过程越过临界条件、突然加速或转向的时刻。全书用「个别人物法则（联络员/内行/推销员）」「附着力因素法则」「环境威力法则（情境线索与 150 人小组规模）」解释扩散为何起势或停滞，并强调把触达、理解、首次采用与持续留存分开衡量，在扩张前先用小试验证直觉。';

const YINBAODIAN_PRINCIPLES: readonly MeditationPrinciple[] = [
  {
    title: '先定目标行为、分母与观察窗，再找真正转折',
    detail: '不要拿单日热度直接下结论；用同口径时间线标记变化点与同期事件，从人、内容、情境三类假说里选最能改变决定的一项做小试。'
  },
  {
    title: '靠真实引介与自愿反馈识别跨圈关键人',
    detail: '联络员靠微弱关系跨圈牵线、内行凭可核实知识主动助人、推销员帮人越过疑虑；按真实发生的行为分工并尊重对方参与选择。'
  },
  {
    title: '附着力要靠试播与行动提示测出来',
    detail: '材料好看并不等于被记住或照做；把价值接到明确地点与时间的下一步动作，用无提示复述和延迟记忆检查受众究竟看懂并做了什么。'
  },
  {
    title: '警惕基本归因错误，善用情境与小组结构',
    detail: '同一群人在不同时间压力、入口提示或小组规范下会做出截然不同的选择；先让小团队跑通可独立复制的实践并理清互动记忆，再逐组扩散。'
  },
  {
    title: '跨圈扩张前做好转译、分清首用续用并守住承诺',
    detail: '帮先期采纳者把创新转译成早期大多数看得懂的同行证据与可退出小试；分开诊断首次采用、持续留存与渠道疲劳，扩张前核对老渠道承诺与交付容量。'
  }
];

const YINBAODIAN_SCENARIOS: readonly string[] = ['诊断增长停滞与设计小试', '识别口碑种子与跨圈桥梁', '提升内容附着力与转化行动', '跨圈破局与排查渠道疲劳'];

const YINBAODIAN_STARTER_PROMPTS: readonly MeditationStarterPrompt[] = [
  {
    question: '我们的产品/内容突然增长停滞，怎么用《引爆点》的「三法则」拆出瓶颈并设计一个低成本对照小试？',
    routes: ['传播诊断与小试', '情境对照试验'],
    fallbackReply:
      '1. 先定清晰指标与时间线：把目标动作、合格分母和可比观察窗写清，标出增长转折点前后同期发生了什么外部或内部变化。\n2. 沿三法则列可区分假说：分别检查传播链是否卡在跨圈人（个别人物）、信息是否好看却没让人明白下一步（附着力）、或入口阻力与时间压力变大（环境威力）。\n3. 用有限资源跑单变量小试：挑最能改变决策的那 1 项做可逆改动（例如改入口位置或补行动提示），提前约好扩展与叫停标准。'
  },
  {
    question: '想冷启动口碑传播，怎么从现有用户里找到真正的「联络员」「内行」和「推销员」，而不是只看粉丝数？',
    routes: ['跨圈关系回溯', '自愿反馈找内行'],
    fallbackReply:
      '1. 回溯真实引介链找「联络员」：别只看单群活跃度，统计新用户到底是谁介绍来的、是否跨越了不同行业或圈层，找到真正能连接陌生圈子的微弱关系桥梁。\n2. 用自愿反馈入口找「内行」：在产品或内容里留一个可提问、能纠错的真实入口，专门筛出愿意提供可复核细节并主动帮别人做判断的使用者。\n3. 用具体首项成果分工：联络员负责双方自愿的跨圈牵线，内行负责事实核对与实用建议，推销员负责把核心疑虑讲明白让对方自主拍板。'
  },
  {
    question: '活动曝光和点击都不错，但报名后没人继续用、群发回复越来越少，怎么按书里的方法分开诊断首用、留存与渠道疲劳？',
    routes: ['首用与续用拆分', '渠道疲劳排查'],
    fallbackReply:
      '1. 把首次采用和持续采用拆成两条分母：首次采用率看「完成首次动作 / 合格触达者」，持续采用率看「观察期满仍在用 / 同批完成首次动作的人」，别拿曝光热度掩盖留存断层。\n2. 检查渠道疲劳与信息免疫：分列可达人数、发送频次、去重有效回复和回复时延，在相近人群里做降频或改表达的小范围对照，并保留清晰的退订与参与选择。\n3. 补齐落地提示与跨圈证据：把号召改成明确的时间、入口和可退出小试，检查老用户口碑承诺与当前交付容量有没有透支。'
  }
];

const YINGXIANGLI_CORE_IDEA =
  '心理捷径在信息过载时能省去大量重复核查，却也容易被知觉对比、同源好评、限时施压或圈内偏袒带偏。西奥迪尼将七大影响力原则对应到「培养关系（互惠/喜好/联盟）」「减少不确定（社会认同/权威）」「激发行动（稀缺/承诺与一致）」三类目标，主张先写清实际收益、代价与可逆性，用真实可核的事实取代操控。';

const YINGXIANGLI_PRINCIPLES: readonly MeditationPrinciple[] = [
  {
    title: '先写收益、代价与可逆性，去掉对比参照干扰',
    detail: '越难撤回的决定越值得放慢；把标价、折扣、选配增项拉回同一范围和周期算清完整成本，能解释当前选择的线索才进入决策。'
  },
  {
    title: '按沟通卡点选用三类目标对应的七大原则',
    detail: '尚未愿意交谈时靠真实帮助、喜好与共同身份培养关系；缺把握时补可比同侪证据与权威依据；已认可未行动时再给真实约束与自愿承诺。'
  },
  {
    title: '核查信号上游、资格利益与真实稀缺',
    detail: '分开同源重复、真实跟风与已证实造假；核实权威的切题专长、职务权限与利益立场；遇限时或竞争施压先暂停，区分使用价值、占有欲与原上限。'
  },
  {
    title: '给必要事项讲清理由，保留真实拒绝与退出空间',
    detail: '先提供对方当下真用得上的帮助，让步要有实际变化；承诺应由本人主动确认、可核验且可修订，若条件被“抛低球”改变就按现条件重选。'
  },
  {
    title: '分开记录意向、答应与履约，防范圈内偏袒',
    detail: '谈成不等于履行，评审前先独立记录暂定判断并允许依新证据修订；遇共同身份或圈内关系时，坚持同等事实下执行同一证据门槛与问责标准。'
  }
];

const YINGXIANGLI_SCENARIOS: readonly string[] = ['按卡点设计诚实说服', '识破限时报价与好评陷阱', '建立互赖与跨群体合作', '复核承诺变化与圈内偏袒'];

const YINGXIANGLI_STARTER_PROMPTS: readonly MeditationStarterPrompt[] = [
  {
    question: '对方先送小恩惠或报个高价再降档，又催着说“今天最后一天”，怎么用《影响力》拆解压力并守住独立判断？',
    routes: ['核查影响线索', '比较完整报价'],
    fallbackReply:
      '1. 把赠品、退让和限时拆开看：先问自己若没收这个小好处、没看原高价，单看当前方案的完整配置、必付增项、续期成本和替代选项值不值得。\n2. 在稀缺压力下强行暂停：先核实“最后一天”究竟限制哪一项、错过后有没有可替代方案，分清自己要的是实际使用价值还是怕错过的占有欲。\n3. 遇到事后改价或撤诱因（抛低球），按最新条件重新问自己“当初知道这个条件还会答应吗”，果断行使拒绝权。'
  },
  {
    question: '我要推一个新方案，大家心里有疑虑迟迟不肯动，怎么按「三类目标 × 七大原则」挑对真实线索而不是硬催？',
    routes: ['按沟通卡点选原则', '呈现同侪与专家依据'],
    fallbackReply:
      '1. 先诊断卡在哪一环：如果是还不信任、不愿聊，先提供适配的真实帮助或共同关切（培养关系）；如果是愿意听但拿不准，补可比同侪完成记录和切题专家依据（减少不确定）。\n2. 诚实披露局限比完美话术更管用：呈现专家结论时同步交代测试条件、适用范围与已知局限，反而更能建立可信赖感。\n3. 确认方案已被认可后，再把落地障碍拿掉，并请对方用自己的理由确认一项可修订的自愿起步承诺。'
  },
  {
    question: '跨部门或合作方平时各自为战，怎么用书里的「互赖任务」「联盟共创」与「自愿承诺」促成真正配合？',
    routes: ['设计互赖与共创', '形成自愿行动承诺'],
    fallbackReply:
      '1. 用互赖任务替代多开会：把双方共同需要的交付成果拆成互补贡献（各握对方离不开的关键信息或资源），明确交接节点与共同验收标准，避免零和考核。\n2. 用征求具体建议启动联盟共创：在方案仍可改动时直接请对方就具体环节给建议，说明哪部分会被采纳，同时保留独立质量标准防止“宜家效应”盲目偏爱。\n3. 约一个可观察、可复查的小行动承诺，持续用真实共同交付而非一次客气聚会检验合作是否深化。'
  }
];

const YIQIECONGGUANGGAOKAISHI_CORE_IDEA =
  '合订本融合《科学的广告》实操法则与《我的广告生涯》一线试验得失，把广告看作一场可追踪的推销——锁定具体顾客的真实任务与购买障碍、拿出可核验的产品事实与低摩擦试用、留下可追查来源的数据台账，先保留有效基线做小试比较，用真实付费与回款决定下一笔预算。';

const YIQIECONGGUANGGAOKAISHI_PRINCIPLES: readonly MeditationPrinciple[] = [
  {
    title: '从一个真实买家的使用任务与购买障碍出发',
    detail: '像上门推销一样先问顾客今天怎么解决、卡在付款前的哪一步；区分承接已有需求、换牌与改变习惯的难度差异，优先解决妨碍成交的那一环。'
  },
  {
    title: '用可核验产品事实写卖点，一次接触讲齐决策信息',
    detail: '每条卖点对应具体规格、工艺或实测条件；标题用来辨认对口买家并在同一正文下对比购买理由，正文把利益、证明、条件和行动入口一次写完整。'
  },
  {
    title: '让有兴趣的人低摩擦试用，投放前先落实供货与兑付',
    detail: '用足量样品、到店兑换或先试满意再付降低买家风险；只有当地有货、能兑现且有人负责补货，广告才值得进入该覆盖区，并分开核算新增销量与门店转移。'
  },
  {
    title: '留来源标记，分开核算回应、新客、利润与回款',
    detail: '回应便宜不等于获客便宜，营收高也不等于有利润和真实回款；在同一窗口和分母下记录发放、索取、兑付、付费、退款与复购，失败试验同样留档。'
  },
  {
    title: '保留有效基线做小试比较，按买家反应与履约放量',
    detail: '现行有效广告先继续跑，在相近条件下用可承受的小预算测试新标题、新跟进信或产品改款；放量前同步复核产品质量、库存与售后承载力。'
  }
];

const YIQIECONGGUANGGAOKAISHI_SCENARIOS: readonly string[] = ['把广告写成直效销售简报', '同正文测试标题与卖点证据', '设计试用兑付并核算 ROI', '保留基线小试与改款验证'];

const YIQIECONGGUANGGAOKAISHI_STARTER_PROMPTS: readonly MeditationStarterPrompt[] = [
  {
    question: '我要给一款产品写直效转化广告，怎么用《一切从广告开始》找出真实购买障碍、把普通工艺写成可核验卖点，并对比不同标题？',
    routes: ['销售简报与调研', '同正文标题对比'],
    fallbackReply:
      '1. 先做现场排查找真正障碍：见几位真实买家并查门店反馈，看对方目前怎么替代解决、最卡在哪一步付款顾虑，把广告任务写成面对一个具体人的销售对话。\n2. 把被忽略的真实工艺写成具体事实：不用空洞形容词，给每条卖点配可核验的规格、测试条件或使用前后对比，正文一次把利益、条件和行动入口讲齐。\n3. 固定正文只换标题对比：围绕 2–3 条不同购买理由写标题，给每版挂独立追踪标记，不仅看点击回执，更要一路追到实际付费成交。'
  },
  {
    question: '想做“免费试用/到店兑换”活动拉新，怎么按霍普金斯的方法设计领取与门店履约，避免只招来羊毛党不转正？',
    routes: ['可兑现试用设计', '投放前门店就绪'],
    fallbackReply:
      '1. 试用先让有兴趣的人看清为何有用：别把「免费」当唯一噱头吸引不相关人群，先说清产品解决的痛点与足量体验方式，再让真正有需求的人主动领取。\n2. 投放前先锁定三项门店就绪条件：确认覆盖区内哪里有现货、门店是否同意按约定结算兑付、缺货时谁负责补货，先在供应明确的小区域试点。\n3. 核算全成本与转正率：把样品、运费、兑付补贴和后续复购/退款记在同一台账里，用实际付费新客成本而非领券人数评估活动。'
  },
  {
    question: '两版广告一版点击便宜、一版下单更稳，怎么按书里的口径拆算回应成本、新客成本、净贡献与实际回款，再决定放量？',
    routes: ['直效经济性核算', '保留基线小试放量'],
    fallbackReply:
      '1. 分开算四本账：同一成本定义、观察窗和去重规则下，分别算出单次回应成本、单付费新客成本、扣掉样品/退换/履约后的净销售贡献，以及真金白银的回款时点。\n2. 保留基线再做小试：别一拍脑袋关掉原本能赚钱的老版本，保持基线继续跑，在条件相近的小人群或小区域里把挑战版跑出可复现的净贡献优势再逐步替换。\n3. 放量前同步核查质量、库存与售后上限，避免订单涨了却因交付跟不上把口碑反噬掉。'
  }
];

const BOYILUN_CORE_IDEA =
  '当最终收益同时取决于个人选择、对手策略与多人联盟时，必须先写清行动规则、信息集、支付和可缔约边界，从二人零和的极小极大保障算起，再通过联盟特征函数、占优关系与稳定集判断哪些合作分配能经受重新结盟的挑战。';

const BOYILUN_PRINCIPLES: readonly MeditationPrinciple[] = [
  {
    title: '先界定规则、信息集与支付，再选择博弈模型',
    detail: '区分独自优化、面对自然风险与策略对抗；信息集按行动当下当事人能看到的信号与菜单划分，不能用上帝视角混为一谈。'
  },
  {
    title: '用端点彩票标定效用，把策略树转化为正规型',
    detail: '效用标度允许正仿射变换，但跨人加总与转移需要明确前提；完整策略必须覆盖每个信息集，再沿机会节点求期望收益。'
  },
  {
    title: '二人零和用双侧保障夹住博弈值与最优混合策略',
    detail: '行方最大化、列方最小化贯穿求解：先查纯策略鞍点与逆向归纳，无鞍点时用行方最低期望与列方最高期望核验混合极小极大证书。'
  },
  {
    title: '多人合作先算联盟特征函数，再验占优与稳定集',
    detail: '把能执行联合计划的联盟视作复合玩家求对外保障；占优见证须同时满足全体成员严格改善与联盟可支付，稳定集须同时满足内部无冲突与外部全覆盖。'
  },
  {
    title: '交易量、社会总值与议价分配区间分开核算',
    detail: '多边市场与双边交易先求使总价值最大的成交量，再用双方保留价与替代盟友限定付款区间；支付粒度变化时须在离散域重新核验解集。'
  }
];

const BOYILUN_SCENARIOS: readonly string[] = ['求零和矩阵鞍点与混合保障', '画信息集与逆向归纳解局', '算多人联盟特征函数与分配', '求双边交易量与联合议价区间'];

const BOYILUN_STARTER_PROMPTS: readonly MeditationStarterPrompt[] = [
  {
    question: '两家对手同时出价竞争，彼此摸不准对方底牌，怎么用《博弈论与经济行为》写出收益矩阵并求出自己的极小极大底线？',
    routes: ['正规型与零和矩阵', '极小极大双侧保障'],
    fallbackReply:
      '1. 先锁定规则与信息集：列出双方可选报价动作、行动时各自实际可见的信息以及每种组合下的净收益，确认是否满足零和或可配平为常和结构。\n2. 先查纯策略鞍点：找出行方的最小收益最大值（maximin）与列方的最大损失最小值（minimax）；若两者相等即为纯鞍点，双方各守底线不吃亏。\n3. 若无纯鞍点则求混合策略：按给定概率分布让对手无论选哪一列期望收益一致，并用行方最低保障与列方最高上界双向核验博弈值。'
  },
  {
    question: '三个合作方联合拿下一个项目，怎么用联盟特征函数和占优条件判断一份分钱方案会不会被人拆伙推翻？',
    routes: ['联盟特征函数估值', '占优见证与稳定集'],
    fallbackReply:
      '1. 先算每个子联盟的独立保障值 v(S)：分别核算单干、任意两人结盟以及三人全体合作时各自能稳拿的总价值，检验是否满足超可加性。\n2. 核查候选分配是否满足个人理性与全体守恒：每人分得不少于单干底线，三者合计等于全体总值。\n3. 找占优见证：若存在任意两人子联盟能用自己的联盟保障值给出比当前方案对两人都严格更高的分配，原方案就会被拆伙推翻；须在稳定集框架下核对定额截面或对称分配。'
  },
  {
    question: '一个大卖家面对两个买家，买家竞争报价 vs 买家暗中联合压价，怎么按书里的市场联盟模型算成交量与价格区间？',
    routes: ['双边交易议价区间', '多方市场联盟比较'],
    fallbackReply:
      '1. 先定使社会总价值最大的成交量：把买卖双方每一单位的边际估值与保留价排齐，只要买家估值高于卖家保留成本就应成交，交易量与价格谈判分开算。\n2. 算两买家竞争时的价格底线：当第二买家构成可信替代选项时，卖家的外部选择抬高，成交价下界会被推向次高买家的保留价。\n3. 算两买家联合后的联盟特征值：若两买家能签可执行协议联合压价，联盟对抗卖家的保障值提高，付款区间下移，此时需核查买家间能否阻止单方私下违约抬价。'
  }
];

const WODEFENDOU_CORE_IDEA =
  '本条目严格以历史批判研读、史料校勘与媒体识读为视角，拆解《我的奋斗》（Ralph Manheim 英译本）中个人证言、战败归因、宣传修辞与制度条文的构造机制，训练读者把作者陈述、版本异文、同期档案与独立证据逐项分开核查，识破单一归因与伪装成自卫的扩张话术。';

const WODEFENDOU_PRINCIPLES: readonly MeditationPrinciple[] = [
  {
    title: '先标材料角色与版本出处，把陈述和史实分开',
    detail: '严格区分作者自述、译注、后版异文、同期档案与现代史学研究，逐项标注卷章与来源定位；同一来源经多次转引只按一条证据链计。'
  },
  {
    title: '拆解因果主张与替罪归因，保留竞争解释',
    detail: '把观察到的社会现象、作者定性与宣称的因果机制逐层剥离，核查时间先后、观察范围与被刻意省略的竞争解释，警惕对群体的单一归因。'
  },
  {
    title: '以读者侧事实核查识读宣传材料',
    detail: '宣传识读不是复述口号，而是核对早期原始来源、报刊转载是否独立、是否存在“把反驳本身也当作证据”的循环论证，并记录反证条件。'
  },
  {
    title: '逐条追踪制度文本中的权利、资格与问责链',
    detail: '阅读任何纲领或制度条文时，逐项核对谁享有资格、谁做最终决定、权力如何撤换以及受影响者是否存在可执行的救济途径。'
  },
  {
    title: '按口径限定“成功例证”与“自卫叙述”的证据边界',
    detail: '把自报的满场、掌声与人数拆解为可证行为、态度指标与长期结果；把“自卫”标签与具体行动记录、受影响方证词和扩张前提分开核查。'
  }
];

const WODEFENDOU_SCENARIOS: readonly string[] = ['做带出处与反证的历史研读笔记', '校勘回忆录正文、译注与异文', '拆穿单一替罪归因与宣传循环论证', '核查制度权利链与自报成效口径'];

const WODEFENDOU_STARTER_PROMPTS: readonly MeditationStarterPrompt[] = [
  {
    question: '阅读带有强烈立场的历史回忆录或宣传文本时，怎么按《我的奋斗（历史批判研读）》的方法核对来源、剥离作者定性并写出可修订的研读笔记？',
    routes: ['史料研读笔记', '版本与出处核查'],
    fallbackReply:
      '1. 先做材料分层：把「作者原话陈述」「译注与后版异文」「同期第三方档案」「现代研究」分栏登记，绝不把当事人自述直接写成既定事实。\n2. 追查独立证据链：同一件轶事即便在多份报刊或后续文本中被反复引用，若溯源来自同一原始出处，只算 1 条孤证而非多重印证。\n3. 写下暂定判断与改判条件：围绕具体研究问题列出已证实项、待核疑点，以及「出现哪类同期档案或反证时会修正当前判断」。'
  },
  {
    question: '遇到把复杂历史或社会危机全部归咎于单一群体、并把反驳也当成“心虚证据”的宣传文本，怎么系统拆解它的逻辑漏洞？',
    routes: ['因果归因审计', '宣传材料批判识读'],
    fallbackReply:
      '1. 拆开观察、定性与机制：把客观可核的历史事件（如通胀、战败、失业）与作者贴上的道德/群体标签彻底分开，检查两者之间是否缺少可验证的因果链。\n2. 补齐竞争解释与基线比较：对照同一时期的制度变动、外部冲击与经济数据，核查文本是否刻意删去了其他解释变量。\n3. 标出不可证伪的闭环话术：一旦某种说法既把“承认”当证据、又把“否认与反驳”当阴谋证据，它就丧失了事实检验性，应在识读笔记中直接标注其宣传结构。'
  },
  {
    question: '历史材料中常出现“现场座无虚席、掌声雷动”或“一切只是紧急自卫”的自报叙述，怎么按史料口径核查真实成效与正当化前提？',
    routes: ['成效证据边界核查', '自卫与扩张叙述审计'],
    fallbackReply:
      '1. 拆解成效口径：把「售票/到场人数」「一时掌声」「后续组织参与」「长期民意支持」分层登记；缺分母、去重规则或独立第三方统计时，不把单场声量外推为广泛认同。\n2. 分离标签与行动记录：把“自卫/生存必要”等正当化称呼放回具体时间线，与前置扩军、排斥政策及受影响方的独立记录逐项对读。\n3. 标明证据限度：仅报告现有独立资料能证实的时序与事实，对单一来源或存在证言分歧处明确标记待核。'
  }
];

const DIYIXINGYUANLI_CORE_IDEA =
  '归纳法依赖“未来与过去连续”的隐含假设，一旦环境跨越非连续性，旧经验就会瞬间失灵。第一性原理要求我们逐层追问并找出支撑旧系统的基石假设，用公理化演绎替换受限前提实现破界创新与第二曲线，再以思想实验、证据溯源、逻辑三洽和可证伪的反共识持续校验判断。';

const DIYIXINGYUANLI_PRINCIPLES: readonly MeditationPrinciple[] = [
  {
    title: '先查旧经验的适用边界，警惕非连续性外推',
    detail: '任何归纳规律只在产生它的时间、地点和客群条件下成立；把旧增长曲线搬到新场景前，先核查底层连续性条件是否已发生断裂。'
  },
  {
    title: '沿着规则向上追查，显性化看不见的基石假设',
    detail: '把事实、候选假设、价值目标与硬约束分开写出；反复追问“为什么必须如此”，观察移去某条默认前提后哪些旧决策会立刻失去依据。'
  },
  {
    title: '破界创新与第一创新：更换前提，从底层原理推导新方案',
    detail: '用“破、立、见”重构卡住的旧系统，或借基础学科原理带条件迁移到新行业；做成本重组时先锁定相同交付物、功能与计量单位。'
  },
  {
    title: '组织刷新对齐使命、文化与战略',
    detail: '当团队旧使命完成或增长见顶时，从组织为用户带来的真实变化重新追问存在理由，再将新前提落到文化原则、激励机制与资源取舍中。'
  },
  {
    title: '用思想实验、逻辑三洽与反证条件审查自己的信念',
    detail: '遇到行业共识先追查是否来自同一源头的重复转述；用自洽、他洽、续洽逐项复核判断，并提前写下“什么反证出现时我们愿意改判”。'
  }
];

const DIYIXINGYUANLI_SCENARIOS: readonly string[] = ['审查旧经验能否外推到新场景', '定位隐含基石假设并破界重构', '按第一性原理拆解并重组成本', '用逻辑三洽与思想实验审视共识'];

const DIYIXINGYUANLI_STARTER_PROMPTS: readonly MeditationStarterPrompt[] = [
  {
    question: '团队过去跑通的增长打法最近突然失灵，怎么用《第一性原理》判断是不是撞上了非连续性，并找出卡住我们的隐含基石假设？',
    routes: ['经验外推审查', '隐含假设定位'],
    fallbackReply:
      '1. 先列旧打法成立的边界条件：写清过去生效时的流量结构、客群特征、成本口径和竞争格局，逐项对照今天哪些条件已经断裂。\n2. 沿现有动作向上追问假设：对最习以为常的流程问三次“为什么必须这样”，把藏在行业习惯里的基石假设显性化。\n3. 做破界替换推演：尝试替换其中最受限的一条前提，推导新前提下产品交付与获客结构会怎么变，并圈定旧系统依然适用的保留范围。'
  },
  {
    question: '供应商报价居高不下，怎么按第一性原理把成本拆到最底层要素，验证到底有没有大幅降本的空间？',
    routes: ['同口径成本拆解', '第一创新重组'],
    fallbackReply:
      '1. 锁定完全一致的交付基准：先固定功能指标、良率、交付周期与计量单位，避免拿缩水规格伪装降本。\n2. 拆穿报价黑盒到物理/要素层：把报价逐项还原为原材料市场价、工艺加工、良率损耗、物流与渠道加价，找出占比最高或溢价最离谱的环节。\n3. 用新前提重组并算总账：评估能否换工艺、换材料或重排协作方式，把重组后的隐性开发、切换与售后成本一并计入同口径总成本后再做决策。'
  },
  {
    question: '行业里人人都在喊同一个趋势，怎么用“共识溯源 + 逻辑三洽 + 反证条件”检验这是真机会还是盲目从众？',
    routes: ['共识原始证据审计', '逻辑三洽与反证设置'],
    fallbackReply:
      '1. 追查共识源头：把听到的多方表态溯源到最初观察，区分“10 个人独立验证”还是“1 篇报道被转述了 10 遍”。\n2. 逐项跑通逻辑三洽：查内部推理与事实是否自洽、与更底层商业/学科规律是否他洽、遇到新变量或周期变化后是否续洽。\n3. 预设可证伪的改判红线：在投入重资源前，白纸黑字写下「若 30 天内某关键指标未达 X 或出现反例 Y，即刻承认原判断有误并止损」。'
  }
];

export const MEDITATION_BOOKS: readonly MeditationBook[] = [
  {
    no: '01',
    id: 'wodefendou',
    isLit: true,
    category: 'thinking',
    title: '我的奋斗',
    englishTitle: 'MEIN KAMPF · CRITICAL READING',
    author: '历史批判研读 · Ralph Manheim 英译本底本',
    coverSrc: wodefendouCover,
    thesis:
      '以历史研读、史料校勘与媒体识读为方法，拆开作者陈述、版本异文与独立证据，逐项核查单一归因、宣传闭环、制度权利链与扩张正当化叙述。',
    coreIdea: WODEFENDOU_CORE_IDEA,
    principles: WODEFENDOU_PRINCIPLES,
    scenarios: WODEFENDOU_SCENARIOS,
    starterPrompts: WODEFENDOU_STARTER_PROMPTS,
    x: 1134,
    y: 682,
    tilt: '-0.6deg',
    tone: 1
  },
  {
    no: '02',
    id: 'xuehuitiwen',
    isLit: true,
    category: 'thinking',
    title: '学会提问',
    englishTitle: 'ASKING THE RIGHT QUESTIONS',
    author: '[美] 尼尔·布朗 / 斯图尔特·基利 · 原书第 11 版',
    coverSrc: xuehuitiwenCover,
    thesis:
      '用一连串关键问题检查他人和自己的论证，按理由、证据和具体情境形成可修正的判断，并用好奇的方式把判断带回对话和行动。',
    coreIdea: XUEHUITIWEN_CORE_IDEA,
    principles: XUEHUITIWEN_PRINCIPLES,
    scenarios: XUEHUITIWEN_SCENARIOS,
    starterPrompts: XUEHUITIWEN_STARTER_PROMPTS,
    x: 1155,
    y: 376,
    tilt: '1.5deg',
    tone: 1
  },
  {
    no: '03',
    id: 'diyixingyuanli',
    isLit: true,
    category: 'thinking',
    title: '第一性原理',
    englishTitle: 'FIRST PRINCIPLES',
    author: '李善友 · 人民邮电出版社',
    coverSrc: diyixingyuanliCover,
    thesis:
      '经验总有适用边界：先显性化支撑旧系统的基石假设，按公理化演绎重构新前提实现破界创新与第二曲线，再用思想实验、逻辑三洽与反证条件持续校准判断。',
    coreIdea: DIYIXINGYUANLI_CORE_IDEA,
    principles: DIYIXINGYUANLI_PRINCIPLES,
    scenarios: DIYIXINGYUANLI_SCENARIOS,
    starterPrompts: DIYIXINGYUANLI_STARTER_PROMPTS,
    x: 650,
    y: 795,
    tilt: '-1.6deg',
    tone: 2
  },
  {
    no: '04',
    id: 'boyilun',
    isLit: true,
    category: 'thinking',
    title: '博弈论与经济行为',
    englishTitle: 'THEORY OF GAMES AND ECONOMIC BEHAVIOR',
    author: '[美] 约翰·冯·诺伊曼 / 奥斯卡·摩根斯顿 · 三联书店',
    coverSrc: boyilunCover,
    thesis:
      '从行动规则、信息集与效用标定出发，先算二人零和的极小极大保障，再用联盟特征函数、占优与稳定集检验多人合作、表决与市场议价的稳健分配。',
    coreIdea: BOYILUN_CORE_IDEA,
    principles: BOYILUN_PRINCIPLES,
    scenarios: BOYILUN_SCENARIOS,
    starterPrompts: BOYILUN_STARTER_PROMPTS,
    x: 900,
    y: 1122,
    tilt: '-1.8deg',
    tone: 1
  },
  { no: '05', id: 'fastslow', isLit: false, category: 'thinking', title: '思考，快与慢', englishTitle: 'THINKING, FAST AND SLOW', author: '丹尼尔·卡尼曼', x: 185, y: 108, tilt: '-2.8deg', tone: 2 },
  { no: '06', id: 'principles', isLit: false, category: 'thinking', title: '原则', englishTitle: 'PRINCIPLES', author: '瑞·达利欧', x: 1150, y: 78, tilt: '-1.5deg', tone: 1 },
  { no: '07', id: 'pyramid', isLit: false, category: 'thinking', title: '金字塔原理', englishTitle: 'MINTO PYRAMID PRINCIPLE', author: '芭芭拉·明托', x: 185, y: 395, tilt: '2.4deg', tone: 3 },
  { no: '08', id: 'blackswan', isLit: false, category: 'thinking', title: '黑天鹅', englishTitle: 'THE BLACK SWAN', author: '纳西姆·塔勒布', x: 420, y: 245, tilt: '-2.1deg', tone: 2 },
  { no: '09', id: 'antifragile', isLit: false, category: 'thinking', title: '反脆弱', englishTitle: 'ANTIFRAGILE', author: '纳西姆·塔勒布', x: 650, y: 210, tilt: '1.2deg', tone: 1 },
  { no: '10', id: 'trueneed', isLit: false, category: 'product', title: '真需求', englishTitle: 'TRUE NEED', author: '梁宁', x: 2136, y: 930, tilt: '-1.6deg', tone: 1 },
  { no: '11', id: 'naval', isLit: false, category: 'product', title: '纳瓦尔宝典', englishTitle: 'ALMANACK OF NAVAL', author: '埃里克·乔根森', x: 2130, y: 310, tilt: '2.6deg', tone: 2 },
  { no: '12', id: 'zero2one', isLit: false, category: 'product', title: '从 0 到 1', englishTitle: 'ZERO TO ONE', author: '彼得·蒂尔', x: 1894, y: 1085, tilt: '2.0deg', tone: 3 },
  { no: '13', id: 'innovator', isLit: false, category: 'product', title: '创新者的窘境', englishTitle: 'INNOVATOR’S DILEMMA', author: '克莱顿·克里斯坦森', x: 1898, y: 790, tilt: '-2.4deg', tone: 1 },
  { no: '14', id: 'inspired', isLit: false, category: 'product', title: '启示录', englishTitle: 'INSPIRED', author: '马蒂·卡根', x: 2124, y: 615, tilt: '3.1deg', tone: 2 },
  { no: '15', id: 'lean', isLit: false, category: 'product', title: '精益创业', englishTitle: 'THE LEAN STARTUP', author: '埃里克·莱斯', x: 1890, y: 185, tilt: '-1.4deg', tone: 2 },
  {
    no: '16',
    id: 'dingwei',
    isLit: true,
    category: 'product',
    title: '定位',
    englishTitle: 'POSITIONING',
    author: '[美] 阿尔·里斯 / 杰克·特劳特 · 机械工业出版社中文版',
    coverSrc: dingweiCover,
    thesis:
      '从受众真实的选择情境与已有心智阶梯出发，找到有需求、可区分且能持续兑现的心智位置，并用命名、信任状、传播表达与真实运营不断强化同一认知。',
    coreIdea: DINGWEI_CORE_IDEA,
    principles: DINGWEI_PRINCIPLES,
    scenarios: DINGWEI_SCENARIOS,
    starterPrompts: DINGWEI_STARTER_PROMPTS,
    x: 1650,
    y: 752,
    tilt: '1.8deg',
    tone: 3
  },
  { no: '17', id: 'systems', isLit: false, category: 'ai', title: '系统之美', englishTitle: 'THINKING IN SYSTEMS', author: '德内拉·梅多斯', x: 660, y: 500, tilt: '2.2deg', tone: 1 },
  { no: '18', id: 'mythical', isLit: false, category: 'ai', title: '人月神话', englishTitle: 'THE MYTHICAL MAN-MONTH', author: '弗雷德里克·布鲁克斯', x: 426, y: 545, tilt: '-2.9deg', tone: 3 },
  { no: '19', id: 'complexity', isLit: false, category: 'ai', title: '复杂', englishTitle: 'COMPLEXITY', author: '梅拉妮·米歇尔', x: 185, y: 980, tilt: '1.6deg', tone: 2 },
  { no: '20', id: 'designthings', isLit: false, category: 'ai', title: '设计心理学', englishTitle: 'DESIGN OF EVERYDAY THINGS', author: '唐·诺曼', x: 408, y: 840, tilt: '2.5deg', tone: 1 },
  { no: '21', id: 'life3', isLit: false, category: 'ai', title: '生命 3.0', englishTitle: 'LIFE 3.0', author: '迈克斯·泰格马克', x: 646, y: 1105, tilt: '1.5deg', tone: 3 },
  { no: '22', id: 'outofcontrol', isLit: false, category: 'ai', title: '失控', englishTitle: 'OUT OF CONTROL', author: '凯文·凯利', x: 408, y: 1125, tilt: '-1.9deg', tone: 2 },
  { no: '23', id: 'meditations', isLit: false, category: 'mind', title: '沉思录', englishTitle: 'MEDITATIONS', author: '马可·奥勒留', x: 182, y: 685, tilt: '-2.2deg', tone: 1 },
  {
    no: '24',
    id: 'yingxiangli',
    isLit: true,
    category: 'mind',
    title: '影响力',
    englishTitle: 'INFLUENCE, NEW AND EXPANDED',
    author: '[美] 罗伯特·西奥迪尼 · 闾佳译 · 全新升级版',
    coverSrc: yingxiangliCover,
    thesis:
      '人在时间与精力有限时会借助互惠、喜好、社会认同、权威、稀缺、承诺与一致、联盟七类线索快速决策；看清线索是否真实切题，既能诚实提出请求，也能守住独立判断。',
    coreIdea: YINGXIANGLI_CORE_IDEA,
    principles: YINGXIANGLI_PRINCIPLES,
    scenarios: YINGXIANGLI_SCENARIOS,
    starterPrompts: YINGXIANGLI_STARTER_PROMPTS,
    x: 1392,
    y: 1112,
    tilt: '1.6deg',
    tone: 3
  },
  { no: '25', id: 'peak', isLit: false, category: 'mind', title: '刻意练习', englishTitle: 'PEAK', author: '安德斯·埃里克森', x: 1146, y: 1298, tilt: '-1.3deg', tone: 2 },
  { no: '26', id: 'flow', isLit: false, category: 'mind', title: '心流', englishTitle: 'FLOW', author: '米哈里·契克森米哈赖', x: 896, y: 222, tilt: '2.3deg', tone: 3 },
  { no: '27', id: 'sapiens', isLit: false, category: 'mind', title: '人类简史', englishTitle: 'SAPIENS', author: '尤瓦尔·赫拉利', x: 1398, y: 218, tilt: '-2.6deg', tone: 1 },
  { no: '28', id: 'deepwork', isLit: false, category: 'mind', title: '深度工作', englishTitle: 'DEEP WORK', author: '卡尔·纽波特', x: 1648, y: 150, tilt: '1.6deg', tone: 2 },
  {
    no: '29',
    id: 'guanggaorendezibai',
    isLit: true,
    category: 'product',
    title: '一个广告人的自白',
    englishTitle: 'CONFESSIONS OF AN ADVERTISING MAN',
    author: '[美] 大卫·奥格威 · 林桦译',
    coverSrc: guanggaorendezibaiCover,
    thesis:
      '以产品事实和买方真实需求发现可兑现的消费者承诺，让标题、主图、分镜与事实证明指向同一品牌形象，并通过可比小测与专业交付持续兑现转化与长期复购。',
    coreIdea: GUANGGAORENDEZIBAI_CORE_IDEA,
    principles: GUANGGAORENDEZIBAI_PRINCIPLES,
    scenarios: GUANGGAORENDEZIBAI_SCENARIOS,
    starterPrompts: GUANGGAORENDEZIBAI_STARTER_PROMPTS,
    x: 1638,
    y: 438,
    tilt: '-1.8deg',
    tone: 1
  },
  {
    no: '30',
    id: 'jingtoudeyufa',
    isLit: true,
    category: 'mind',
    title: '镜头的语法',
    englishTitle: 'GRAMMAR OF THE SHOT',
    author: '[美] 罗伊·汤普森 / 克里斯托弗·J·鲍恩 · 李蕊译',
    coverSrc: jingtoudeyufaCover,
    thesis:
      '把剧本和叙事意图转化为清晰可剪的镜头语言：先定观众必须看懂的信息，再统筹景别、构图、焦距、光影、轴线与运镜，为剪辑台交付连贯可靠的画面。',
    coreIdea: JINGTOUDEYUFA_CORE_IDEA,
    principles: JINGTOUDEYUFA_PRINCIPLES,
    scenarios: JINGTOUDEYUFA_SCENARIOS,
    starterPrompts: JINGTOUDEYUFA_STARTER_PROMPTS,
    x: 1148,
    y: 988,
    tilt: '1.4deg',
    tone: 2
  },
  {
    no: '31',
    id: 'jieshi',
    isLit: true,
    category: 'product',
    title: '借势',
    englishTitle: 'LEVERAGING MOMENTUM',
    author: '金枪大叔 · 北京联合出版公司',
    coverSrc: jieshiCover,
    thesis:
      '小品牌不必为每条认知和每次接触从头付钱：从顾客已有认知与真实场景出发，借可核查的外部势能，把有限资源集中打透一个看得清的局部并持续验证。',
    coreIdea: JIESHI_CORE_IDEA,
    principles: JIESHI_PRINCIPLES,
    scenarios: JIESHI_SCENARIOS,
    starterPrompts: JIESHI_STARTER_PROMPTS,
    x: 1644,
    y: 1058,
    tilt: '-1.5deg',
    tone: 1
  },
  {
    no: '32',
    id: 'zhujue',
    isLit: true,
    category: 'mind',
    title: '主角',
    englishTitle: 'PROTAGONIST',
    author: '金枪大叔 · 湖南文艺出版社',
    coverSrc: zhujueCover,
    thesis:
      '普通人可以借流媒体把真实的经历、个性和作品变成可识别的个人品牌，再以持续的价值供给和可靠交付，把注意力积累成信任、指名选择与商业溢价。',
    coreIdea: ZHUJUE_CORE_IDEA,
    principles: ZHUJUE_PRINCIPLES,
    scenarios: ZHUJUE_SCENARIOS,
    starterPrompts: ZHUJUE_STARTER_PROMPTS,
    x: 1394,
    y: 804,
    tilt: '1.3deg',
    tone: 2
  },
  {
    no: '33',
    id: 'qianyishi',
    isLit: true,
    category: 'mind',
    title: '潜意识',
    englishTitle: 'THE POWER OF YOUR SUBCONSCIOUS MIND',
    author: '[美] 约瑟夫·墨菲 · 吴忌寒译',
    coverSrc: qianyishiCover,
    thesis:
      '察觉自己早已习惯相信的大前提与自动反应，把模糊愿望落成可接纳的短句、可排练的头脑电影和可验证的下一步行动，同时把练习意图与现实证据清清楚楚分开。',
    coreIdea: QIANYISHI_CORE_IDEA,
    principles: QIANYISHI_PRINCIPLES,
    scenarios: QIANYISHI_SCENARIOS,
    starterPrompts: QIANYISHI_STARTER_PROMPTS,
    x: 1392,
    y: 500,
    tilt: '-1.4deg',
    tone: 1
  },
  {
    no: '34',
    id: 'qianyishizhimen',
    isLit: true,
    category: 'mind',
    title: '潜意识之门',
    englishTitle: 'GENERATIVE TRANCE',
    author: '[美] 斯蒂芬·吉利根 · 洪伟凯译',
    coverSrc: qianyishizhimenCover,
    thesis:
      '当旧的身份地图和神经肌肉锁结让人反复卡住时，先建立中正、开放、有资源的状态，让有意识的正向意图与创造性潜意识合作，并把新选择带回日常检验。',
    coreIdea: QIANYISHIZHIMEN_CORE_IDEA,
    principles: QIANYISHIZHIMEN_PRINCIPLES,
    scenarios: QIANYISHIZHIMEN_SCENARIOS,
    starterPrompts: QIANYISHIZHIMEN_STARTER_PROMPTS,
    x: 902,
    y: 810,
    tilt: '1.5deg',
    tone: 2
  },
  {
    no: '35',
    id: 'yinbaodian',
    isLit: true,
    category: 'product',
    title: '引爆点',
    englishTitle: 'THE TIPPING POINT',
    author: '[加] 马尔科姆·格拉德威尔 · 钱清 / 覃爱冬译',
    coverSrc: yinbaodianCover,
    thesis:
      '流行与行为扩散不会凭空爆发，而是取决于传播者的网络位置、信息或体验的附着力以及当下情境；先把变化量化，再用小规模对照试验检验最能撬动结果的局部干预。',
    coreIdea: YINBAODIAN_CORE_IDEA,
    principles: YINBAODIAN_PRINCIPLES,
    scenarios: YINBAODIAN_SCENARIOS,
    starterPrompts: YINBAODIAN_STARTER_PROMPTS,
    x: 902,
    y: 506,
    tilt: '-1.6deg',
    tone: 1
  },
  {
    no: '36',
    id: 'yiqiecongguanggaokaishi',
    isLit: true,
    category: 'product',
    title: '一切从广告开始',
    englishTitle: 'SCIENTIFIC ADVERTISING & MY LIFE IN ADVERTISING',
    author: '[美] 克劳德·霍普金斯 · 阮斯晗译',
    coverSrc: yiqiecongguanggaokaishiCover,
    thesis:
      '把广告当作一场可以追踪的推销：从具体买家的使用任务与真实购买障碍出发，用可核验的事实、试用和完整文案促成下单，再凭回应、获客成本、复购与回款决定保留或放量。',
    coreIdea: YIQIECONGGUANGGAOKAISHI_CORE_IDEA,
    principles: YIQIECONGGUANGGAOKAISHI_PRINCIPLES,
    scenarios: YIQIECONGGUANGGAOKAISHI_SCENARIOS,
    starterPrompts: YIQIECONGGUANGGAOKAISHI_STARTER_PROMPTS,
    x: 1878,
    y: 478,
    tilt: '1.7deg',
    tone: 2
  }
];

export const LIT_MEDITATION_BOOKS = MEDITATION_BOOKS.filter((book) => book.isLit);

/**
 * 集思录开场语录动效模式开关（单行切换，两套方案完整保留）：
 * - 'return-to-books'（方案 B，当前对外默认）：各归其书，36 句语录精准飞回桌面上对应的 28 本书
 * - 'radial-mist'（方案 A，完整保留备用）：径向拨云，白雾从屏幕正中央向四周圆弧拨开
 */
export type MeditationIntroMode = 'return-to-books' | 'radial-mist';
export const MEDITATION_INTRO_MODE: MeditationIntroMode = 'return-to-books';

export type MeditationIntroQuoteTier = 'hero-blue' | 'subhero' | 'subhero-blue' | 'mid' | 'mid-blue' | 'fine';

export type MeditationIntroQuote = {
  bookId: string;
  text: string;
  src: string;
  tier: MeditationIntroQuoteTier;
  x: number;
  y: number;
  rot: number;
  op: number;
  mobileX?: number;
  mobileY?: number;
  mobileWidth?: number;
  mobileAlign?: 'left' | 'center' | 'right';
  mobileHide?: boolean;
};

/** 11 行紧密错位拼贴（36 句 1 对 1 完整覆盖全桌 36 本书，零重叠；移动端精选 7 句按左右错落 S 型排布，零裁切零重叠） */
export const MEDITATION_INTRO_QUOTES: readonly MeditationIntroQuote[] = [
  // Row 1 (y=6%) · 顶部边缘书目（反脆弱 / 心流 / 人类简史 / 深度工作）
  { bookId: 'antifragile', text: '风会熄灭蜡烛，却使火越烧越旺。', src: '反脆弱', tier: 'fine', x: 13, y: 6, rot: -1.6, op: 0.62, mobileHide: true },
  { bookId: 'flow', text: '挑战与能力匹配，即入心流。', src: '心流', tier: 'fine', x: 38, y: 6.5, rot: 1.2, op: 0.6, mobileX: 40, mobileY: 9, mobileWidth: 68, mobileAlign: 'left' },
  { bookId: 'sapiens', text: '人类因共同故事而强大。', src: '人类简史', tier: 'fine', x: 63, y: 6, rot: -1.1, op: 0.58, mobileHide: true },
  { bookId: 'deepwork', text: '深度工作是稀缺超能力。', src: '深度工作', tier: 'fine', x: 87, y: 6.5, rot: 1.5, op: 0.58, mobileHide: true },

  // Row 2 (y=14%) · 上层左中右（人月神话 / 原则 / 精益创业）
  { bookId: 'mythical', text: '向落后项目加人只会让它更慢。', src: '人月神话', tier: 'mid', x: 19, y: 14, rot: 1.4, op: 0.84, mobileHide: true },
  { bookId: 'principles', text: '痛苦加反思，等于进步。', src: '原则', tier: 'fine', x: 51, y: 14, rot: -0.9, op: 0.62, mobileHide: true },
  { bookId: 'lean', text: '快速试错，验证认知闭环。', src: '精益创业', tier: 'fine', x: 83, y: 14.5, rot: -1.7, op: 0.62, mobileHide: true },

  // Row 3 (y=22.5%) · 上半主视觉（思考快与慢 / 学会提问 / 一个广告人的自白）
  { bookId: 'fastslow', text: '你看到的，就是全部。', src: '思考，快与慢', tier: 'subhero', x: 21, y: 22.5, rot: -2.0, op: 0.93, mobileHide: true },
  { bookId: 'xuehuitiwen', text: '好的问题，比急于给出答案更接近真相。', src: '学会提问', tier: 'subhero-blue', x: 50, y: 22.5, rot: 1.4, op: 0.96, mobileX: 57, mobileY: 19.5, mobileWidth: 74, mobileAlign: 'right' },
  { bookId: 'guanggaorendezibai', text: '标题要能单独带出品牌与利益。', src: '一个广告人的自白', tier: 'mid-blue', x: 81, y: 22.5, rot: -1.6, op: 0.9, mobileHide: true },

  // Row 4 (y=31%) · 中上层（系统之美 / 金字塔原理 / 潜意识 / 纳瓦尔宝典）
  { bookId: 'systems', text: '杠杆点常在不显眼处。', src: '系统之美', tier: 'fine', x: 13, y: 31, rot: 1.8, op: 0.62, mobileHide: true },
  { bookId: 'pyramid', text: '先说结论，逻辑递进。', src: '金字塔原理', tier: 'mid', x: 38, y: 31, rot: -1.1, op: 0.84, mobileX: 38, mobileY: 31.5, mobileWidth: 64, mobileAlign: 'left' },
  { bookId: 'qianyishi', text: '把模糊愿望落成可排练的下一步。', src: '潜意识', tier: 'mid-blue', x: 64, y: 31, rot: 1.3, op: 0.9, mobileHide: true },
  { bookId: 'naval', text: '用杠杆放大判断力。', src: '纳瓦尔宝典', tier: 'mid-blue', x: 87, y: 31, rot: -1.8, op: 0.88, mobileHide: true },

  // Row 5 (y=39%) · 中上内圈（黑天鹅 / 引爆点 / 一切从广告开始）
  { bookId: 'blackswan', text: '极端事件改写世界。', src: '黑天鹅', tier: 'fine', x: 19, y: 39, rot: -1.5, op: 0.62, mobileHide: true },
  { bookId: 'yinbaodian', text: '微小的局部变化，也能越过引爆点。', src: '引爆点', tier: 'mid-blue', x: 50, y: 38.5, rot: 0.7, op: 0.9, mobileHide: true },
  { bookId: 'yiqiecongguanggaokaishi', text: '把广告当作一场可追踪的销售。', src: '一切从广告开始', tier: 'mid-blue', x: 82, y: 39, rot: 1.4, op: 0.9, mobileHide: true },

  // Row 6 (y=49%) · 中央主焦点（沉思录 / 我的奋斗[C位] / 启示录）
  { bookId: 'meditations', text: '我们听到的只是观点，而非事实。', src: '沉思录', tier: 'fine', x: 11.5, y: 49, rot: -2.0, op: 0.6, mobileHide: true },
  { bookId: 'wodefendou', text: '把陈述、出处与竞争解释逐项拆开，才看得清历史叙述。', src: '我的奋斗', tier: 'hero-blue', x: 50, y: 49, rot: -0.9, op: 1, mobileX: 50, mobileY: 45.5, mobileWidth: 86, mobileAlign: 'center' },
  { bookId: 'inspired', text: '先验证价值，再投入规模。', src: '启示录', tier: 'fine', x: 89.5, y: 49, rot: 2.0, op: 0.58, mobileHide: true },

  // Row 7 (y=59.5%) · 中下内圈（设计心理学 / 主角 / 创新者的窘境）
  { bookId: 'designthings', text: '好设计不言自明。', src: '设计心理学', tier: 'fine', x: 18, y: 59.5, rot: 1.6, op: 0.58, mobileHide: true },
  { bookId: 'zhujue', text: '让自己值钱，是更好的商业模式。', src: '主角', tier: 'mid-blue', x: 50, y: 59.5, rot: -0.8, op: 0.9, mobileX: 58, mobileY: 59.5, mobileWidth: 72, mobileAlign: 'right' },
  { bookId: 'innovator', text: '好公司常死于把旧事做得太好。', src: '创新者的窘境', tier: 'fine', x: 82, y: 59.5, rot: -1.5, op: 0.62, mobileHide: true },

  // Row 8 (y=68%) · 下半层（第一性原理 / 潜意识之门 / 定位 / 真需求）
  { bookId: 'diyixingyuanli', text: '回到基石假设，重推系统的起点。', src: '第一性原理', tier: 'mid-blue', x: 15, y: 68, rot: -1.5, op: 0.9, mobileHide: true },
  { bookId: 'qianyishizhimen', text: '回到中正，让意识与潜意识合作。', src: '潜意识之门', tier: 'mid-blue', x: 38, y: 68, rot: 1.1, op: 0.9, mobileHide: true },
  { bookId: 'dingwei', text: '真正的战场从来在心智。', src: '定位', tier: 'mid-blue', x: 64, y: 68, rot: -1.2, op: 0.9, mobileHide: true },
  { bookId: 'trueneed', text: '产品交付的是被满足的真需求。', src: '真需求', tier: 'fine', x: 87, y: 68, rot: 1.5, op: 0.62, mobileHide: true },

  // Row 9 (y=76.5%) · 下半主视觉（生命 3.0 / 镜头的语法 / 从 0 到 1）
  { bookId: 'life3', text: '智能是达成复杂目标的能力。', src: '生命 3.0', tier: 'fine', x: 19, y: 76.5, rot: -1.5, op: 0.6, mobileHide: true },
  { bookId: 'jingtoudeyufa', text: '先决定观众必须看懂什么，再选景别。', src: '镜头的语法', tier: 'subhero', x: 50, y: 76.5, rot: 0.9, op: 0.93, mobileX: 43, mobileY: 70, mobileWidth: 74, mobileAlign: 'left' },
  { bookId: 'zero2one', text: '竞争是失败者的游戏。', src: '从 0 到 1', tier: 'mid', x: 83, y: 76.5, rot: 1.4, op: 0.86, mobileHide: true },

  // Row 10 (y=85%) · 底层（失控 / 博弈论与经济行为 / 刻意练习 / 借势）
  { bookId: 'outofcontrol', text: '真正的生命力诞生在失控边缘。', src: '失控', tier: 'fine', x: 13, y: 85, rot: 1.4, op: 0.6, mobileHide: true },
  { bookId: 'boyilun', text: '先求可保障的底线，再验联盟的稳定。', src: '博弈论与经济行为', tier: 'mid-blue', x: 36, y: 85, rot: -1.1, op: 0.9, mobileX: 56, mobileY: 81.5, mobileWidth: 76, mobileAlign: 'right' },
  { bookId: 'peak', text: '走出舒适区的刻意练习。', src: '刻意练习', tier: 'mid', x: 65, y: 85, rot: 1.2, op: 0.82, mobileHide: true },
  { bookId: 'jieshi', text: '小品牌不必为每条认知从头付钱。', src: '借势', tier: 'mid-blue', x: 87, y: 85, rot: -1.4, op: 0.9, mobileHide: true },

  // Row 11 (y=92.5%) · 底角收束（复杂 / 影响力）
  { bookId: 'complexity', text: '局部互动，涌现整体秩序。', src: '复杂', tier: 'fine', x: 22, y: 92.5, rot: -1.2, op: 0.62, mobileHide: true },
  { bookId: 'yingxiangli', text: '稀缺与认同暗中左右选择。', src: '影响力', tier: 'mid-blue', x: 78, y: 92.5, rot: 1.3, op: 0.9, mobileHide: true }
];
