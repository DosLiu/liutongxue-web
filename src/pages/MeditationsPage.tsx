import { FormEvent, KeyboardEvent as ReactKeyboardEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FIGURE_CHAT_HISTORY_LIMIT } from '../../api/_lib/figure-chat-limits.js';
import type { FigureChatQuota, IncomingMessage } from '../../api/_lib/figure-chat.js';
import SiteHeader from '../components/SiteHeader';
import {
  LIT_MEDITATION_BOOKS,
  MEDITATION_BOOKS,
  MEDITATION_CATEGORY_LABELS,
  MEDITATION_FILTER_ITEMS,
  MEDITATION_INTRO_MODE,
  MEDITATION_INTRO_QUOTES,
  MEDITATION_WORLD_HEIGHT,
  MEDITATION_WORLD_WIDTH,
  MEDITATION_ZONE_CENTERS,
  type MeditationBook,
  type MeditationFilterKey
} from '../data/meditationsBooks';
import { isNearChatBottom, normalizeAssistantReply } from '../features/figure-chat/client';
import { isStaticChatResponse, requestFigureChat, requestFigureChatHealth } from '../features/figure-chat/request';
import { canUseFigureChatStaticFallback, getFigureChatApiUrl } from '../features/figure-chat/runtime';
import EmailLoginModal from '../features/email-auth/EmailLoginModal';
import { useEmailAuth } from '../features/email-auth/useEmailAuth';
import { isSiteReducedMotion } from '../motion';
import { sitePaths } from '../site';
import { acquireBodyScrollLock } from '../utils/bodyScrollLock';
import './MeditationsPage.css';

type ChatBubble = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  routes?: readonly string[];
};

const INTRO_SESSION_STORAGE_KEY = 'jisilu_intro_played_v1';

type IntroPhase = 'idle' | 'showing' | 'dispersing';

type IntroSnapshot = {
  vw: number;
  vh: number;
  camX: number;
  camY: number;
  camScale: number;
};

const MEDITATION_BOOK_MAP = new Map<string, MeditationBook>(MEDITATION_BOOKS.map((book) => [book.id, book]));
const LIT_BOOK_INDEX_MAP = new Map<string, number>(LIT_MEDITATION_BOOKS.map((book, index) => [book.id, index]));

const computeCenteredCamera = (vw: number, vh: number) => {
  const isNarrow = vw < 768;
  const scale = isNarrow ? 0.72 : 0.92;
  const focusX = 1232;
  const focusY = 822;
  const minX = vw - MEDITATION_WORLD_WIDTH * scale - 160;
  const maxX = 160;
  const minY = vh - MEDITATION_WORLD_HEIGHT * scale - 180;
  const maxY = 140;
  return {
    x: Math.min(maxX, Math.max(minX, vw / 2 - focusX * scale)),
    y: Math.min(maxY, Math.max(minY, vh / 2 - focusY * scale - 10)),
    scale,
    animate: false
  };
};

