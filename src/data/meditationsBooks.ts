import xuehuitiwenCover from '../assets/meditations/xuehuitiwen-cover.webp';
import xuehuitiwenThumb from '../assets/meditations/thumbs/xuehuitiwen-thumb.webp';
import dingweiCover from '../assets/meditations/dingwei-cover.webp';
import dingweiThumb from '../assets/meditations/thumbs/dingwei-thumb.webp';
import guanggaorendezibaiCover from '../assets/meditations/guanggaorendezibai-cover.webp';
import guanggaorendezibaiThumb from '../assets/meditations/thumbs/guanggaorendezibai-thumb.webp';
import jingtoudeyufaCover from '../assets/meditations/jingtoudeyufa-cover.webp';
import jingtoudeyufaThumb from '../assets/meditations/thumbs/jingtoudeyufa-thumb.webp';
import jieshiCover from '../assets/meditations/jieshi-cover.webp';
import jieshiThumb from '../assets/meditations/thumbs/jieshi-thumb.webp';
import zhujueCover from '../assets/meditations/zhujue-cover.webp';
import zhujueThumb from '../assets/meditations/thumbs/zhujue-thumb.webp';
import qianyishiCover from '../assets/meditations/qianyishi-cover.webp';
import qianyishiThumb from '../assets/meditations/thumbs/qianyishi-thumb.webp';
import qianyishizhimenCover from '../assets/meditations/qianyishizhimen-cover.webp';
import qianyishizhimenThumb from '../assets/meditations/thumbs/qianyishizhimen-thumb.webp';
import yinbaodianCover from '../assets/meditations/yinbaodian-cover.webp';
import yinbaodianThumb from '../assets/meditations/thumbs/yinbaodian-thumb.webp';
import yingxiangliCover from '../assets/meditations/yingxiangli-cover.webp';
import yingxiangliThumb from '../assets/meditations/thumbs/yingxiangli-thumb.webp';
import yiqiecongguanggaokaishiCover from '../assets/meditations/yiqiecongguanggaokaishi-cover.webp';
import yiqiecongguanggaokaishiThumb from '../assets/meditations/thumbs/yiqiecongguanggaokaishi-thumb.webp';
import boyilunCover from '../assets/meditations/boyilun-cover.webp';
import boyilunThumb from '../assets/meditations/thumbs/boyilun-thumb.webp';
import wodefendouCover from '../assets/meditations/wodefendou-cover.webp';
import wodefendouThumb from '../assets/meditations/thumbs/wodefendou-thumb.webp';
import diyixingyuanliCover from '../assets/meditations/diyixingyuanli-cover.webp';
import diyixingyuanliThumb from '../assets/meditations/thumbs/diyixingyuanli-thumb.webp';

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

export type MeditationBookDetails = {
  coreIdea: string;
  principles: readonly MeditationPrinciple[];
  scenarios: readonly string[];
  starterPrompts: readonly MeditationStarterPrompt[];
};

export type MeditationBook = {
  no: string;
  id: string;
  category: MeditationBookCategory;
  title: string;
  englishTitle: string;
  author: string;
  x: number;
  y: number;
  tilt: string;
  tone: 1 | 2 | 3;
} & ({ isLit: false } | {
  isLit: true;
  thumbnailSrc: string;
  coverSrc: string;
  thesis: string;
  loadDetails: () => Promise<{ default: MeditationBookDetails }>;
});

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

