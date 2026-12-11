import miniProgramQr from '../assets/mini-program-qr.webp';
import { sitePaths } from '../site';
import { SCENE_LOGS_UNDER_MAINTENANCE } from '../data/scene/routes';

export type SceneProjectSpec = {
  value: string;
  label: string;
  tone?: 'ok' | 'accent' | 'warn' | 'muted';
};

export type SceneProjectCard = {
  id: string;
  title: string;
  description: string;
  href?: string;
  status?: string;
  statusTone?: 'ok' | 'accent' | 'warn' | 'maintenance';
  tag?: string;
  specs?: readonly SceneProjectSpec[];
  actionLabel?: string;
  actionStyle?: 'primary' | 'link';
  /** 纯展示卡片的底部状态说明（不渲染按钮） */
  statusNote?: string;
  /** 开启后卡片打上「检修中」宽腰带封条并禁用点击跳转 */
  underMaintenance?: boolean;
  /** 仅用于版式预览的空内容占位框 */
  isPlaceholder?: boolean;
  qr?: {
    caption: string;
    imageSrc?: string;
  };
};

export const SCENE_PROJECT_CARDS: SceneProjectCard[] = [
  // 简历网站：线上地址 https://jianli.liutongxue.com.cn/（外链自动新窗口打开）
  {
    id: 'resume-site',
    title: '简历网站',
    status: '已交付上线',
    tag: '零手写代码 · 现场证据',
    description: '0 行手写代码，由 AI 端到端独立设计、编码并部署上线的实时成品。',
    specs: [
      { value: '0 行', label: '手写代码' },
      { value: '100%', label: 'AI 全链路交付' },
      { value: 'LIVE', label: '独立域名可验', tone: 'ok' }
    ],
    href: sitePaths.resumeSite,
    actionLabel: '查看现场证据'
  },
  {
    id: 'mini-program',
    title: '就喝1杯',
    status: '微信体验',
    tag: '趣味小程序 · 0糖0卡',
    description: '以轻量化交互还原完整喝奶茶仪式——0糖、0卡的趣味解压微信小程序。',
    specs: [
      { value: '0 kcal', label: '热量摄入' },
      { value: '0g', label: '糖分负担' },
      { value: '即扫即玩', label: '微信小程序', tone: 'ok' }
    ],
    actionLabel: '扫码假装喝一杯',
    qr: {
      caption: '微信扫码或长按识别，马上假装喝一杯',
      imageSrc: miniProgramQr
    }
  },
  {
    id: 'local-ai-group',
    title: '本地AI群组',
    status: '已投入使用',
    tag: '本地部署 · 多 Bot 群聊协同',
    description: '把本地目录变成多 Bot 共享知识库，群内分工接力交付，会话留存本机并按需直连云端大模型 API。',
    specs: [
      { value: '本地知识库', label: '文件直读共享' },
      { value: '多 Bot 协同', label: '群聊分工协作' },
      { value: 'LIVE', label: '已投入日常使用', tone: 'ok' }
    ],
    href: sitePaths.sceneLocalAiGroup,
    actionLabel: '进入交互演示'
  },
  {
    id: 'yolo-kart',
    title: 'YOLO 视觉 × 跑跑卡丁车',
    status: '进行中',
    statusTone: 'warn',
    tag: '本地小模型 · 端侧训练',
    description: '在本机用 YOLO 训练端侧视觉小模型，实时识别竞速弯道、小地图与氮气状态，探索本地视觉自主跑图闭环。',
    specs: [
      { value: 'YOLO 训练', label: '端侧视觉小模型' },
      { value: '竞速跑图', label: '弯道 · 漂移 · 氮气' },
      { value: 'WIP', label: '数据与模型迭代中', tone: 'warn' }
    ]
  },
  {
    id: 'next-project',
    title: '新作品酝酿中',
    status: '酝酿中',
    statusTone: 'accent',
    tag: '下一作品 · 敬请期待',
    description: '下一个由 AI 端到端交付的实战成品正在打磨，上线后将直接进入案发现场接受检验。',
    specs: [
      { value: 'TBD', label: '产品形态', tone: 'muted' },
      { value: '0 行', label: '预计手写代码' },
      { value: 'SOON', label: '即将上线', tone: 'accent' }
    ],
    href: sitePaths.contact,
    actionLabel: '有想法想一起做？与我链接',
    actionStyle: 'link',
    isPlaceholder: true
  },
  {
    id: 'ai-work-logs',
    title: 'AI 工作日志',
    status: SCENE_LOGS_UNDER_MAINTENANCE ? '维护检修中' : '持续归档中',
    tag: 'AI 协作留痕 · 13 篇',
    description: '记录 AI 居民社区互动、内容协作与全栈建站的完整过程，13 篇实战日志全程留痕。',
    specs: [
      { value: '13 篇', label: '协作实战日志', tone: SCENE_LOGS_UNDER_MAINTENANCE ? 'muted' : undefined },
      { value: '3 支', label: '独立 AI 团队', tone: SCENE_LOGS_UNDER_MAINTENANCE ? 'muted' : undefined },
      {
        value: SCENE_LOGS_UNDER_MAINTENANCE ? '维护中' : 'LIVE',
        label: SCENE_LOGS_UNDER_MAINTENANCE ? '归档整理中' : '全程留痕可验',
        tone: SCENE_LOGS_UNDER_MAINTENANCE ? 'muted' : 'ok'
      }
    ],
    href: SCENE_LOGS_UNDER_MAINTENANCE ? undefined : sitePaths.sceneAiLogs,
    actionLabel: '查看工作日志',
    underMaintenance: SCENE_LOGS_UNDER_MAINTENANCE
  }
];