const createBubbleId = () => `med-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const buildLocalPreviewFallback = (question: string, bookId?: string) => {
  const q = question.trim();
  if (bookId === 'wodefendou' || /(我的奋斗|Mein Kampf|史料校勘|宣传识读|后版异文|替罪归因|紧急自卫|制度权利|Ralph Manheim)/i.test(q)) {
    return '已按《我的奋斗（历史批判研读）》的史料校勘与媒体识读框架拆解你的问题：\n\n1. 先标材料角色与版本出处：把作者陈述、译注、后版异文与同期独立档案分栏登记，同一原始来源经多次转引只按 1 条证据链计。\n2. 拆开观察、定性与因果机制：剥离单一群体归因与“把反驳当证据”的宣传闭环，补齐同一时期的竞争解释与缺失证据。\n3. 核查权利链与成效口径：逐条追踪条文中的资格、决定者、撤换与救济，把自报声量、掌声与长期独立记录分开核对。';
  }
  if (bookId === 'boyilun' || /(博弈论与经济行为|博弈论|摩根斯顿|极小极大|零和矩阵|鞍点|特征函数|联盟占优|稳定集|最小获胜联盟|可转移效用|保留价|minimax)/i.test(q)) {
    return '已按《博弈论与经济行为》的策略与合作博弈框架拆解你的问题：\n\n1. 先写清规则、信息集与支付结构：明确参与者、行动顺序、行动当下可见信号、效用标定与协议可执行边界。\n2. 二人对抗先算双侧保障：先查纯策略鞍点与逆向归纳，无鞍点时求解混合策略，用行方最低保障与列方最高上界夹住博弈值。\n3. 多人合作与议价先算联盟特征值：以各子联盟保障值检验分配是否会被子联盟占优推翻，交易量与价格区间分开核算。';
  }
  if (bookId === 'diyixingyuanli' || /(第一性原理|李善友|非连续性|第二曲线|基石假设|公理化思维|破界创新|组织刷新|第一创新|逻辑三洽|思想实验|反共识|成本拆解)/.test(q)) {
    return '已按《第一性原理》的公理化与破界创新框架拆解你的问题：\n\n1. 审查旧经验的连续性边界：写清过去打法成立的时间、客群与前提条件，核查新场景是否已经出现非连续性断裂。\n2. 显性化并替换受限基石假设：沿现有规则向上追问“为什么必须如此”，用新前提推导破界方案，或在同交付口径下把成本拆到最底层要素重组。\n3. 用逻辑三洽与反证条件复核判断：先追查行业共识是否来自单一源头重复转述，再按自洽、他洽、续洽检验，并提前写下改判红线。';
  }
  if (bookId === 'yiqiecongguanggaokaishi' || /(一切从广告开始|霍普金斯|科学的广告|直效广告|回应成本|获客成本|回款|同正文|试用兑付|兑换券|经销|门店补货|保留基线|改款试吃|跟进信|购买障碍)/.test(q)) {
    return '已按《一切从广告开始》的霍普金斯直效广告与验证框架拆解你的问题：\n\n1. 从具体买家任务与购买障碍出发：先查顾客今天怎么解决、卡在付款前哪一步，用可核验的产品规格或工艺事实写具体卖点，并在同一正文下对比不同标题理由。\n2. 让试用兑付和门店供货先就绪：用足量样品、到店兑换或先试后付降低决策门槛，投放前先落实当地有货、能兑付且有人补货，区分新增销售与门店转移。\n3. 留来源标记、分开算账并保留基线小试：同窗口对齐回应成本、付费新客成本、净贡献与实际回款；现行有效广告先继续跑，在相近条件下小试复验再决定放量。';
  }
  if (bookId === 'yingxiangli' || /(影响力|西奥迪尼|互惠|社会认同|稀缺|承诺与一致|联盟|登门槛|抛低球|拒绝-后撤|知觉对比|光环效应|多元无知|圈内偏袒|互赖|说服|赠品|限时)/.test(q)) {
    return '已按《影响力（全新升级版）》的七原则与核查框架拆解你的问题：\n\n1. 先把收益、代价与可逆性拉回完整基准：去掉首价、折扣、赠品或限时带来的参照干扰，把必付费用、增项与替代方案放到同一范围和周期对比。\n2. 按沟通卡点选对真实线索：尚未打开对话时靠适配的真实帮助、喜好与共同身份培养关系；缺把握时补可比同侪证据与切题权威依据；已认可未行动时再给真实稀缺约束与自愿承诺。\n3. 核查上游与保留真实退出权：辨明评价与排队是否同源重复，检查专家利益立场，遇条件变更（抛低球）按现条件重选，并让承诺与合作保持可修订空间。';
  }
  if (bookId === 'yinbaodian' || /(引爆点|格拉德威尔|联络员|内行|推销员|附着力|150法则|150 法则|互动记忆|渠道疲劳|采纳断层|首次采用|持续采用|微弱关系|转介绍|扩散|口碑试点)/.test(q)) {
    return '已按《引爆点》的传播扩散与小试框架拆解你的问题：\n\n1. 先定目标行为、分母与观察窗：把想推动的具体动作、观察周期和对比基线写清，从传播者（联络员/内行/推销员）、信息附着力和当下情境三个角度提出可区分假说，挑最能改变决定的一项做小试。\n2. 分开衡量触达、理解、首用与续用：首用以合格触达者为分母，续用以同批完成首次动作且过观察窗的人为分母；遇到群发增多却回复下滑，分列频率、受众和回复质量排查渠道疲劳。\n3. 跨圈扩张前做好转译与承诺核对：为下一圈补齐可比同行证据、明确入口提示与可退出小试，扩张前先盘清老渠道承诺和真实交付容量。';
  }
  if (bookId === 'qianyishizhimen' || /(潜意识之门|吉利根|生生不息|中正|COSMIC|神经肌肉锁结|原型资源|关系咒语|两极和解|四方钻石|资源委员会|正向意图|创造性接纳|第二层皮肤)/i.test(q)) {
    return '已按《潜意识之门》的生生不息创造性框架拆解你的问题：\n\n1. 先核对准备底座：把外部事件、身体紧绷与惯常解释分开写清，把“不想再怎样”改写成简短有共鸣的正向意图，先通过身体支撑或熟悉回忆回到中正并确认可用资源。\n2. 用创造性原则松动旧模式：如果卡在内在拉扯，用「两极和解」给对立两端各自的位置和用途；如果卡在单一固执叙述，用「四方钻石」或「资源委员会」打开 3–4 条可区分的新路径。\n3. 把学习带回下一次日常检验：选一个近期可回访的具体场景与小行动，按来源分开记录体验和实际结果，始终保留暂停、调整与重新开始的空间。';
  }
  if (bookId === 'qianyishi' || /(潜意识|暗示|头脑电影|观想|怯场|习惯替代|替代法则|宽恕|感恩|自责|暂放难题|大前提|自我提示|刷手机|拖延|墨菲)/.test(q)) {
    return '已按《潜意识》的自我观察与练习框架拆解你的问题：\n\n1. 回到原话与大前提筛查暗示：把听到的评价或脑中反复冒出的念头原样写下来，区分真实事实与自己预演的部分，把绝对化大前提改写成窄一点、可复核的判断。\n2. 把愿望缩成一个具体动作与排练场景：避免越强迫越紧张，用自己能接受的短句衔接起手动作，或选一个带结束点的短场景轻松排练，再回到现实准备。\n3. 把练习意图和现实证据分开：难题先做足资料再暂放、醒来记成可核查线索；日常旧习惯配具体替代动作，现实安全与健康诊疗优先按专业证据处理。';
  }
  if (bookId === 'zhujue' || /(主角|个人品牌|起号|前三条视频|作品集|钩子|口播|反差|英雄之旅|品牌三系统|免费试样|报价|文旅|小店引流|自嘲|前传|指名选择)/.test(q)) {
    return '已按《主角》的个人品牌与表达经营框架拆解你的问题：\n\n1. 从真实经历与代表作出发：选可核实的亲身小事、阻力与代表作，把识别线索、作品证明与可复述价值观绑成品牌三系统，让受众能认出、能理解、会搜索。\n2. 用反差与开场钩子让人停下来：先给出买家值得停留的钩子，再用一项可同口径核实的真实卖点兑现开头，口播每句只留一个推进事实或行动。\n3. 把传播落回经营与报价：逐层核对曝光、回访、询盘与成交之间的落差，用有边界的免费试样换取明确机会，并在同口径下按客户潜在增量收益解释报价。';
  }
  if (bookId === 'jieshi' || /(借势|金枪大叔|以弱胜强|价格锚点|局部市场|广告语|口语|低预算|接单|客户组合|短视频试错|记忆检查|怀旧|破圈|社区小店|小餐饮)/.test(q)) {
    return '已按《借势》的小品牌以弱胜强框架拆解你的问题：\n\n1. 先找顾客已经懂什么与真实交集：看用户原本拿什么对照你的价位与卖点，只借与商品和受众有真实交集、且明确许可范围的外部势能。\n2. 把有限资源打透一个看得清的局部：小团队先锁清客户、场景与交付范围，用一眼看懂品类或好处的名字与顺口广告语跑出可复制的第一胜。\n3. 小步试错并分开记证据：分开检查可见、听清、记住与留存，用短视频单变量试错并按同口径核算品牌与效果成本。';
  }
  if (bookId === 'jingtoudeyufa' || /(镜头|景别|构图|轴线|正反打|运镜|机位|焦距|景深|眼线|视线|拍摄|剪辑|画面|安全区|采访)/.test(q)) {
    return '已按《镜头的语法》的视觉叙事框架拆解你的问题：\n\n1. 先定观众必须看懂的信息，再选景别：远景交代环境与位置，中景交代行动与手势，近景与特写揭示细节、目光或情绪。\n2. 守住构图与视线平衡：确定最终交付画幅与安全区，检查头顶留白、眼线前方的视线空间，以及焦点和光影是否把注意力引向主体。\n3. 按预剪顺序保住连续性：维持 180° 轴线与银幕方向，让正反打机位匹配，运镜带清晰动机并留足可剪起落幅。';
  }
  if (bookId === 'guanggaorendezibai' || /(广告|标题|文案|主图|分镜|投放|换稿|消费者承诺|代理|提案|奥格威)/.test(q)) {
    return '已按《一个广告人的自白》的广告实务框架拆解你的问题：\n\n1. 先定可兑现的消费者承诺：从产品事实和买方需求里挑出最能驱动真实行动的主利益，别先抖机灵。\n2. 让标题、主图与正文指向同一利益：标题要能单独带出品牌与买方利益，正文用可核实事实答疑，画面做到静音也能一眼看懂。\n3. 小测对比、按证据换稿：分开追踪阅读、转化与复购，在同一成本与时间窗下对比备选方案再放量。';
  }
  if (bookId === 'dingwei' || /(定位|心智|品牌|品类|命名|延伸|信任状|竞争|职业定位|差异化)/.test(q)) {
    return '已按《定位》的心智定位框架拆解你的问题：\n\n1. 先还原心智阶梯：看目标受众在真实选择情境下第一反应想起谁、把你放进什么品类、还有哪些直接替代选项。\n2. 找可守住的心智空位：避开在领导者强项上正面硬碰，结合对手取舍与自身可兑现能力，锁定一个有需求且能说清的位置。\n3. 用信任状和运营兑现：补齐顾客能查到的事实证明，并检查命名、传播表达与日常交付是否始终强化同一个位置。';
  }
  if (/(大家都在用|都在用|跟风|热点|必须马上|所有人)/.test(q)) {
    return '1. 还原论证：结论是「必须马上跟进/切换」，理由核心只有「大家都在用」。\n2. 隐含假设：暗含了「多数人的选择 = 符合你当前场景与迁移成本的最优解」。\n3. 逻辑与省略：这属于典型的「诉诸大众」倾向，同时省略了迁移成本与真实留存率。\n4. 行动追问：如果先拿手头最痛的 1 个高频场景试跑 3 天，看到什么结果才值得投入？';
  }
  if (/(300%|权威|研究|数据|报告|效率|统计)/.test(q)) {
    return '1. 查源头与利益：「权威研究」具体是哪家机构？由谁出资？能否看到第一手原文？\n2. 核口径与基数：300% 的分母基准是什么？看的是局部微任务还是端到端流程？均值还是中位数？\n3. 划外推边界：实验样本条件与你的真实工作流有哪些本质差异？';
  }
  if (/(直觉|偏见|选择|决策|纠结)/.test(q)) {
    return '1. 强势反方检视：先写下你的第一直觉，再专门替反方写出 2 条最强理由。\n2. 显性化价值排序：把最在意的两个目标明确排序，检查是否拿次要理由包装情绪。\n3. 预设修正条件：提前约定「未来出现哪 2 个客观信号，就推翻当前判断」。';
  }
  const litTitles = LIT_MEDITATION_BOOKS.map((book) => `《${book.title}》`).join('/');
  return `已按「集思录」已点亮 ${LIT_MEDITATION_BOOKS.length} 套方法论（${litTitles}）拆解你的问题：\n\n1. 先还原论证结构与选择情境：把最终主张、目标受众与支撑理由拆开，分清事实依据与主观假设。\n2. 查隐含前提、竞争参照与关键省略：追问结论成立必须依赖但未说出口的条件，以及被忽略的成本或反例。\n3. 形成可验证的下一步：明确「先用哪 1 个小范围动作验证，看到什么新证据就会调整判断」。`;
};

export default function MeditationsPage() {
  const apiUrl = getFigureChatApiUrl();
  const allowStaticFallback = canUseFigureChatStaticFallback(apiUrl);
  const auth = useEmailAuth();
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);

  const stageRef = useRef<HTMLElement | null>(null);
  const worldRef = useRef<HTMLDivElement | null>(null);
  const zoomValRef = useRef<HTMLSpanElement | null>(null);
  const stageRectRef = useRef<{ left: number; top: number; width: number; height: number }>({
    left: 0,
    top: 56,
    width: 1280,
    height: 800
  });
  // 首帧保持与 SSG 确定性一致避免 React 19 水合告警，挂载后 syncStageRect(true) 立即按真实视口归中
  const initialCamera = useMemo(() => computeCenteredCamera(1280, 800), []);
  const cameraRef = useRef(initialCamera);
  const cameraRafRef = useRef<number>(0);
  const pointerStateRef = useRef({
    down: false,
    dragged: false,
    pointerId: -1,
    startX: 0,
    startY: 0,
    originX: 0,
    originY: 0
  });
  const activePointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinchStateRef = useRef({
    active: false,
    startDist: 0,
    startScale: 1,
    worldX: 0,
    worldY: 0
  });
  const dragResetTimerRef = useRef<number | null>(null);
  const cinemaRef = useRef<HTMLDivElement | null>(null);
  const cinemaStreamRef = useRef<HTMLDivElement | null>(null);
  const previousCinemaStreamRef = useRef<HTMLDivElement | null>(null);
  const cinemaSwipeRef = useRef<{ x: number; y: number; startTime: number; active: boolean }>({
    x: 0,
    y: 0,
    startTime: 0,
    active: false
  });
  const cinemaBackdropPointerDownRef = useRef(false);
  const pulseTimerRef = useRef<number | null>(null);
  const bookInputRef = useRef<HTMLTextAreaElement | null>(null);
  const globalStreamRef = useRef<HTMLDivElement | null>(null);
  const followBookRef = useRef(true);
  const followGlobalRef = useRef(true);
  const bookSendingRef = useRef<Record<string, boolean>>({});
  const globalSendingRef = useRef(false);
  const activeBookIdRef = useRef<string | null>(null);
  const activeControllersRef = useRef<Set<AbortController>>(new Set());

  const [isDragging, setIsDragging] = useState(false);
  const [activeFilter, setActiveFilter] = useState<MeditationFilterKey>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [pulsedBookId, setPulsedBookId] = useState<string | null>(null);

  // 开场语录拨雾动效状态（支持方案 B「各归其书」与方案 A「径向拨云」双模式，默认单次会话自动播 1 次）
  const [introPhase, setIntroPhase] = useState<IntroPhase>('idle');
  const [introRunId, setIntroRunId] = useState(0);
  const [introSnapshot, setIntroSnapshot] = useState<IntroSnapshot>({
    vw: 1280,
    vh: 800,
    camX: -560,
    camY: -390,
    camScale: 0.92
  });
  const [introBookBloom, setIntroBookBloom] = useState(false);
  const introTimersRef = useRef<number[]>([]);
  const introDispersingRef = useRef(false);

  // 共享每日体验配额状态
  const [quota, setQuota] = useState<FigureChatQuota | undefined>();

  // 沉浸剧场状态（仅已点亮书目可进入）
  const [activeLitIdx, setActiveLitIdx] = useState<number | null>(null);
  const [cinemaTab, setCinemaTab] = useState<'chat' | 'digest'>('chat');
  const [bookChats, setBookChats] = useState<Record<string, ChatBubble[]>>({});
  const [bookInput, setBookInput] = useState('');
  const [bookSendingById, setBookSendingById] = useState<Record<string, boolean>>({});
  const [bookErrorById, setBookErrorById] = useState<Record<string, { message: string; isQuotaError: boolean }>>({});

  // 全局「问整座书架 AI」悬浮面板
  const [isGlobalOpen, setIsGlobalOpen] = useState(false);
  const [globalMessages, setGlobalMessages] = useState<ChatBubble[]>([]);
  const [globalInput, setGlobalInput] = useState('');
  const [globalSending, setGlobalSending] = useState(false);
  const [globalError, setGlobalError] = useState<{ message: string; isQuotaError: boolean } | null>(null);
  const globalInputRef = useRef<HTMLTextAreaElement | null>(null);

  const syncGlobalInputHeight = useCallback(() => {
    const el = globalInputRef.current;
    if (!el) return;
    el.style.height = 'auto';
    const maxHeight = 160;
    const nextHeight = Math.min(el.scrollHeight, maxHeight);
    el.style.height = `${nextHeight}px`;
    el.style.overflowY = el.scrollHeight > maxHeight ? 'auto' : 'hidden';
  }, []);

  useEffect(() => {
    if (!isGlobalOpen) return;
    syncGlobalInputHeight();
    const isFinePointer = typeof window !== 'undefined' && window.matchMedia('(pointer: fine)').matches;
    const timer = window.setTimeout(() => {
      syncGlobalInputHeight();
      if (isFinePointer) {
        globalInputRef.current?.focus();
      }
    }, 40);
    return () => window.clearTimeout(timer);
  }, [isGlobalOpen, syncGlobalInputHeight]);

  useEffect(() => {
    if (!isGlobalOpen) return;
    syncGlobalInputHeight();
  }, [globalInput, isGlobalOpen, syncGlobalInputHeight]);

  useEffect(() => {
    if (!isGlobalOpen) return;
    window.addEventListener('resize', syncGlobalInputHeight);
    return () => window.removeEventListener('resize', syncGlobalInputHeight);
  }, [isGlobalOpen, syncGlobalInputHeight]);

  const activeBook: MeditationBook | null =
    activeLitIdx !== null ? LIT_MEDITATION_BOOKS[activeLitIdx] ?? null : null;
  activeBookIdRef.current = activeBook?.id ?? null;

  const applyCameraToDom = useCallback(() => {
    cameraRafRef.current = 0;
    const worldEl = worldRef.current;
    const cam = cameraRef.current;
    if (worldEl) {
      worldEl.classList.toggle('is-animating', cam.animate);
      worldEl.style.transform = `translate3d(${cam.x.toFixed(1)}px, ${cam.y.toFixed(1)}px, 0) scale(${cam.scale.toFixed(3)})`;
    }
    if (zoomValRef.current) {
      zoomValRef.current.textContent = `${Math.round(cam.scale * 100)}%`;
    }
  }, []);

  const commitCamera = useCallback(
    (next: { x: number; y: number; scale: number; animate: boolean }, immediate = false) => {
      cameraRef.current = next;
      if (immediate) {
        if (cameraRafRef.current) {
          window.cancelAnimationFrame(cameraRafRef.current);
          cameraRafRef.current = 0;
        }
        applyCameraToDom();
        return;
      }
      if (!cameraRafRef.current) {
        cameraRafRef.current = window.requestAnimationFrame(applyCameraToDom);
      }
    },
    [applyCameraToDom]
  );

  const clampCamera = useCallback((x: number, y: number, scale: number) => {
    const { width: vw, height: vh } = stageRectRef.current;
    const safeW = vw || (typeof window !== 'undefined' ? window.innerWidth : 1280);
    const safeH = vh || (typeof window !== 'undefined' ? window.innerHeight : 800);
    const minX = safeW - MEDITATION_WORLD_WIDTH * scale - 160;
    const maxX = 160;
    const minY = safeH - MEDITATION_WORLD_HEIGHT * scale - 180;
    const maxY = 140;
    return {
      x: Math.min(maxX, Math.max(minX, x)),
      y: Math.min(maxY, Math.max(minY, y)),
      scale
    };
  }, []);

  const focusWorldPoint = useCallback(
    (wx: number, wy: number, targetScale: number, animate: boolean) => {
      const { width: vw, height: vh } = stageRectRef.current;
      const safeW = vw || (typeof window !== 'undefined' ? window.innerWidth : 1280);
      const safeH = vh || (typeof window !== 'undefined' ? window.innerHeight : 800);
      const s = Math.min(1.32, Math.max(0.52, targetScale));
      const next = clampCamera(safeW / 2 - wx * s, safeH / 2 - wy * s - 10, s);
      commitCamera({ ...next, animate }, true);
    },
    [clampCamera, commitCamera]
  );

  const resetCamera = useCallback(
    (animate: boolean) => {
      const isNarrow = typeof window !== 'undefined' && window.innerWidth < 768;
      focusWorldPoint(1232, 822, isNarrow ? 0.72 : 0.92, animate);
    },
    [focusWorldPoint]
  );

  const clearIntroTimers = useCallback(() => {
    introTimersRef.current.forEach((id) => window.clearTimeout(id));
    introTimersRef.current = [];
  }, []);

  const triggerIntroDisperse = useCallback(() => {
    if (introDispersingRef.current) return;
    introDispersingRef.current = true;
    clearIntroTimers();

    try {
      window.sessionStorage.setItem(INTRO_SESSION_STORAGE_KEY, '1');
    } catch {
      // 隐私模式下忽略 storage 写入失败
    }

    setIntroPhase('dispersing');

    // 方案 B（各归其书）：单次状态触发全桌 36 本书按各自 --land-delay 依次泛起落位微光（零多次 React 重渲染）
    const reduced = isSiteReducedMotion();
    if (MEDITATION_INTRO_MODE === 'return-to-books' && !reduced) {
      setIntroBookBloom(true);
      introTimersRef.current.push(
        window.setTimeout(() => {
          setIntroBookBloom(false);
        }, 2500)
      );
    }

    introTimersRef.current.push(
      window.setTimeout(() => {
        setIntroPhase('idle');
      }, reduced ? 80 : 1680)
    );
  }, [clearIntroTimers]);

  const startIntro = useCallback(() => {
    if (typeof window === 'undefined') return;
    clearIntroTimers();
    introDispersingRef.current = false;
    setIntroBookBloom(false);
    setActiveFilter('all');
    setSearchQuery('');
    setIsGlobalOpen(false);
    setActiveLitIdx(null);

    const rect = stageRef.current?.getBoundingClientRect();
    const vw = rect?.width || window.innerWidth || 1280;
    const vh = rect?.height || window.innerHeight || 800;
    if (rect) {
      stageRectRef.current = { left: rect.left, top: rect.top, width: rect.width, height: rect.height };
    }
    const isNarrow = window.innerWidth < 768;
    const targetScale = isNarrow ? 0.72 : 0.92;
    const centered = clampCamera(vw / 2 - 1232 * targetScale, vh / 2 - 822 * targetScale - 10, targetScale);
    commitCamera({ ...centered, animate: false }, true);
    setIntroSnapshot({
      vw,
      vh,
      camX: centered.x,
      camY: centered.y,
      camScale: centered.scale
    });
    setIntroRunId((n) => n + 1);
    setIntroPhase('showing');

    // 从容停留 2.8s（含入场 + ~2.1s 静赏），随后丝滑各归其书 / 径向拨云
    introTimersRef.current.push(window.setTimeout(triggerIntroDisperse, 2800));
  }, [clampCamera, clearIntroTimers, commitCamera, triggerIntroDisperse]);

  // 缓存画布尺寸，并在 resize 时只做边界裁剪，不重置用户已拖好的浏览位置
  useEffect(() => {
    const stageEl = stageRef.current;
    const syncStageRect = (recenter: boolean) => {
      const rect = stageEl?.getBoundingClientRect();
      if (rect && rect.width > 0 && rect.height > 0) {
        stageRectRef.current = { left: rect.left, top: rect.top, width: rect.width, height: rect.height };
      }
      if (recenter) {
        resetCamera(false);
      } else {
        const cur = cameraRef.current;
        commitCamera({ ...clampCamera(cur.x, cur.y, cur.scale), animate: false }, true);
      }
    };

    syncStageRect(true);
    const resizeObserver =
      typeof ResizeObserver !== 'undefined' && stageEl
        ? new ResizeObserver(() => syncStageRect(false))
        : null;
    if (stageEl) resizeObserver?.observe(stageEl);

    const handleResize = () => syncStageRect(false);
    window.addEventListener('resize', handleResize);
    return () => {
      resizeObserver?.disconnect();
      window.removeEventListener('resize', handleResize);
      if (cameraRafRef.current) {
        window.cancelAnimationFrame(cameraRafRef.current);
        cameraRafRef.current = 0;
      }
    };
  }, [clampCamera, commitCamera, resetCamera]);

  // 单次浏览器会话自动播放 1 次开场动效（兼容 React.StrictMode 双次挂载，受 src/motion.ts 总开关管控）
  useEffect(() => {
    if (typeof window === 'undefined' || isSiteReducedMotion()) return undefined;

    let alreadyPlayed = false;
    try {
      alreadyPlayed = window.sessionStorage.getItem(INTRO_SESSION_STORAGE_KEY) === '1';
    } catch {
      alreadyPlayed = false;
    }

    if (!alreadyPlayed) {
      startIntro();
    }

    return () => clearIntroTimers();
  }, [clearIntroTimers, startIntro]);

  // 开场动效期间按 Esc 立即拨雾
  useEffect(() => {
    if (introPhase === 'idle') return undefined;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        triggerIntroDisperse();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [introPhase, triggerIntroDisperse]);

  const refreshQuotaSnapshot = useCallback(
    async (externalSignal?: AbortSignal) => {
      if (!apiUrl) return;
      const controller = new AbortController();
      const onExternalAbort = () => controller.abort();
      externalSignal?.addEventListener('abort', onExternalAbort, { once: true });
      const timeoutId = window.setTimeout(() => controller.abort(), 8000);
      try {
        const payload = await requestFigureChatHealth(`${apiUrl}?figureId=bookshelf`, controller.signal, allowStaticFallback);
        if (!controller.signal.aborted && payload?.quota) {
          setQuota(payload.quota);
        }
      } catch {
        // 忽略网络波动，后续对话请求会自动刷新配额
      } finally {
        window.clearTimeout(timeoutId);
        externalSignal?.removeEventListener('abort', onExternalAbort);
      }
    },
    [allowStaticFallback, apiUrl]
  );

  // 预热游客会话与额度快照（已登录态优先复用 /api/auth/me 额度，避免首屏重复 KV 读取）
  useEffect(() => {
    if (!auth.loaded) return undefined;
    if (auth.authenticated && auth.quota) {
      setQuota(auth.quota);
      return undefined;
    }
    const controller = new AbortController();
    void refreshQuotaSnapshot(controller.signal);
    return () => controller.abort();
  }, [auth.authenticated, auth.loaded, auth.quota, refreshQuotaSnapshot]);

  // 滚轮围绕鼠标位置平滑缩放（兼容 PC 触控板、无极滚轮与双指横滑）
  useEffect(() => {
    const stageEl = stageRef.current;
    if (!stageEl) return undefined;

    const handleWheel = (event: WheelEvent) => {
      event.preventDefault();
      if (event.deltaY === 0) return;

      const rect = stageRectRef.current;
      const mx = event.clientX - rect.left;
      const my = event.clientY - rect.top;
      const rawDy = event.deltaMode === 1 ? event.deltaY * 16 : event.deltaMode === 2 ? event.deltaY * 240 : event.deltaY;
      const clampedDy = Math.max(-80, Math.min(80, rawDy));
      const factor = Math.exp(-clampedDy * 0.0022);

      const prev = cameraRef.current;
      const nextScale = Math.min(1.32, Math.max(0.52, prev.scale * factor));
      const worldX = (mx - prev.x) / prev.scale;
      const worldY = (my - prev.y) / prev.scale;
      const clamped = clampCamera(mx - worldX * nextScale, my - worldY * nextScale, nextScale);
      commitCamera({ ...clamped, animate: false });
    };

    stageEl.addEventListener('wheel', handleWheel, { passive: false });
    return () => stageEl.removeEventListener('wheel', handleWheel);
  }, [clampCamera, commitCamera]);

  // 全局指针移动 / 抬起（单指自由拖拽平移 + 双指捏合缩放；严格按 pointerId 隔离防双指抖动）
  useEffect(() => {
    const handlePointerMove = (event: PointerEvent) => {
      const pointers = activePointersRef.current;
      if (!pointers.has(event.pointerId)) return;
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });

      const pinch = pinchStateRef.current;
      if (pinch.active && pointers.size >= 2) {
        const [p1, p2] = Array.from(pointers.values());
        const dist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
        if (pinch.startDist > 0 && dist > 0) {
          const rect = stageRectRef.current;
          const mx = (p1.x + p2.x) * 0.5 - rect.left;
          const my = (p1.y + p2.y) * 0.5 - rect.top;
          const nextScale = Math.min(1.32, Math.max(0.52, pinch.startScale * (dist / pinch.startDist)));
          const clamped = clampCamera(mx - pinch.worldX * nextScale, my - pinch.worldY * nextScale, nextScale);
          commitCamera({ ...clamped, animate: false });
        }
        return;
      }

      const state = pointerStateRef.current;
      if (!state.down || event.pointerId !== state.pointerId) return;
      const dx = event.clientX - state.startX;
      const dy = event.clientY - state.startY;
      if (!state.dragged && Math.hypot(dx, dy) > 8) {
        state.dragged = true;
        setIsDragging(true);
        if (state.pointerId >= 0) {
          try {
            stageRef.current?.setPointerCapture(state.pointerId);
          } catch {
            // 忽略不支持 pointer capture 的环境
          }
        }
      }
      if (!state.dragged) return;
      const prev = cameraRef.current;
      commitCamera({ ...clampCamera(state.originX + dx, state.originY + dy, prev.scale), animate: false });
    };

    const handlePointerUp = (event: PointerEvent) => {
      // 书封等内层元素把捕获交给画布时，也会冒泡出 lostpointercapture。
      if (event.type === 'lostpointercapture' && event.target !== stageRef.current) return;

      const pointers = activePointersRef.current;
      if (!pointers.has(event.pointerId) && pointerStateRef.current.pointerId !== event.pointerId) return;
      pointers.delete(event.pointerId);

      try {
        if (stageRef.current?.hasPointerCapture(event.pointerId)) {
          stageRef.current.releasePointerCapture(event.pointerId);
        }
      } catch {
        // 忽略释放异常
      }

      if (pointers.size >= 2) {
        const [p1, p2] = Array.from(pointers.values());
        const rect = stageRectRef.current;
        const mx = (p1.x + p2.x) * 0.5 - rect.left;
        const my = (p1.y + p2.y) * 0.5 - rect.top;
        const cur = cameraRef.current;
        pinchStateRef.current = {
          active: true,
          startDist: Math.max(1, Math.hypot(p2.x - p1.x, p2.y - p1.y)),
          startScale: cur.scale,
          worldX: (mx - cur.x) / cur.scale,
          worldY: (my - cur.y) / cur.scale
        };
        return;
      }

      if (pointers.size === 1) {
        // 双指松开其中一指后平稳接续单指拖拽，不跳变
        pinchStateRef.current.active = false;
        const [[remainingId, pt]] = Array.from(pointers.entries());
        const cur = cameraRef.current;
        pointerStateRef.current = {
          down: true,
          dragged: true,
          pointerId: remainingId,
          startX: pt.x,
          startY: pt.y,
          originX: cur.x,
          originY: cur.y
        };
        return;
      }

      pinchStateRef.current.active = false;
      const state = pointerStateRef.current;
      state.down = false;
      state.pointerId = -1;
      setIsDragging(false);
      if (dragResetTimerRef.current !== null) {
        window.clearTimeout(dragResetTimerRef.current);
      }
      dragResetTimerRef.current = window.setTimeout(() => {
        dragResetTimerRef.current = null;
        pointerStateRef.current.dragged = false;
      }, 80);
    };

    const resetAllPointers = () => {
      activePointersRef.current.clear();
      pinchStateRef.current.active = false;
      pointerStateRef.current.down = false;
      pointerStateRef.current.dragged = false;
      pointerStateRef.current.pointerId = -1;
      setIsDragging(false);
      if (dragResetTimerRef.current !== null) {
        window.clearTimeout(dragResetTimerRef.current);
        dragResetTimerRef.current = null;
      }
    };

    const handleVisibilityReset = () => {
      if (document.visibilityState === 'hidden') resetAllPointers();
    };

    const stageEl = stageRef.current;
    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
    window.addEventListener('blur', resetAllPointers);
    document.addEventListener('visibilitychange', handleVisibilityReset);
    stageEl?.addEventListener('lostpointercapture', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
      window.removeEventListener('blur', resetAllPointers);
      document.removeEventListener('visibilitychange', handleVisibilityReset);
      stageEl?.removeEventListener('lostpointercapture', handlePointerUp);
      if (dragResetTimerRef.current !== null) {
        window.clearTimeout(dragResetTimerRef.current);
        dragResetTimerRef.current = null;
      }
    };
  }, [clampCamera, commitCamera]);

  // 全局「问整座书架」悬浮窗支持 Esc 关闭
  useEffect(() => {
    if (!isGlobalOpen || isLoginModalOpen || activeLitIdx !== null) return undefined;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setIsGlobalOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeLitIdx, isGlobalOpen, isLoginModalOpen]);

  const resetBookComposer = useCallback(() => {
    setBookInput('');
    if (bookInputRef.current) {
      bookInputRef.current.style.height = 'auto';
    }
  }, []);

  const stepBookCinema = useCallback(
    (delta: number) => {
      resetBookComposer();
      setCinemaTab('chat');
      setActiveLitIdx((prev) =>
        prev === null ? null : (prev + delta + LIT_MEDITATION_BOOKS.length) % LIT_MEDITATION_BOOKS.length
      );
    },
    [resetBookComposer]
  );

  // 键盘 Esc / 左右切书（登录弹窗打开或焦点在输入框内时不拦截）
  useEffect(() => {
    if (activeLitIdx === null || isLoginModalOpen) return undefined;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setActiveLitIdx(null);
        return;
      }
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        (target.matches('input, textarea, select, [contenteditable="true"]') || target.isContentEditable)
      ) {
        return;
      }
      if (LIT_MEDITATION_BOOKS.length > 1 && event.key === 'ArrowLeft') {
        event.preventDefault();
        stepBookCinema(-1);
      } else if (LIT_MEDITATION_BOOKS.length > 1 && event.key === 'ArrowRight') {
        event.preventDefault();
        stepBookCinema(1);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeLitIdx, isLoginModalOpen, stepBookCinema]);

  const activeBookMessages = activeBook ? bookChats[activeBook.id] ?? [] : [];
  const activeBookSending = activeBook ? Boolean(bookSendingById[activeBook.id]) : false;
  const bookReply = activeBookMessages[activeBookMessages.length - 1];
  const globalReply = globalMessages[globalMessages.length - 1];
  const activeBookError = activeBook ? bookErrorById[activeBook.id] ?? null : null;
  const isCinemaOpen = activeLitIdx !== null;

  // 单书剧场打开时锁定底层滚动并同步 iOS/微信软键盘 visualViewport 高度
  useEffect(() => {
    if (!isCinemaOpen) return undefined;
    const releaseScrollLock = acquireBodyScrollLock({ compensateScrollbar: false });

    const vv = typeof window !== 'undefined' ? window.visualViewport : null;
    let prevHeight = vv?.height ?? (typeof window !== 'undefined' ? window.innerHeight : 0);
    const syncCinemaViewport = () => {
      const el = cinemaRef.current;
      if (!el || !vv) return;
      const isPinchZoomed = (vv.scale ?? 1) > 1.02;
      const keyboardLikelyOpen = !isPinchZoomed && (window.innerHeight - vv.height > 100 || vv.offsetTop > 0);
      if (keyboardLikelyOpen) {
        el.style.height = `${Math.round(vv.height)}px`;
        el.style.top = `${Math.round(vv.offsetTop)}px`;
        el.style.bottom = 'auto';
        // 仅在软键盘刚弹起（视口骤降）时滚到底部，避免用户上翻阅读 AI 回复时被强拉回底
        const stream = cinemaStreamRef.current;
        if (vv.height < prevHeight - 60 && stream && document.activeElement === bookInputRef.current) {
          stream.scrollTop = stream.scrollHeight;
        }
      } else {
        el.style.height = '';
        el.style.top = '';
        el.style.bottom = '';
      }
      prevHeight = vv.height;
    };
    if (vv) {
      syncCinemaViewport();
      vv.addEventListener('resize', syncCinemaViewport);
      vv.addEventListener('scroll', syncCinemaViewport);
    }

    return () => {
      releaseScrollLock();
      if (vv) {
        vv.removeEventListener('resize', syncCinemaViewport);
        vv.removeEventListener('scroll', syncCinemaViewport);
      }
      const el = cinemaRef.current;
      if (el) {
        el.style.height = '';
        el.style.top = '';
        el.style.bottom = '';
      }
    };
  }, [isCinemaOpen]);

  useEffect(() => {
    const stream = cinemaStreamRef.current;
    const isNewPanel = stream !== previousCinemaStreamRef.current;
    previousCinemaStreamRef.current = stream;

    // 手机切换面板时复位内外滚动，当前对话有新消息时继续跟随最新回复。
    const startsAtTop = isNewPanel && window.matchMedia('(max-width: 767px), (pointer: coarse)').matches;
    if (startsAtTop && cinemaRef.current) {
      cinemaRef.current.scrollTop = 0;
    }
    if (stream && (isNewPanel || followBookRef.current)) {
      stream.scrollTop = startsAtTop ? 0 : stream.scrollHeight;
      followBookRef.current = isNearChatBottom(stream);
    }
  }, [activeBook?.id, cinemaTab, bookReply, activeBookSending]);

  useEffect(() => {
    if (globalStreamRef.current && followGlobalRef.current) {
      globalStreamRef.current.scrollTop = globalStreamRef.current.scrollHeight;
    }
  }, [isGlobalOpen, globalReply, globalSending]);

  const matchedBookIds = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const set = new Set<string>();
    for (const book of MEDITATION_BOOKS) {
      const catOk = activeFilter === 'all' || (activeFilter === 'lit' ? book.isLit : book.category === activeFilter);
      const textOk =
        !q ||
        book.title.toLowerCase().includes(q) ||
        book.englishTitle.toLowerCase().includes(q) ||
        book.author.toLowerCase().includes(q);
      if (catOk && textOk) set.add(book.id);
    }
    return set;
  }, [activeFilter, searchQuery]);

  const handleSelectFilter = (nextFilter: MeditationFilterKey) => {
    setActiveFilter(nextFilter);
    const target = MEDITATION_ZONE_CENTERS[nextFilter];
    const isNarrow = typeof window !== 'undefined' && window.innerWidth < 768;
    focusWorldPoint(target.x, target.y, isNarrow ? Math.min(target.scale, 0.78) : target.scale, true);
  };

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    const q = value.trim().toLowerCase();
    if (!q) return;
    const matchesText = (book: MeditationBook) =>
      book.title.toLowerCase().includes(q) ||
      book.englishTitle.toLowerCase().includes(q) ||
      book.author.toLowerCase().includes(q);
    const matchesFilter = (book: MeditationBook) =>
      activeFilter === 'all' || (activeFilter === 'lit' ? book.isLit : book.category === activeFilter);

    let hit = MEDITATION_BOOKS.find((book) => matchesFilter(book) && matchesText(book));
    if (!hit && activeFilter !== 'all') {
      hit = MEDITATION_BOOKS.find(matchesText);
      if (hit) setActiveFilter('all');
    }
    if (hit) {
      focusWorldPoint(hit.x + 95, hit.y + 132, 1.04, true);
      setPulsedBookId(hit.id);
      if (pulseTimerRef.current !== null) {
        window.clearTimeout(pulseTimerRef.current);
      }
      pulseTimerRef.current = window.setTimeout(() => {
        pulseTimerRef.current = null;
        setPulsedBookId((current) => (current === hit.id ? null : current));
      }, 950);
    }
  };

  useEffect(() => {
    const controllers = activeControllersRef.current;
    return () => {
      if (pulseTimerRef.current !== null) {
        window.clearTimeout(pulseTimerRef.current);
      }
      controllers.forEach((ctrl) => ctrl.abort());
      controllers.clear();
    };
  }, []);

  const handleZoomBy = (delta: number) => {
    const { width: vw, height: vh } = stageRectRef.current;
    const safeW = vw || window.innerWidth;
    const safeH = vh || window.innerHeight;
    const cur = cameraRef.current;
    const cx = (safeW / 2 - cur.x) / cur.scale;
    const cy = (safeH / 2 - cur.y) / cur.scale;
    focusWorldPoint(cx, cy, cur.scale + delta, true);
  };

  const openBookCinema = (litIndex: number) => {
    setIsGlobalOpen(false);
    setActiveLitIdx(litIndex);
    setCinemaTab('chat');
    resetBookComposer();
  };

  const sendBookshelfRequest = useCallback(
    async (
      bookId: string,
      history: ChatBubble[],
      onProgress: (text: string) => void,
      fallbackText?: string
    ): Promise<{ reply: string; error?: string; isQuotaError?: boolean }> => {
      const payloadMessages: IncomingMessage[] = history.slice(-FIGURE_CHAT_HISTORY_LIMIT).map((item) => ({
        role: item.role,
        content: item.content
      }));
      const latestQuestion = history[history.length - 1]?.content || '';

      if (!apiUrl) {
        return { reply: fallbackText || buildLocalPreviewFallback(latestQuestion, bookId) };
      }

      const controller = new AbortController();
      activeControllersRef.current.add(controller);

      try {
        const { response, payload } = await requestFigureChat(
          apiUrl,
          { figureId: 'bookshelf', bookId, messages: payloadMessages },
          controller.signal,
          text => onProgress(normalizeAssistantReply(text))
        );

        if (payload?.quota) {
          setQuota(payload.quota);
          auth.syncQuota(payload.quota);
        }

        if (allowStaticFallback && isStaticChatResponse(response)) {
          return { reply: fallbackText || buildLocalPreviewFallback(latestQuestion, bookId) };
        }

        if (response.status === 429 || payload?.error === 'quota_exhausted') {
          return {
            reply: '',
            error: payload?.reason || '今日体验次数已用完，北京时间 0 点恢复。',
            isQuotaError: true
          };
        }

        if (!response.ok || payload?.error || !payload?.reply) {
          return {
            reply: '',
            error: payload?.reason || '书架对话服务暂时繁忙，请稍后再试。',
            isQuotaError: false
          };
        }

        return { reply: normalizeAssistantReply(payload.reply) };
      } catch {
        return {
          reply: '',
          error: '回复中断，请重新发送。',
          isQuotaError: false
        };
      } finally {
        activeControllersRef.current.delete(controller);
      }
    },
    [allowStaticFallback, apiUrl, auth.syncQuota]
  );

  const handleBookQuestion = async (question: string, presetRoutes?: readonly string[], presetFallback?: string) => {
    if (!activeBook) return;
    const targetId = activeBook.id;
    if (bookSendingRef.current[targetId]) return;
    const trimmed = question.trim();
    if (!trimmed) return;

    bookSendingRef.current[targetId] = true;
    const userMsg: ChatBubble = { id: createBubbleId(), role: 'user', content: trimmed };
    const previous = bookChats[targetId] ?? [];
    const nextHistory = [...previous, userMsg];
    const assistantId = createBubbleId();
    const showReply = (text: string) => {
      setBookChats(prev => ({
        ...prev,
        [targetId]: [...nextHistory, { id: assistantId, role: 'assistant', content: text, routes: presetRoutes }]
      }));
    };

    followBookRef.current = true;
    setBookChats((prev) => ({ ...prev, [targetId]: nextHistory }));
    setBookInput('');
    setBookErrorById((prev) => {
      if (!prev[targetId]) return prev;
      const next = { ...prev };
      delete next[targetId];
      return next;
    });
    setBookSendingById((prev) => ({ ...prev, [targetId]: true }));

    try {
      const { reply, error, isQuotaError } = await sendBookshelfRequest(targetId, nextHistory, showReply, presetFallback);

      if (error) {
        setBookChats((prev) => ({
          ...prev,
          [targetId]: previous
        }));
        if (activeBookIdRef.current === targetId) {
          setBookInput((prev) => (prev.trim() ? prev : trimmed));
        }
        setBookErrorById((prev) => ({ ...prev, [targetId]: { message: error, isQuotaError: Boolean(isQuotaError) } }));
        return;
      }

      showReply(reply);
    } finally {
      bookSendingRef.current[targetId] = false;
      setBookSendingById((prev) => ({ ...prev, [targetId]: false }));
    }
  };

  const syncBookInputHeight = useCallback(() => {
    const el = bookInputRef.current;
    if (!el) return;
    el.style.height = 'auto';
    const maxHeight = 156;
    const nextHeight = Math.min(el.scrollHeight, maxHeight);
    el.style.height = `${nextHeight}px`;
    el.style.overflowY = el.scrollHeight > maxHeight ? 'auto' : 'hidden';
  }, []);

  useEffect(() => {
    if (activeLitIdx === null || cinemaTab !== 'chat') return;
    syncBookInputHeight();
  }, [bookInput, activeLitIdx, cinemaTab, syncBookInputHeight]);

  useEffect(() => {
    if (activeLitIdx === null || cinemaTab !== 'chat') return;
    window.addEventListener('resize', syncBookInputHeight);
    return () => window.removeEventListener('resize', syncBookInputHeight);
  }, [activeLitIdx, cinemaTab, syncBookInputHeight]);

  const submitBookInput = () => {
    const trimmed = bookInput.trim();
    if (!trimmed || activeBookSending) return;
    const matchedStarter = activeBook?.starterPrompts?.find((item) => item.question === trimmed);
    void handleBookQuestion(trimmed, matchedStarter?.routes, matchedStarter?.fallbackReply);
    window.requestAnimationFrame(() => {
      if (bookInputRef.current) {
        bookInputRef.current.style.height = 'auto';
      }
    });
  };

  const handleBookFormSubmit = (event: FormEvent) => {
    event.preventDefault();
    submitBookInput();
  };

  const handleBookInputKeyDown = (event: ReactKeyboardEvent<HTMLTextAreaElement>) => {
    if (event.nativeEvent.isComposing || event.keyCode === 229 || event.key === 'Process') {
      return;
    }
    const isDesktopPointer =
      typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (isDesktopPointer && event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      submitBookInput();
    }
  };

  const handlePrefillBookQuestion = (question: string) => {
    setBookInput(question);
    if (activeBook) {
      const targetId = activeBook.id;
      setBookErrorById((prev) => {
        if (!prev[targetId]) return prev;
        const next = { ...prev };
        delete next[targetId];
        return next;
      });
    }
    // 同步调用 focus() 以满足 iOS Safari 用户手势直接弹起软键盘的要求
    bookInputRef.current?.focus();
    window.requestAnimationFrame(() => {
      const inputEl = bookInputRef.current;
      if (!inputEl) return;
      inputEl.setSelectionRange(question.length, question.length);
      syncBookInputHeight();
    });
  };

  const handleGlobalQuestion = async (question: string) => {
    if (globalSendingRef.current) return;
    const trimmed = question.trim();
    if (!trimmed) return;

    globalSendingRef.current = true;
    const userMsg: ChatBubble = { id: createBubbleId(), role: 'user', content: trimmed };
    const nextHistory = [...globalMessages, userMsg];
    const assistantId = createBubbleId();
    const showReply = (text: string) => {
      setGlobalMessages([...nextHistory, { id: assistantId, role: 'assistant', content: text }]);
    };

    followGlobalRef.current = true;
    setGlobalMessages(nextHistory);
    setGlobalInput('');
    setGlobalError(null);
    setGlobalSending(true);

    try {
      const { reply, error, isQuotaError } = await sendBookshelfRequest('all', nextHistory, showReply);

      if (error) {
        setGlobalMessages(globalMessages);
        setGlobalInput((prev) => (prev.trim() ? prev : trimmed));
        setGlobalError({ message: error, isQuotaError: Boolean(isQuotaError) });
        return;
      }

      showReply(reply);
    } finally {
      globalSendingRef.current = false;
      setGlobalSending(false);
    }
  };

  const handleGlobalFormSubmit = (event: FormEvent) => {
    event.preventDefault();
    void handleGlobalQuestion(globalInput);
  };

  const handleGlobalInputKeyDown = (event: ReactKeyboardEvent<HTMLTextAreaElement>) => {
    if (event.nativeEvent.isComposing || event.keyCode === 229 || event.key === 'Process') {
      return;
    }
    const isDesktopPointer =
      typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (isDesktopPointer && event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      void handleGlobalQuestion(globalInput);
    }
  };

  const quotaHintText = useMemo(() => {
    if (!quota || quota.remaining === null) return '';
    if (quota.remaining <= 0) return '今日体验次数已用完，北京时间 0 点恢复';
    return `今日剩余体验 ${quota.remaining} / ${quota.limit} 次`;
  }, [quota]);

  const compactQuotaHintText = useMemo(() => {
    if (!quota || quota.remaining === null) return '';
    if (quota.remaining <= 0) return '今日次数已用完';
    return `剩余 ${quota.remaining}/${quota.limit}`;
  }, [quota]);

  return (
    <div className="meditations-shell">
      <SiteHeader activeKey="about" />

      <h1 className="sr-only">集思录 · 刘同学的个人思考书桌</h1>

      {/* 左上角极轻悬浮状态徽章 */}
      <div className="meditations-corner-badge">
        <span className="meditations-corner-badge__dot" aria-hidden="true" />
        <span className="meditations-corner-badge__meta">
          已点亮 <strong>{LIT_MEDITATION_BOOKS.length}</strong> 本
        </span>
        <span className="meditations-corner-badge__sep meditations-corner-badge__sync" aria-hidden="true" />
        <a href={sitePaths.figuresLiuDongsheng} className="meditations-corner-badge__link meditations-corner-badge__sync">
          所思所想，已融入数字分身
        </a>
      </div>

      {/* 无边纯白点阵画布（拖拽平移 + 滚轮缩放） */}
      <main
        ref={stageRef}
        className={`meditations-stage${isDragging ? ' is-dragging' : ''}`}
        aria-label="集思录无边书桌"
        onPointerDown={(event) => {
          if (event.button !== 0 && event.pointerType === 'mouse') return;
          if (dragResetTimerRef.current !== null) {
            window.clearTimeout(dragResetTimerRef.current);
            dragResetTimerRef.current = null;
          }
          const pointers = activePointersRef.current;
          pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
          const cur = cameraRef.current;
          if (cur.animate) {
            commitCamera({ ...cur, animate: false }, true);
          }

          if (pointers.size >= 2) {
            const [p1, p2] = Array.from(pointers.values());
            const rect = stageRectRef.current;
            const mx = (p1.x + p2.x) * 0.5 - rect.left;
            const my = (p1.y + p2.y) * 0.5 - rect.top;
            pinchStateRef.current = {
              active: true,
              startDist: Math.max(1, Math.hypot(p2.x - p1.x, p2.y - p1.y)),
              startScale: cur.scale,
              worldX: (mx - cur.x) / cur.scale,
              worldY: (my - cur.y) / cur.scale
            };
            pointerStateRef.current.down = false;
            pointerStateRef.current.dragged = true;
            setIsDragging(true);
            return;
          }

          pointerStateRef.current = {
            down: true,
            dragged: false,
            pointerId: event.pointerId,
            startX: event.clientX,
            startY: event.clientY,
            originX: cur.x,
            originY: cur.y
          };
        }}
      >
        <div
          ref={worldRef}
          className="meditations-world"
          style={{
            transform: `translate3d(${initialCamera.x.toFixed(1)}px, ${initialCamera.y.toFixed(1)}px, 0) scale(${initialCamera.scale.toFixed(3)})`
          }}
        >
          {MEDITATION_BOOKS.map((book, bookIdx) => {
            const isDimmed = !matchedBookIds.has(book.id);
            const isPulsed = pulsedBookId === book.id;
            const landDelayMs = book.isLit ? 1120 : 940 + (bookIdx % 6) * 45;
            const style = {
              left: `${book.x}px`,
              top: `${book.y}px`,
              '--tilt': book.tilt,
              '--land-delay': `${landDelayMs}ms`
            } as React.CSSProperties;

            if (book.isLit) {
              const litIndex = LIT_BOOK_INDEX_MAP.get(book.id) ?? 0;
              return (
                <button
                  key={book.id}
                  type="button"
                  className={`med-book is-lit${isDimmed ? ' is-dimmed' : ''}${isPulsed ? ' is-pulse' : ''}${introBookBloom ? ' is-intro-landed' : ''}`}
                  style={style}
                  aria-label={`打开已点亮书目《${book.title}》向其提问`}
                  onClick={() => {
                    if (pointerStateRef.current.dragged) return;
                    openBookCinema(litIndex);
                  }}
                >
                  <div className="med-book__shell">
                    <img
                      className="med-book__cover-img"
                      src={book.coverSrc}
                      alt={`《${book.title}》真实封面`}
                      width={196}
                      height={272}
                      loading={litIndex < 4 ? 'eager' : 'lazy'}
                      decoding="async"
                      draggable={false}
                    />
                  </div>
                  <span className="med-book__hover-cta">点击向这本书提问 ›</span>
                </button>
              );
            }

            return (
              <article
                key={book.id}
                className={`med-book is-vellum${isDimmed ? ' is-dimmed' : ''}${isPulsed ? ' is-pulse' : ''}${introBookBloom ? ' is-intro-landed' : ''}`}
                data-tone={book.tone}
                aria-disabled="true"
                style={style}
              >
                <div className="med-book__shell">
                  <div className="med-vellum__top">
                    <span>NO.{book.no}</span>
                    <span className="med-vellum__seal" aria-hidden="true" />
                  </div>
                  <div className="med-vellum__body">
                    <h2 className="med-vellum__title">{book.title}</h2>
                    <p className="med-vellum__en">{book.englishTitle}</p>
                  </div>
                  <div className="med-vellum__band">
                    <span>{MEDITATION_CATEGORY_LABELS[book.category]}</span>
                  </div>
                </div>
                <span className="med-vellum__whisper" aria-hidden="true">
                  待蒸馏 · 暂未开放
                </span>
              </article>
            );
          })}
        </div>
      </main>

      {/* 右下角缩放控制器 */}
      <div className={`meditations-hud${isGlobalOpen ? ' is-global-open' : ''}`} aria-label="画布缩放控制">
        <button type="button" className="meditations-hud__btn" onClick={() => handleZoomBy(-0.14)} aria-label="缩小鸟瞰">
          −
        </button>
        <span ref={zoomValRef} className="meditations-hud__val" suppressHydrationWarning>
          {Math.round(initialCamera.scale * 100)}%
        </span>
        <button type="button" className="meditations-hud__btn" onClick={() => handleZoomBy(0.14)} aria-label="放大细看">
          +
        </button>
        <button type="button" className="meditations-hud__reset" onClick={() => resetCamera(true)}>
          归中
        </button>
        <span className="meditations-hud__sep" aria-hidden="true" />
        <button
          type="button"
          className="meditations-hud__replay"
          onClick={startIntro}
          aria-label="重播开场语录动效"
          title="重播开场语录动效"
        >
          <svg
            width="13"
            height="13"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.65"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M2.8 8a5.2 5.2 0 1 0 1.4-3.55" />
            <path d="M2.8 2.8v2.6h2.6" />
          </svg>
          <span>重播</span>
        </button>
      </div>

      {/* 开场语录拨雾层（通过 MEDITATION_INTRO_MODE 支持 return-to-books 与 radial-mist 双模式一键切换） */}
      {introPhase !== 'idle' ? (
        <div
          key={introRunId}
          className={`med-intro med-intro--${MEDITATION_INTRO_MODE}${introPhase === 'dispersing' ? ' is-dispersing' : ''}`}
          role="presentation"
          onClick={triggerIntroDisperse}
        >
          <div className="med-intro__mist" aria-hidden="true" />
          <div className="med-intro__quotes" aria-hidden="true">
            {MEDITATION_INTRO_QUOTES.map((quote, idx) => {
              const targetBook = MEDITATION_BOOK_MAP.get(quote.bookId) ?? LIT_MEDITATION_BOOKS[0];
              const isMobileIntro = introSnapshot.vw < 768;
              const qx = isMobileIntro && quote.mobileX !== undefined ? quote.mobileX : quote.x;
              const qy = isMobileIntro && quote.mobileY !== undefined ? quote.mobileY : quote.y;
              const qrot = isMobileIntro ? Number((quote.rot * 0.85).toFixed(2)) : quote.rot;
              const qmw = quote.mobileWidth ?? 80;
              const qmAlign = quote.mobileAlign ?? 'center';
              const headerOffset = 56;
              const qh = Math.max(320, introSnapshot.vh - headerOffset);
              const quoteScreenX = (qx / 100) * introSnapshot.vw;
              const quoteScreenY = headerOffset + (qy / 100) * qh;

              // 方案 B（各归其书）精准位移至对应书本中心
              const halfW = targetBook.isLit ? 98 : 90;
              const halfH = targetBook.isLit ? 141 : 130;
              const targetScreenX = introSnapshot.camX + (targetBook.x + halfW) * introSnapshot.camScale;
              const targetScreenY = introSnapshot.camY + (targetBook.y + halfH) * introSnapshot.camScale;
              const bookDx = Math.round(targetScreenX - quoteScreenX);
              const bookDy = Math.round(targetScreenY - quoteScreenY);
              const returnDelay = targetBook.isLit ? 180 : Math.round((idx % 6) * 42);

              // 方案 A（径向拨云）径向向外散开位移（完整保留备用）
              const dxPct = qx - 50;
              const dyPct = qy - 49;
              const dist = Math.hypot(dxPct, dyPct) || 0.1;
              const ux = dxPct / dist;
              const uy = dyPct / dist;
              const pushPx = quote.tier.startsWith('hero') ? 155 : quote.tier.startsWith('subhero') ? 195 : 210;
              const outX = Math.round(dist < 5 ? 0 : ux * pushPx);
              const outY = Math.round(dist < 5 ? -56 : uy * pushPx * 0.85);
              const exitDelay = Math.round(Math.min(360, dist * 5.4));

              const tierClass =
                quote.tier === 'hero-blue'
                  ? 'med-iq--hero-blue'
                  : quote.tier === 'subhero-blue'
                    ? 'med-iq--subhero med-iq--subhero-blue'
                    : quote.tier === 'subhero'
                      ? 'med-iq--subhero'
                      : quote.tier === 'mid-blue'
                        ? 'med-iq--mid med-iq--mid-blue'
                        : quote.tier === 'mid'
                          ? 'med-iq--mid'
                          : 'med-iq--fine';

              const quoteStyle = {
                '--x': `${qx}%`,
                '--y': `${qy}%`,
                '--mw': `${qmw}vw`,
                '--m-align': qmAlign,
                '--rot': `${qrot}deg`,
                '--base-op': `${quote.op}`,
                '--enter-delay': `${Math.min(420, idx * 14)}ms`,
                '--out-x': `${outX}px`,
                '--out-y': `${outY}px`,
                '--out-rot': `${(dxPct >= 0 ? 1 : -1) * 4}deg`,
                '--exit-delay': `${exitDelay}ms`,
                '--book-dx': `${bookDx}px`,
                '--book-dy': `${bookDy}px`,
                '--book-tilt': targetBook.tilt,
                '--return-delay': `${returnDelay}ms`
              } as React.CSSProperties;

              return (
                <div
                  key={`${quote.bookId}-${idx}`}
                  className={`med-iq ${tierClass}${quote.mobileHide ? ' is-mobile-hide' : ''}`}
                  style={quoteStyle}
                >
                  {quote.text}
                  <span className="med-iq__src">——《{quote.src}》</span>
                </div>
              );
            })}
          </div>
          <div className="med-intro__hint">点击任意位置立即进入书桌</div>
        </div>
      ) : null}

      {/* 底部悬浮毛玻璃 Dock + 弹出式「问整座书架 AI」 */}
      <div className="meditations-dock-wrap">
        {isGlobalOpen ? (
          <div
            className={`meditations-global-popover${globalMessages.length > 0 ? ' is-expanded' : ''}`}
            role="dialog"
            aria-label="问整座书架 AI"
          >
            {globalMessages.length > 0 ? (
              <div
                ref={globalStreamRef} className="med-gap__stream" aria-live="polite" aria-busy={globalSending}
                onScroll={event => { followGlobalRef.current = isNearChatBottom(event.currentTarget); }}
              >
                {globalMessages.map((msg) => (
                  <div key={msg.id} className={`med-gap__msg med-gap__msg--${msg.role}`}>
                    {msg.content}
                  </div>
                ))}
                {globalSending && globalReply?.role !== 'assistant' ? <div className="med-gap__msg med-gap__msg--assistant">正在调用书架方法论拆解…</div> : null}
              </div>
            ) : null}

            {globalError ? (
              <div className="med-gap__error">
                <span>{globalError.message}</span>
                {globalError.isQuotaError && auth.loginReady && !auth.authenticated ? (
                  <button
                    type="button"
                    className="med-auth-inline-btn"
                    onClick={() => setIsLoginModalOpen(true)}
                  >
                    邮箱登录升级至 {auth.dailyLimit} 次 ›
                  </button>
                ) : null}
              </div>
            ) : null}

            <form className="med-gap__form" onSubmit={handleGlobalFormSubmit}>
              <textarea
                ref={globalInputRef}
                className="med-gap__input"
                rows={1}
                value={globalInput}
                onChange={(event) => setGlobalInput(event.target.value)}
                onKeyDown={handleGlobalInputKeyDown}
                placeholder="直接向整座书架提问…"
                aria-label="向整座书架提问"
                enterKeyHint="send"
                maxLength={1200}
              />
              <button
                type="submit"
                className="med-gap__submit"
                disabled={globalSending || !globalInput.trim()}
              >
                {globalSending ? (globalReply?.role === 'assistant' ? '回复中' : '思考中') : '提问'}
              </button>
              <button
                type="button"
                className="med-gap__close"
                onClick={() => setIsGlobalOpen(false)}
                aria-label="收起书架对话"
              >
                ×
              </button>
            </form>
          </div>
        ) : null}

        <div className="meditations-dock" role="toolbar" aria-label="书桌筛选与提问栏">
          <div className="meditations-dock__cats">
            {MEDITATION_FILTER_ITEMS.map((item) => (
              <button
                key={item.key}
                type="button"
                className={`meditations-dock__cat${activeFilter === item.key ? ' is-active' : ''}`}
                onClick={() => handleSelectFilter(item.key)}
              >
                {item.label}
              </button>
            ))}
          </div>
          <span className="meditations-dock__divider" aria-hidden="true" />
          <label className="meditations-dock__search">
            <span aria-hidden="true" style={{ fontSize: '12px', opacity: 0.55 }}>
              ⌕
            </span>
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => handleSearchChange(event.target.value)}
              placeholder="搜书名定位…"
              aria-label="搜索书名定位"
            />
          </label>
          <button
            type="button"
            className="meditations-dock__ask"
            onClick={() => setIsGlobalOpen((open) => !open)}
          >
            ✦ 问整座书架
          </button>
        </div>
      </div>

      {/* 暗化毛玻璃虚焦 · 书本沉浸对话剧场（仅已点亮书目可进入） */}
      {activeBook ? (
        <div
          ref={cinemaRef}
          className="meditations-cinema"
          role="dialog"
          aria-modal="true"
          aria-label={`向《${activeBook.title}》提问`}
          onPointerDown={(event) => {
            cinemaBackdropPointerDownRef.current = event.target === event.currentTarget;
          }}
          onTouchStart={(event) => {
            if (LIT_MEDITATION_BOOKS.length <= 1 || event.touches.length !== 1) {
              cinemaSwipeRef.current.active = false;
              return;
            }
            const target = event.target as HTMLElement | null;
            if (target?.closest('input, textarea, button, a')) {
              cinemaSwipeRef.current.active = false;
              return;
            }
            cinemaSwipeRef.current = {
              x: event.touches[0].clientX,
              y: event.touches[0].clientY,
              startTime: Date.now(),
              active: true
            };
          }}
          onTouchMove={(event) => {
            const swipe = cinemaSwipeRef.current;
            if (!swipe.active || event.touches.length !== 1) {
              swipe.active = false;
              return;
            }
            const dx = Math.abs(event.touches[0].clientX - swipe.x);
            const dy = Math.abs(event.touches[0].clientY - swipe.y);
            // 纵向滚动优先：先发生明显垂直位移时取消水平切书手势
            if (dy > 18 && dx < dy * 1.2) {
              swipe.active = false;
            }
          }}
          onTouchCancel={() => {
            cinemaSwipeRef.current.active = false;
          }}
          onTouchEnd={(event) => {
            const swipe = cinemaSwipeRef.current;
            if (!swipe.active || event.changedTouches.length !== 1) {
              cinemaSwipeRef.current.active = false;
              return;
            }
            cinemaSwipeRef.current.active = false;
            if (Date.now() - swipe.startTime > 500) return;
            if (window.getSelection()?.toString()) return;
            const dx = event.changedTouches[0].clientX - swipe.x;
            const dy = event.changedTouches[0].clientY - swipe.y;
            if (Math.abs(dx) >= 60 && Math.abs(dx) > Math.abs(dy) * 1.6) {
              stepBookCinema(dx < 0 ? 1 : -1);
            }
          }}
          onClick={(event) => {
            if (cinemaBackdropPointerDownRef.current && event.target === event.currentTarget) {
              setActiveLitIdx(null);
            }
            cinemaBackdropPointerDownRef.current = false;
          }}
        >
          <div className="med-cinema__topbar">
            <div className="med-cinema__pager">
              {LIT_MEDITATION_BOOKS.length <= 1 ? (
                <span className="med-cinema__single-pill">
                  <i aria-hidden="true" />
                  NO.{activeBook.no} · 已点亮书目
                </span>
              ) : (
                <>
                  <button
                    type="button"
                    className="med-cinema__nav-btn"
                    aria-label="上一本已点亮书目"
                    onClick={() => stepBookCinema(-1)}
                  >
                    ←
                  </button>
                  <span>
                    {(activeLitIdx ?? 0) + 1} / {LIT_MEDITATION_BOOKS.length}
                  </span>
                  <button
                    type="button"
                    className="med-cinema__nav-btn"
                    aria-label="下一本已点亮书目"
                    onClick={() => stepBookCinema(1)}
                  >
                    →
                  </button>
                </>
              )}
            </div>
            <button type="button" className="med-cinema__close-btn" onClick={() => setActiveLitIdx(null)}>
              × 返回书桌
            </button>
          </div>

          <div className="med-cinema__stage">
            <div className="med-cinema__book-col">
              <div className="med-cinema__big-book">
                <div className="med-cinema__big-book-frame">
                  <img
                    className="med-book__cover-img"
                    src={activeBook.coverSrc}
                    alt={`《${activeBook.title}》真实封面`}
                    decoding="async"
                  />
                </div>
              </div>
              <a href={sitePaths.figuresLiuDongsheng} className="med-cinema__sync-pill">
                <i aria-hidden="true" />
                <span>所思所想，已融入数字分身 ↗</span>
              </a>
            </div>

            <div className="med-cinema__right-col">
              <div className="med-cinema__meta">
                <h2 className="med-cinema__title">{activeBook.title}</h2>
                <p className="med-cinema__author">
                  {activeBook.author} · {MEDITATION_CATEGORY_LABELS[activeBook.category]}
                </p>
                <a href={sitePaths.figuresLiuDongsheng} className="med-cinema__sync-inline">
                  <i aria-hidden="true" />
                  <span>所思所想，已融入数字分身 ↗</span>
                </a>
                {activeBook.thesis ? <p className="med-cinema__thesis">{activeBook.thesis}</p> : null}
              </div>

              <div className="med-cinema__tabs" role="tablist" aria-label="书籍视图切换">
                <button
                  id="med-tab-chat"
                  type="button"
                  role="tab"
                  aria-selected={cinemaTab === 'chat'}
                  aria-controls="med-panel-chat"
                  className={`med-cinema__tab${cinemaTab === 'chat' ? ' is-active' : ''}`}
                  onClick={() => setCinemaTab('chat')}
                >
                  向这本书提问
                </button>
                {activeBook.coreIdea || activeBook.principles?.length ? (
                  <button
                    id="med-tab-digest"
                    type="button"
                    role="tab"
                    aria-selected={cinemaTab === 'digest'}
                    aria-controls="med-panel-digest"
                    className={`med-cinema__tab${cinemaTab === 'digest' ? ' is-active' : ''}`}
                    onClick={() => setCinemaTab('digest')}
                  >
                    全书精要
                  </button>
                ) : null}
              </div>

              {cinemaTab === 'chat' ? (
                <div
                  key={`chat-${activeBook.id}`}
                  id="med-panel-chat"
                  role="tabpanel"
                  aria-labelledby="med-tab-chat"
                  className="med-cinema__panel med-cinema__panel--chat"
                >
                  <div
                    ref={cinemaStreamRef}
                    onScroll={event => { followBookRef.current = isNearChatBottom(event.currentTarget); }}
                    aria-busy={activeBookSending}
                    className={`med-cinema__stream${activeBookMessages.length === 0 ? ' is-empty' : ''}`}
                    aria-live="polite"
                  >
                    {activeBookMessages.length === 0 && activeBook.starterPrompts?.length ? (
                      <div className="med-cinema__starters">
                        <span className="med-cinema__section-label">点击填入下方提问框，可补充背景后再发送</span>
                        <div className="med-cinema__quick-row">
                          {activeBook.starterPrompts.map((item) => (
                            <button
                              key={item.question}
                              type="button"
                              className="med-cinema__quick-chip"
                              disabled={activeBookSending}
                              onClick={() => handlePrefillBookQuestion(item.question)}
                            >
                              <span className="med-cinema__quick-body">
                                <span className="med-cinema__quick-q">{item.question}</span>
                                {item.routes.length ? (
                                  <span className="med-cinema__quick-meta">{item.routes.join(' · ')}</span>
                                ) : null}
                              </span>
                              <span className="med-cinema__quick-arrow" aria-hidden="true">
                                ↵
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>
                    ) : null}

                    {activeBookMessages.map((msg) => (
                      <div key={msg.id} className={`med-cinema__msg med-cinema__msg--${msg.role}`}>
                        {msg.routes?.length ? (
                          <div className="med-cinema__route-row">
                            {msg.routes.map((route) => (
                              <span key={route} className="med-cinema__route-pill">
                                能力参考：{route}
                              </span>
                            ))}
                          </div>
                        ) : null}
                        <div>{msg.content}</div>
                      </div>
                    ))}

                    {activeBookSending && bookReply?.role !== 'assistant' ? (
                      <div className="med-cinema__msg med-cinema__msg--assistant">
                        正在按《{activeBook.title}》方法论拆解…
                      </div>
                    ) : null}
                  </div>

                  {activeBookError ? (
                    <div className="med-cinema__error">
                      <span>{activeBookError.message}</span>
                      {activeBookError.isQuotaError && auth.loginReady && !auth.authenticated ? (
                        <button
                          type="button"
                          className="med-auth-inline-btn"
                          onClick={() => setIsLoginModalOpen(true)}
                        >
                          邮箱登录升级至 {auth.dailyLimit} 次 ›
                        </button>
                      ) : null}
                    </div>
                  ) : null}

                  <form className="med-cinema__input-bar" onSubmit={handleBookFormSubmit}>
                    <textarea
                      ref={bookInputRef}
                      className="med-cinema__input"
                      rows={1}
                      value={bookInput}
                      onChange={(event) => setBookInput(event.target.value)}
                      onKeyDown={handleBookInputKeyDown}
                      placeholder={`向《${activeBook.title}》提问…`}
                      aria-label={`向《${activeBook.title}》提问`}
                      enterKeyHint="send"
                      maxLength={1200}
                    />
                    <button
                      type="submit"
                      className="med-cinema__send-btn"
                      disabled={activeBookSending || !bookInput.trim()}
                    >
                      {activeBookSending ? (bookReply?.role === 'assistant' ? '回复中' : '思考中') : '发送'}
                    </button>
                  </form>
                  <div className="med-cinema__quota-hint">
                    <span className="med-cinema__hint-left">
                      <span className="med-cinema__hint-desktop">
                        Enter 发送 · Shift+Enter 换行 · 刷新后对话自动清空
                        {quotaHintText ? ` · ${quotaHintText}` : ''}
                      </span>
                      {compactQuotaHintText ? (
                        <span className="med-cinema__hint-mobile">{compactQuotaHintText}</span>
                      ) : null}
                      {auth.loginReady ? (
                        auth.authenticated && auth.user ? (
                          <>
                            <span className={compactQuotaHintText ? 'med-cinema__hint-sep' : 'med-cinema__hint-desktop'}>
                              {' · '}
                            </span>
                            <span className="med-auth-inline-user">
                              ● {auth.user.displayName || auth.user.emailMasked}{auth.user.memberTier === 'free' ? ' · 免费会员' : ''}
                            </span>{' '}
                            <button
                              type="button"
                              className="med-auth-inline-btn med-auth-inline-btn--muted"
                              onClick={async () => {
                                await auth.logout();
                                setQuota(undefined);
                              }}
                            >
                              退出
                            </button>
                          </>
                        ) : (
                          <>
                            <span className={compactQuotaHintText ? 'med-cinema__hint-sep' : 'med-cinema__hint-desktop'}>
                              {' · '}
                            </span>
                            <button
                              type="button"
                              className="med-auth-inline-btn"
                              onClick={() => setIsLoginModalOpen(true)}
                            >
                              邮箱登录解锁 {auth.dailyLimit} 次 ›
                            </button>
                          </>
                        )
                      ) : null}
                    </span>
                    <span className="med-cinema__hint-right">
                      <span className="med-cinema__hint-count">{bookInput.length}/1200</span>
                      <span className="med-cinema__hint-desktop"> · Esc 返回书桌</span>
                    </span>
                  </div>
                </div>
              ) : (
                <div
                  key={`digest-${activeBook.id}`}
                  id="med-panel-digest"
                  role="tabpanel"
                  aria-labelledby="med-tab-digest"
                  className="med-cinema__panel med-cinema__panel--digest"
                >
                  <div className="med-cinema__skills-scroll">
                    {activeBook.coreIdea ? (
                      <div className="med-cinema__core-idea">
                        <span className="med-cinema__section-label">中心思想</span>
                        <p>{activeBook.coreIdea}</p>
                      </div>
                    ) : null}

                    {activeBook.principles?.length ? (
                      <div className="med-cinema__rules-block">
                        <span className="med-cinema__section-label">核心规则（{activeBook.principles.length} 条）</span>
                        <div className="med-cinema__rules-list">
                          {activeBook.principles.map((principle, idx) => (
                            <div key={principle.title} className="med-cinema__principle">
                              <span className="med-cinema__principle-num">{String(idx + 1).padStart(2, '0')}</span>
                              <div className="med-cinema__principle-body">
                                <strong>{principle.title}</strong>
                                <p>{principle.detail}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : null}

                    {activeBook.scenarios?.length ? (
                      <div className="med-cinema__scenarios">
                        <span className="med-cinema__section-label">适用场景</span>
                        <div className="med-cinema__scenario-list">
                          {activeBook.scenarios.map((scenario) => (
                            <span key={scenario} className="med-cinema__scenario-tag">
                              {scenario}
                            </span>
                          ))}
                        </div>
                      </div>
                    ) : null}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : null}
      <EmailLoginModal
        open={isLoginModalOpen}
        theme="dark"
        dailyLimit={auth.dailyLimit}
        defaultCooldownSeconds={auth.cooldownSeconds}
        onClose={() => setIsLoginModalOpen(false)}
        onSendCode={auth.sendCode}
        onVerifyCode={auth.verifyCode}
        onCompleteRegistration={auth.completeRegistration}
        onAuthenticated={(result) => {
          if (result.quota) setQuota(result.quota);
          setBookErrorById({});
          setGlobalError(null);
        }}
      />
    </div>
  );
}
