import { meditationThumbnails } from './meditationThumbnails';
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
import qishiluCover from '../assets/meditations/qishilu-cover.webp';
import hasabisigugeAIzhinaoCover from '../assets/meditations/hasabisigugeAIzhinao-cover.webp';
import makesiyuanliCover from '../assets/meditations/makesiyuanli-cover.webp';
import zengzhangheikeCover from '../assets/meditations/zengzhangheike-cover.webp';
import liuliangchiCover from '../assets/meditations/liuliangchi-cover.webp';
import heitianeCover from '../assets/meditations/heitiane-cover.webp';
import guojiaweishenmehuipochanCover from '../assets/meditations/guojiaweishenmehuipochan-cover.webp';
import zhenxuqiuCover from '../assets/meditations/zhenxuqiu-cover.webp';
import yinweiduteCover from '../assets/meditations/yinweidute-cover.webp';
import dadaoCover from '../assets/meditations/dadao-cover.webp';
import yuandaimaCover from '../assets/meditations/yuandaima-cover.webp';
import shendugongzuoCover from '../assets/meditations/shendugongzuo-cover.webp';
import zhinengjianshiCover from '../assets/meditations/zhinengjianshi-cover.webp';
import dengxiaopingshidaiCover from '../assets/meditations/dengxiaopingshidai-cover.webp';
import anshizhiluanCover from '../assets/meditations/anshizhiluan-cover.webp';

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