export const MEDITATION_BOOKS: readonly MeditationBook[] = [
  {
    no: '01',
    id: 'wodefendou',
    isLit: true,
    category: 'thinking',
    title: '我的奋斗',
    englishTitle: 'MEIN KAMPF · CRITICAL READING',
    author: '历史批判研读 · Ralph Manheim 英译本底本',
    thumbnailSrc: wodefendouThumb,
    coverSrc: wodefendouCover,
    thesis:
      '以历史研读、史料校勘与媒体识读为方法，拆开作者陈述、版本异文与独立证据，逐项核查单一归因、宣传闭环、制度权利链与扩张正当化叙述。',
    loadDetails: () => import('./meditations/wodefendou'),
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
    thumbnailSrc: xuehuitiwenThumb,
    coverSrc: xuehuitiwenCover,
    thesis:
      '用一连串关键问题检查他人和自己的论证，按理由、证据和具体情境形成可修正的判断，并用好奇的方式把判断带回对话和行动。',
    loadDetails: () => import('./meditations/xuehuitiwen'),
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
    thumbnailSrc: diyixingyuanliThumb,
    coverSrc: diyixingyuanliCover,
    thesis:
      '经验总有适用边界：先显性化支撑旧系统的基石假设，按公理化演绎重构新前提实现破界创新与第二曲线，再用思想实验、逻辑三洽与反证条件持续校准判断。',
    loadDetails: () => import('./meditations/diyixingyuanli'),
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
    thumbnailSrc: boyilunThumb,
    coverSrc: boyilunCover,
    thesis:
      '从行动规则、信息集与效用标定出发，先算二人零和的极小极大保障，再用联盟特征函数、占优与稳定集检验多人合作、表决与市场议价的稳健分配。',
    loadDetails: () => import('./meditations/boyilun'),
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
    thumbnailSrc: dingweiThumb,
    coverSrc: dingweiCover,
    thesis:
      '从受众真实的选择情境与已有心智阶梯出发，找到有需求、可区分且能持续兑现的心智位置，并用命名、信任状、传播表达与真实运营不断强化同一认知。',
    loadDetails: () => import('./meditations/dingwei'),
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
    thumbnailSrc: yingxiangliThumb,
    coverSrc: yingxiangliCover,
    thesis:
      '人在时间与精力有限时会借助互惠、喜好、社会认同、权威、稀缺、承诺与一致、联盟七类线索快速决策；看清线索是否真实切题，既能诚实提出请求，也能守住独立判断。',
    loadDetails: () => import('./meditations/yingxiangli'),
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
    thumbnailSrc: guanggaorendezibaiThumb,
    coverSrc: guanggaorendezibaiCover,
    thesis:
      '以产品事实和买方真实需求发现可兑现的消费者承诺，让标题、主图、分镜与事实证明指向同一品牌形象，并通过可比小测与专业交付持续兑现转化与长期复购。',
    loadDetails: () => import('./meditations/guanggaorendezibai'),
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
    thumbnailSrc: jingtoudeyufaThumb,
    coverSrc: jingtoudeyufaCover,
    thesis:
      '把剧本和叙事意图转化为清晰可剪的镜头语言：先定观众必须看懂的信息，再统筹景别、构图、焦距、光影、轴线与运镜，为剪辑台交付连贯可靠的画面。',
    loadDetails: () => import('./meditations/jingtoudeyufa'),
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
    thumbnailSrc: jieshiThumb,
    coverSrc: jieshiCover,
    thesis:
      '小品牌不必为每条认知和每次接触从头付钱：从顾客已有认知与真实场景出发，借可核查的外部势能，把有限资源集中打透一个看得清的局部并持续验证。',
    loadDetails: () => import('./meditations/jieshi'),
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
    thumbnailSrc: zhujueThumb,
    coverSrc: zhujueCover,
    thesis:
      '普通人可以借流媒体把真实的经历、个性和作品变成可识别的个人品牌，再以持续的价值供给和可靠交付，把注意力积累成信任、指名选择与商业溢价。',
    loadDetails: () => import('./meditations/zhujue'),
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
    thumbnailSrc: qianyishiThumb,
    coverSrc: qianyishiCover,
    thesis:
      '察觉自己早已习惯相信的大前提与自动反应，把模糊愿望落成可接纳的短句、可排练的头脑电影和可验证的下一步行动，同时把练习意图与现实证据清清楚楚分开。',
    loadDetails: () => import('./meditations/qianyishi'),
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
    thumbnailSrc: qianyishizhimenThumb,
    coverSrc: qianyishizhimenCover,
    thesis:
      '当旧的身份地图和神经肌肉锁结让人反复卡住时，先建立中正、开放、有资源的状态，让有意识的正向意图与创造性潜意识合作，并把新选择带回日常检验。',
    loadDetails: () => import('./meditations/qianyishizhimen'),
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
    thumbnailSrc: yinbaodianThumb,
    coverSrc: yinbaodianCover,
    thesis:
      '流行与行为扩散不会凭空爆发，而是取决于传播者的网络位置、信息或体验的附着力以及当下情境；先把变化量化，再用小规模对照试验检验最能撬动结果的局部干预。',
    loadDetails: () => import('./meditations/yinbaodian'),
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
    thumbnailSrc: yiqiecongguanggaokaishiThumb,
    coverSrc: yiqiecongguanggaokaishiCover,
    thesis:
      '把广告当作一场可以追踪的推销：从具体买家的使用任务与真实购买障碍出发，用可核验的事实、试用和完整文案促成下单，再凭回应、获客成本、复购与回款决定保留或放量。',
    loadDetails: () => import('./meditations/yiqiecongguanggaokaishi'),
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