export const MEDITATION_WORLD_WIDTH = 2760;
export const MEDITATION_WORLD_HEIGHT = 1980;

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
  all: { x: 1378, y: 984, scale: 0.86 },
  lit: { x: 1385, y: 987, scale: 0.58 },
  thinking: { x: 860, y: 740, scale: 0.68 },
  product: { x: 1940, y: 940, scale: 0.68 },
  ai: { x: 760, y: 1260, scale: 0.72 },
  mind: { x: 1320, y: 1020, scale: 0.68 }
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
    thumbnailSrc: meditationThumbnails.wodefendou,
    coverSrc: wodefendouCover,
    thesis:
      '以历史研读、史料校勘与媒体识读为方法，拆开作者陈述、版本异文与独立证据，逐项核查单一归因、宣传闭环、制度权利链与扩张正当化叙述。',
    loadDetails: () => import('./meditations/wodefendou'),
    x: 1162,
    y: 710,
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
    thumbnailSrc: meditationThumbnails.xuehuitiwen,
    coverSrc: xuehuitiwenCover,
    thesis:
      '用一连串关键问题检查他人和自己的论证，按理由、证据和具体情境形成可修正的判断，并用好奇的方式把判断带回对话和行动。',
    loadDetails: () => import('./meditations/xuehuitiwen'),
    x: 1162,
    y: 400,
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
    thumbnailSrc: meditationThumbnails.diyixingyuanli,
    coverSrc: diyixingyuanliCover,
    thesis:
      '经验总有适用边界：先显性化支撑旧系统的基石假设，按公理化演绎重构新前提实现破界创新与第二曲线，再用思想实验、逻辑三洽与反证条件持续校准判断。',
    loadDetails: () => import('./meditations/diyixingyuanli'),
    x: 662,
    y: 714,
    tilt: '-1.5deg',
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
    thumbnailSrc: meditationThumbnails.boyilun,
    coverSrc: boyilunCover,
    thesis:
      '从行动规则、信息集与效用标定出发，先算二人零和的极小极大保障，再用联盟特征函数、占优与稳定集检验多人合作、表决与市场议价的稳健分配。',
    loadDetails: () => import('./meditations/boyilun'),
    x: 912,
    y: 994,
    tilt: '-1.7deg',
    tone: 1
  },
  { no: '05', id: 'fastslow', isLit: false, category: 'thinking', title: '思考，快与慢', englishTitle: 'THINKING, FAST AND SLOW', author: '丹尼尔·卡尼曼', x: 158, y: 224, tilt: '-2.4deg', tone: 2 },
  { no: '06', id: 'principles', isLit: false, category: 'thinking', title: '原则', englishTitle: 'PRINCIPLES', author: '瑞·达利欧', x: 864, y: 72, tilt: '-1.4deg', tone: 1 },
  { no: '07', id: 'pyramid', isLit: false, category: 'thinking', title: '金字塔原理', englishTitle: 'MINTO PYRAMID PRINCIPLE', author: '芭芭拉·明托', x: 162, y: 548, tilt: '2.1deg', tone: 3 },
  {
    no: '08',
    id: 'heitiane',
    isLit: true,
    category: 'thinking',
    title: '黑天鹅',
    englishTitle: 'THE BLACK SWAN',
    author: '[美] 纳西姆·尼古拉斯·塔勒布 · 中信出版集团',
    thumbnailSrc: meditationThumbnails.heitiane,
    coverSrc: heitianeCover,
    thesis:
      '复原事前能知道什么，检查预测、样本与第四象限的适用边界，找出极端损失与共因失效，再用杠铃限损、独立冗余和可回滚小试应对不可预知的未来。',
    loadDetails: () => import('./meditations/heitiane'),
    x: 412,
    y: 680,
    tilt: '-1.6deg',
    tone: 2
  },
  { no: '09', id: 'antifragile', isLit: false, category: 'thinking', title: '反脆弱', englishTitle: 'ANTIFRAGILE', author: '纳西姆·塔勒布', x: 432, y: 76, tilt: '-1.8deg', tone: 1 },
  {
    no: '10',
    id: 'zhenxuqiu',
    isLit: true,
    category: 'product',
    title: '真需求',
    englishTitle: 'TRUE NEED',
    author: '梁宁 · 新星出版社',
    thumbnailSrc: meditationThumbnails.zhenxuqiu,
    coverSrc: zhenxuqiuCover,
    thesis:
      '用“价值—共识—模式”商业闭环定位生意卡点：核对买方为何付费、场景能否反复选用、关键利益人是否协作，再用带安全边界的小闭环在现场检验成交、履约与回款。',
    loadDetails: () => import('./meditations/zhenxuqiu'),
    x: 1662,
    y: 1332,
    tilt: '1.4deg',
    tone: 1
  },
  { no: '11', id: 'naval', isLit: false, category: 'product', title: '纳瓦尔宝典', englishTitle: 'ALMANACK OF NAVAL', author: '埃里克·乔根森', x: 2418, y: 232, tilt: '2.3deg', tone: 2 },
  { no: '12', id: 'zero2one', isLit: false, category: 'product', title: '从 0 到 1', englishTitle: 'ZERO TO ONE', author: '彼得·蒂尔', x: 2414, y: 1204, tilt: '1.9deg', tone: 3 },
  { no: '13', id: 'innovator', isLit: false, category: 'product', title: '创新者的窘境', englishTitle: 'INNOVATOR’S DILEMMA', author: '克莱顿·克里斯坦森', x: 2420, y: 880, tilt: '-2.2deg', tone: 1 },
  {
    no: '14',
    id: 'qishilu',
    isLit: true,
    category: 'product',
    title: '启示录',
    englishTitle: 'INSPIRED (2ND EDITION)',
    author: '[美] 马丁·卡根（Marty Cagan）· 原书第 2 版',
    thumbnailSrc: meditationThumbnails.qishilu,
    coverSrc: qishiluCover,
    thesis:
      '让长期协作的跨职能产品团队围绕结果型 OKR 开展持续产品发现：用最轻原型与真实客户证据提前验证价值、可用性、技术与业务可行性风险，再并行推进可靠交付。',
    loadDetails: () => import('./meditations/qishilu'),
    x: 1912,
    y: 678,
    tilt: '1.6deg',
    tone: 2
  },
  { no: '15', id: 'lean', isLit: false, category: 'product', title: '精益创业', englishTitle: 'THE LEAN STARTUP', author: '埃里克·莱斯', x: 2412, y: 556, tilt: '-1.5deg', tone: 2 },
  {
    no: '16',
    id: 'dingwei',
    isLit: true,
    category: 'product',
    title: '定位',
    englishTitle: 'POSITIONING',
    author: '[美] 阿尔·里斯 / 杰克·特劳特 · 机械工业出版社中文版',
    thumbnailSrc: meditationThumbnails.dingwei,
    coverSrc: dingweiCover,
    thesis:
      '从受众真实的选择情境与已有心智阶梯出发，找到有需求、可区分且能持续兑现的心智位置，并用命名、信任状、传播表达与真实运营不断强化同一认知。',
    loadDetails: () => import('./meditations/dingwei'),
    x: 1662,
    y: 712,
    tilt: '1.7deg',
    tone: 3
  },
  { no: '17', id: 'systems', isLit: false, category: 'ai', title: '系统之美', englishTitle: 'THINKING IN SYSTEMS', author: '德内拉·梅多斯', x: 864, y: 1656, tilt: '2.0deg', tone: 1 },
  { no: '18', id: 'mythical', isLit: false, category: 'ai', title: '人月神话', englishTitle: 'THE MYTHICAL MAN-MONTH', author: '弗雷德里克·布鲁克斯', x: 156, y: 872, tilt: '-2.5deg', tone: 3 },
  { no: '19', id: 'complexity', isLit: false, category: 'ai', title: '复杂', englishTitle: 'COMPLEXITY', author: '梅拉妮·米歇尔', x: 164, y: 1196, tilt: '1.7deg', tone: 2 },
  { no: '20', id: 'designthings', isLit: false, category: 'ai', title: '设计心理学', englishTitle: 'DESIGN OF EVERYDAY THINGS', author: '唐·诺曼', x: 1728, y: 1654, tilt: '2.2deg', tone: 1 },
  { no: '21', id: 'life3', isLit: false, category: 'ai', title: '生命 3.0', englishTitle: 'LIFE 3.0', author: '迈克斯·泰格马克', x: 1296, y: 1650, tilt: '1.5deg', tone: 3 },
  { no: '22', id: 'outofcontrol', isLit: false, category: 'ai', title: '失控', englishTitle: 'OUT OF CONTROL', author: '凯文·凯利', x: 432, y: 1650, tilt: '-1.9deg', tone: 2 },
  { no: '23', id: 'meditations', isLit: false, category: 'mind', title: '沉思录', englishTitle: 'MEDITATIONS', author: '马可·奥勒留', x: 2148, y: 82, tilt: '-2.0deg', tone: 1 },
  {
    no: '24',
    id: 'yingxiangli',
    isLit: true,
    category: 'mind',
    title: '影响力',
    englishTitle: 'INFLUENCE, NEW AND EXPANDED',
    author: '[美] 罗伯特·西奥迪尼 · 闾佳译 · 全新升级版',
    thumbnailSrc: meditationThumbnails.yingxiangli,
    coverSrc: yingxiangliCover,
    thesis:
      '人在时间与精力有限时会借助互惠、喜好、社会认同、权威、稀缺、承诺与一致、联盟七类线索快速决策；看清线索是否真实切题，既能诚实提出请求，也能守住独立判断。',
    loadDetails: () => import('./meditations/yingxiangli'),
    x: 1412,
    y: 992,
    tilt: '1.6deg',
    tone: 3
  },
  { no: '25', id: 'peak', isLit: false, category: 'mind', title: '刻意练习', englishTitle: 'PEAK', author: '安德斯·埃里克森', x: 2148, y: 1648, tilt: '-1.3deg', tone: 2 },
  { no: '26', id: 'flow', isLit: false, category: 'mind', title: '心流', englishTitle: 'FLOW', author: '米哈里·契克森米哈赖', x: 1296, y: 78, tilt: '2.1deg', tone: 3 },
  { no: '27', id: 'sapiens', isLit: false, category: 'mind', title: '人类简史', englishTitle: 'SAPIENS', author: '尤瓦尔·赫拉利', x: 1728, y: 74, tilt: '-2.2deg', tone: 1 },
  {
    no: '28',
    id: 'shendugongzuo',
    isLit: true,
    category: 'mind',
    title: '深度工作',
    englishTitle: 'DEEP WORK',
    author: '[美] 卡尔·纽波特 · 宋伟译 · 江西人民出版社',
    thumbnailSrc: meditationThumbnails.shendugongzuo,
    coverSrc: shendugongzuoCover,
    thesis:
      '先判断成果所需的认知深度与必须履行的响应义务，再用可持续的专注节奏、预约联网、手艺人工具筛选、浮浅工作预算与完工仪式，把稀缺脑力留给难以复制的高价值交付。',
    loadDetails: () => import('./meditations/shendugongzuo'),
    x: 1412,
    y: 682,
    tilt: '1.5deg',
    tone: 2
  },
  {
    no: '29',
    id: 'guanggaorendezibai',
    isLit: true,
    category: 'product',
    title: '一个广告人的自白',
    englishTitle: 'CONFESSIONS OF AN ADVERTISING MAN',
    author: '[美] 大卫·奥格威 · 林桦译',
    thumbnailSrc: meditationThumbnails.guanggaorendezibai,
    coverSrc: guanggaorendezibaiCover,
    thesis:
      '以产品事实和买方真实需求发现可兑现的消费者承诺，让标题、主图、分镜与事实证明指向同一品牌形象，并通过可比小测与专业交付持续兑现转化与长期复购。',
    loadDetails: () => import('./meditations/guanggaorendezibai'),
    x: 1662,
    y: 402,
    tilt: '-1.7deg',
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
    thumbnailSrc: meditationThumbnails.jingtoudeyufa,
    coverSrc: jingtoudeyufaCover,
    thesis:
      '把剧本和叙事意图转化为清晰可剪的镜头语言：先定观众必须看懂的信息，再统筹景别、构图、焦距、光影、轴线与运镜，为剪辑台交付连贯可靠的画面。',
    loadDetails: () => import('./meditations/jingtoudeyufa'),
    x: 912,
    y: 1304,
    tilt: '-1.4deg',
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
    thumbnailSrc: meditationThumbnails.jieshi,
    coverSrc: jieshiCover,
    thesis:
      '小品牌不必为每条认知和每次接触从头付钱：从顾客已有认知与真实场景出发，借可核查的外部势能，把有限资源集中打透一个看得清的局部并持续验证。',
    loadDetails: () => import('./meditations/jieshi'),
    x: 1662,
    y: 1022,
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
    thumbnailSrc: meditationThumbnails.zhujue,
    coverSrc: zhujueCover,
    thesis:
      '普通人可以借流媒体把真实的经历、个性和作品变成可识别的个人品牌，再以持续的价值供给和可靠交付，把注意力积累成信任、指名选择与商业溢价。',
    loadDetails: () => import('./meditations/zhujue'),
    x: 1162,
    y: 1330,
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
    thumbnailSrc: meditationThumbnails.qianyishi,
    coverSrc: qianyishiCover,
    thesis:
      '察觉自己早已习惯相信的大前提与自动反应，把模糊愿望落成可接纳的短句、可排练的头脑电影和可验证的下一步行动，同时把练习意图与现实证据清清楚楚分开。',
    loadDetails: () => import('./meditations/qianyishi'),
    x: 1412,
    y: 372,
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
    thumbnailSrc: meditationThumbnails.qianyishizhimen,
    coverSrc: qianyishizhimenCover,
    thesis:
      '当旧的身份地图和神经肌肉锁结让人反复卡住时，先建立中正、开放、有资源的状态，让有意识的正向意图与创造性潜意识合作，并把新选择带回日常检验。',
    loadDetails: () => import('./meditations/qianyishizhimen'),
    x: 662,
    y: 1334,
    tilt: '1.4deg',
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
    thumbnailSrc: meditationThumbnails.yinbaodian,
    coverSrc: yinbaodianCover,
    thesis:
      '流行与行为扩散不会凭空爆发，而是取决于传播者的网络位置、信息或体验的附着力以及当下情境；先把变化量化，再用小规模对照试验检验最能撬动结果的局部干预。',
    loadDetails: () => import('./meditations/yinbaodian'),
    x: 1412,
    y: 1302,
    tilt: '-1.5deg',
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
    thumbnailSrc: meditationThumbnails.yiqiecongguanggaokaishi,
    coverSrc: yiqiecongguanggaokaishiCover,
    thesis:
      '把广告当作一场可以追踪的推销：从具体买家的使用任务与真实购买障碍出发，用可核验的事实、试用和完整文案促成下单，再凭回应、获客成本、复购与回款决定保留或放量。',
    loadDetails: () => import('./meditations/yiqiecongguanggaokaishi'),
    x: 1912,
    y: 988,
    tilt: '1.5deg',
    tone: 2
  },
  {
    no: '37',
    id: 'hasabisigugeAIzhinao',
    isLit: true,
    category: 'ai',
    title: '哈萨比斯：谷歌AI之脑',
    englishTitle: 'THE INFINITY MACHINE',
    author: '塞巴斯蒂安·马拉比 · 周健工译 · 浙江科学技术出版社',
    thumbnailSrc: meditationThumbnails.hasabisigugeAIzhinao,
    coverSrc: hasabisigugeAIzhinaoCover,
    thesis:
      '从 DeepMind 的研发、产品与治理历程提炼可执行方法：把长远科学难题排成可外部核验的里程碑，先用小实验检验最难假设，靠统一基线收敛并行探索并压测上线监督权。',
    loadDetails: () => import('./meditations/hasabisigugeAIzhinao'),
    x: 412,
    y: 990,
    tilt: '1.4deg',
    tone: 1
  },
  {
    no: '38',
    id: 'makesiyuanli',
    isLit: true,
    category: 'product',
    title: '马斯克原理',
    englishTitle: 'THE BOOK OF ELON',
    author: '[美] 埃里克·乔根森 · 张璋译 · 中信出版集团',
    thumbnailSrc: meditationThumbnails.makesiyuanli,
    coverSrc: makesiyuanliCover,
    thesis:
      '从总效用与底层物理约束选题，用材料成本下限与极限思维识别硬限制，按五步工作法先删减再优化加速、最后自动化，用一线原型与付费切口打通全流程吞吐。',
    loadDetails: () => import('./meditations/makesiyuanli'),
    x: 1912,
    y: 368,
    tilt: '-1.3deg',
    tone: 2
  },
  {
    no: '39',
    id: 'zengzhangheike',
    isLit: true,
    category: 'product',
    title: '增长黑客',
    englishTitle: 'HACKING GROWTH',
    author: '[美] 肖恩·埃利斯 / 摩根·布朗 · 张溪梦译 · 中信出版社',
    thumbnailSrc: meditationThumbnails.zengzhangheike,
    coverSrc: zengzhangheikeCover,
    thesis:
      '先以不可或缺性调查与同龄留存确认核心价值与“啊哈时刻”，建立基本增长等式与北极星指标，再按 ICE 快节奏试验系统修复获客、激活、留存与变现漏损。',
    loadDetails: () => import('./meditations/zengzhangheike'),
    x: 2162,
    y: 708,
    tilt: '-1.4deg',
    tone: 1
  },
  {
    no: '40',
    id: 'liuliangchi',
    isLit: true,
    category: 'product',
    title: '流量池',
    englishTitle: 'TRAFFIC POOL',
    author: '杨飞 · 中信出版集团',
    thumbnailSrc: meditationThumbnails.liuliangchi,
    coverSrc: liuliangchiCover,
    thesis:
      '把一次获客转成可持续运营的存量资产：用品牌定位、利基场景、老客裂变、三端六环广告对账、移动落地页与跨界流量互换，把每次触达接到可追踪的真实成交。',
    loadDetails: () => import('./meditations/liuliangchi'),
    x: 2162,
    y: 1018,
    tilt: '1.5deg',
    tone: 2
  },
  {
    no: '41',
    id: 'guojiaweishenmehuipochan',
    isLit: true,
    category: 'thinking',
    title: '国家为什么会破产',
    englishTitle: 'HOW COUNTRIES GO BROKE: THE BIG CYCLE',
    author: '[美] 瑞·达利欧 · 立雯译 · 中信出版集团',
    thumbnailSrc: meditationThumbnails.guojiaweishenmehuipochan,
    coverSrc: guojiaweishenmehuipochanCover,
    thesis:
      '同口径核算主权债务、财政现金流、到期展期与边际承接，追踪风险向财政、央行与持币人购买力的传导，并用九阶段证据、和谐去杠杆与五大力量推演宏观情景。',
    loadDetails: () => import('./meditations/guojiaweishenmehuipochan'),
    x: 662,
    y: 404,
    tilt: '1.4deg',
    tone: 1
  },
  {
    no: '42',
    id: 'yinweidute',
    isLit: true,
    category: 'product',
    title: '因为独特',
    englishTitle: 'BECAUSE IT IS UNIQUE',
    author: '李翔 · 中信出版集团',
    thumbnailSrc: meditationThumbnails.yinweidute,
    coverSrc: yinweiduteCover,
    thesis:
      '从真实付费锁定值得深做的小品类，靠减宽加深解除代理授权依赖，把艺术表达落成工厂规格书与直营门店体验，按反馈调配 IP 资源并依本地承载分阶段出海。',
    loadDetails: () => import('./meditations/yinweidute'),
    x: 1912,
    y: 1298,
    tilt: '-1.6deg',
    tone: 3
  },
  {
    no: '43',
    id: 'dadao',
    isLit: true,
    category: 'thinking',
    title: '大道',
    englishTitle: 'THE GREAT WAY · DUAN YONGPING Q&A',
    author: '段永平答问 / 赵理亚选 · 中信出版社',
    thumbnailSrc: meditationThumbnails.dadao,
    coverSrc: dadaoCover,
    thesis:
      '以整家企业所有者的尺度审视生意本质与长期净现金流，用能力圈与不为清单守住绝不出局的底线，用消费者选择与有代价的行为验证护城河和企业文化。',
    loadDetails: () => import('./meditations/dadao'),
    x: 1162,
    y: 1020,
    tilt: '1.3deg',
    tone: 1
  },
  {
    no: '44',
    id: 'yuandaima',
    isLit: true,
    category: 'ai',
    title: '源代码',
    englishTitle: 'SOURCE CODE: MY BEGINNINGS',
    author: '[美] 比尔·盖茨 · 鲁伊译 · 中信出版集团',
    thumbnailSrc: meditationThumbnails.yuandaima,
    coverSrc: yuandaimaCover,
    thesis:
      '从真实任务与短反馈循环磨出工程能力，用限时试做校准选择，在硬期限下分阶段交付并严守真机验收，把资源授权、伙伴分工、软件报价与渠道现金逐项核清。',
    loadDetails: () => import('./meditations/yuandaima'),
    x: 662,
    y: 1024,
    tilt: '1.6deg',
    tone: 2
  },
  {
    no: '45',
    id: 'zhinengjianshi',
    isLit: true,
    category: 'ai',
    title: '智能简史',
    englishTitle: 'A BRIEF HISTORY OF INTELLIGENCE',
    author: '[美] 麦克斯·班尼特 · 中译出版社',
    thumbnailSrc: meditationThumbnails.zhinengjianshi,
    coverSrc: zhinengjianshiCover,
    thesis:
      '沿转向、强化、模拟、心智化与语言五次智能突破拆解智能机制，用于延迟反馈归因、有限推演、反事实复盘、跨角色视角核对、示范教学与成对新例检验 AI 能力。',
    loadDetails: () => import('./meditations/zhinengjianshi'),
    x: 412,
    y: 1300,
    tilt: '-1.5deg',
    tone: 1
  },
  {
    no: '46',
    id: 'dengxiaopingshidai',
    isLit: true,
    category: 'thinking',
    title: '邓小平时代',
    englishTitle: 'DENG XIAOPING AND THE TRANSFORMATION OF CHINA',
    author: '[美] 傅高义（Ezra F. Vogel）著 / 冯克利译',
    thumbnailSrc: meditationThumbnails.dengxiaopingshidai,
    coverSrc: dengxiaopingshidaiCover,
    thesis:
      '从整顿、对外学习与改革试验提炼九项实务方法：归并同源核查冲突证据、打通交付枢纽瓶颈、向实干班子清晰授权，按资源硬账推进限域试点、增量激励与有限协议。',
    loadDetails: () => import('./meditations/dengxiaopingshidai'),
    x: 912,
    y: 374,
    tilt: '-1.3deg',
    tone: 2
  },
  {
    no: '47',
    id: 'anshizhiluan',
    isLit: true,
    category: 'thinking',
    title: '安史之乱',
    englishTitle: 'THE AN LUSHAN REBELLION: HISTORY, PROPAGANDA & MYTH',
    author: '张诗坪 / 胡可奇 · 上海人民出版社',
    thumbnailSrc: meditationThumbnails.anshizhiluan,
    coverSrc: anshizhiluanCover,
    thesis:
      '用财政后勤算账、古典战役五维复盘与多源史料交叉祛魅，拆解战时宣传神话、注水战报、货币信用危机、高压组织代理错位、松散联军分化与制度崩溃的经济底牌。',
    loadDetails: () => import('./meditations/anshizhiluan'),
    x: 912,
    y: 684,
    tilt: '1.5deg',
    tone: 3
  }
];

export const LIT_MEDITATION_BOOKS = MEDITATION_BOOKS.filter((book) => book.isLit);

/**
 * 集思录开场语录动效模式开关（单行切换，两套方案完整保留）：
 * - 'return-to-books'（方案 B，当前对外默认）：各归其书，36 句精选语录精准飞回桌面上对应的书目（完整覆盖全部 29 本已点亮书目）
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

/** 11 行紧密错位拼贴（36 句完整覆盖全部 29 本已点亮书目 + 7 本代表待蒸馏书目，零重叠；移动端精选 7 句按左右错落 S 型排布） */
export const MEDITATION_INTRO_QUOTES: readonly MeditationIntroQuote[] = [
  // Row 1 (y=6%)
  { bookId: 'antifragile', text: '风会熄灭蜡烛，却使火越烧越旺。', src: '反脆弱', tier: 'fine', x: 13, y: 6, rot: -1.6, op: 0.62, mobileHide: true },
  { bookId: 'guojiaweishenmehuipochan', text: '把债务、收入与边际买家拉到同一张账上。', src: '国家为什么会破产', tier: 'mid-blue', x: 38, y: 6.5, rot: 1.2, op: 0.86, mobileX: 40, mobileY: 9, mobileWidth: 68, mobileAlign: 'left' },
  { bookId: 'dengxiaopingshidai', text: '先在限域试点里拿到证据，再决定扩围。', src: '邓小平时代', tier: 'mid-blue', x: 63, y: 6, rot: -1.1, op: 0.86, mobileHide: true },
  { bookId: 'shendugongzuo', text: '深度工作是稀缺超能力。', src: '深度工作', tier: 'mid-blue', x: 87, y: 6.5, rot: 1.5, op: 0.88, mobileHide: true },

  // Row 2 (y=14%)
  { bookId: 'anshizhiluan', text: '穿透宣传与神话，底牌往往藏在财政与后勤账里。', src: '安史之乱', tier: 'mid-blue', x: 19, y: 14, rot: 1.4, op: 0.88, mobileHide: true },
  { bookId: 'dadao', text: '买股票就是买公司，先守住不为清单。', src: '大道', tier: 'mid-blue', x: 51, y: 14, rot: -0.9, op: 0.9, mobileHide: true },
  { bookId: 'makesiyuanli', text: '先质疑需求、再删减，自动化排在最后。', src: '马斯克原理', tier: 'mid-blue', x: 83, y: 14.5, rot: -1.7, op: 0.88, mobileHide: true },

  // Row 3 (y=22.5%)
  { bookId: 'fastslow', text: '你看到的，就是全部。', src: '思考，快与慢', tier: 'subhero', x: 21, y: 22.5, rot: -2.0, op: 0.93, mobileHide: true },
  { bookId: 'xuehuitiwen', text: '好的问题，比急于给出答案更接近真相。', src: '学会提问', tier: 'subhero-blue', x: 50, y: 22.5, rot: 1.4, op: 0.96, mobileX: 57, mobileY: 19.5, mobileWidth: 74, mobileAlign: 'right' },
  { bookId: 'guanggaorendezibai', text: '标题要能单独带出品牌与利益。', src: '一个广告人的自白', tier: 'mid-blue', x: 81, y: 22.5, rot: -1.6, op: 0.9, mobileHide: true },

  // Row 4 (y=31%)
  { bookId: 'hasabisigugeAIzhinao', text: '把长期难题排成可外部核验的里程碑。', src: '哈萨比斯：谷歌AI之脑', tier: 'mid-blue', x: 13, y: 31, rot: 1.8, op: 0.88, mobileHide: true },
  { bookId: 'pyramid', text: '先说结论，逻辑递进。', src: '金字塔原理', tier: 'mid', x: 38, y: 31, rot: -1.1, op: 0.84, mobileX: 38, mobileY: 31.5, mobileWidth: 64, mobileAlign: 'left' },
  { bookId: 'qianyishi', text: '把模糊愿望落成可排练的下一步。', src: '潜意识', tier: 'mid-blue', x: 64, y: 31, rot: 1.3, op: 0.9, mobileHide: true },
  { bookId: 'zengzhangheike', text: '先确认不可或缺的价值，再加速增长试验。', src: '增长黑客', tier: 'mid-blue', x: 87, y: 31, rot: -1.8, op: 0.88, mobileHide: true },

  // Row 5 (y=39%)
  { bookId: 'heitiane', text: '先锁死不可承受的下行，再保留意外上行。', src: '黑天鹅', tier: 'mid-blue', x: 19, y: 39, rot: -1.5, op: 0.9, mobileHide: true },
  { bookId: 'yinbaodian', text: '微小的局部变化，也能越过引爆点。', src: '引爆点', tier: 'mid-blue', x: 50, y: 38.5, rot: 0.7, op: 0.9, mobileHide: true },
  { bookId: 'yiqiecongguanggaokaishi', text: '把广告当作一场可追踪的销售。', src: '一切从广告开始', tier: 'mid-blue', x: 82, y: 39, rot: 1.4, op: 0.9, mobileHide: true },

  // Row 6 (y=49%)
  { bookId: 'zhinengjianshi', text: '用陌生新例，而非熟题分数检验真理解。', src: '智能简史', tier: 'mid-blue', x: 11.5, y: 49, rot: -2.0, op: 0.86, mobileHide: true },
  { bookId: 'wodefendou', text: '把陈述、出处与竞争解释逐项拆开，才看得清历史叙述。', src: '我的奋斗', tier: 'hero-blue', x: 50, y: 49, rot: -0.9, op: 1, mobileX: 50, mobileY: 45.5, mobileWidth: 86, mobileAlign: 'center' },
  { bookId: 'qishilu', text: '先验证四大产品风险，再投入规模交付。', src: '启示录', tier: 'mid-blue', x: 89.5, y: 49, rot: 2.0, op: 0.88, mobileHide: true },

  // Row 7 (y=59.5%)
  { bookId: 'yuandaima', text: '模拟跑通不算数，真机验收才算交付。', src: '源代码', tier: 'mid-blue', x: 18, y: 59.5, rot: 1.6, op: 0.88, mobileHide: true },
  { bookId: 'zhujue', text: '让自己值钱，是更好的商业模式。', src: '主角', tier: 'mid-blue', x: 50, y: 59.5, rot: -0.8, op: 0.9, mobileX: 58, mobileY: 59.5, mobileWidth: 72, mobileAlign: 'right' },
  { bookId: 'liuliangchi', text: '从存量里找增量，用三端六环对清每一笔账。', src: '流量池', tier: 'mid-blue', x: 82, y: 59.5, rot: -1.5, op: 0.88, mobileHide: true },

  // Row 8 (y=68%)
  { bookId: 'diyixingyuanli', text: '回到基石假设，重推系统的起点。', src: '第一性原理', tier: 'mid-blue', x: 15, y: 68, rot: -1.5, op: 0.9, mobileHide: true },
  { bookId: 'qianyishizhimen', text: '回到中正，让意识与潜意识合作。', src: '潜意识之门', tier: 'mid-blue', x: 38, y: 68, rot: 1.1, op: 0.9, mobileHide: true },
  { bookId: 'dingwei', text: '真正的战场从来在心智。', src: '定位', tier: 'mid-blue', x: 64, y: 68, rot: -1.2, op: 0.9, mobileHide: true },
  { bookId: 'zhenxuqiu', text: '产品交付的是具体场景里被买单的真需求。', src: '真需求', tier: 'mid-blue', x: 87, y: 68, rot: 1.5, op: 0.9, mobileHide: true },

  // Row 9 (y=76.5%)
  { bookId: 'systems', text: '杠杆点常在不显眼处。', src: '系统之美', tier: 'fine', x: 19, y: 76.5, rot: -1.5, op: 0.6, mobileHide: true },
  { bookId: 'jingtoudeyufa', text: '先决定观众必须看懂什么，再选景别。', src: '镜头的语法', tier: 'subhero', x: 50, y: 76.5, rot: 0.9, op: 0.93, mobileX: 43, mobileY: 70, mobileWidth: 74, mobileAlign: 'left' },
  { bookId: 'yinweidute', text: '小品类也能用减宽加深与独特表达长成大品牌。', src: '因为独特', tier: 'mid-blue', x: 83, y: 76.5, rot: 1.4, op: 0.88, mobileHide: true },

  // Row 10 (y=85%)
  { bookId: 'outofcontrol', text: '真正的生命力诞生在失控边缘。', src: '失控', tier: 'fine', x: 13, y: 85, rot: 1.4, op: 0.6, mobileHide: true },
  { bookId: 'boyilun', text: '先求可保障的底线，再验联盟的稳定。', src: '博弈论与经济行为', tier: 'mid-blue', x: 36, y: 85, rot: -1.1, op: 0.9, mobileX: 56, mobileY: 81.5, mobileWidth: 76, mobileAlign: 'right' },
  { bookId: 'zero2one', text: '竞争是失败者的游戏。', src: '从 0 到 1', tier: 'mid', x: 65, y: 85, rot: 1.2, op: 0.82, mobileHide: true },
  { bookId: 'jieshi', text: '小品牌不必为每条认知从头付钱。', src: '借势', tier: 'mid-blue', x: 87, y: 85, rot: -1.4, op: 0.9, mobileHide: true },

  // Row 11 (y=92.5%)
  { bookId: 'meditations', text: '我们听到的只是观点，而非事实。', src: '沉思录', tier: 'fine', x: 22, y: 92.5, rot: -1.2, op: 0.62, mobileHide: true },
  { bookId: 'yingxiangli', text: '稀缺与认同暗中左右选择。', src: '影响力', tier: 'mid-blue', x: 78, y: 92.5, rot: 1.3, op: 0.9, mobileHide: true }
];
