import miniProgramQr from '../assets/mini-program-qr.webp';
import { sitePaths } from '../site';
import { SCENE_LOGS_UNDER_MAINTENANCE } from '../data/scene/routes';
import { AI_WORK_LOGS_COPY, LOCAL_AI_GROUP_COPY } from './projectCopy';

export type SceneProjectSpec = {
  value: string;
  label: string;
  tone?: 'ok' | 'accent' | 'muted';
};

export type SceneProjectCard = {
  id: string;
  title: string;
  description: string;
  href?: string;
  status?: string;
  statusTone?: 'ok' | 'accent' | 'warn' | 'muted' | 'maintenance';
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
  /** 排在普通案例卡片之后 */
  pinToBottom?: boolean;
  qr?: {
    caption: string;
    imageSrc?: string;
  };
};

const sceneProjectCards: SceneProjectCard[] = [
  // 简历网站：线上地址 https://jianli.liutongxue.com.cn/（外链自动新窗口打开）
  {
    id: 'resume-site',
    title: '简历网站',
    status: '已交付上线',
    description: '0 行手写代码，由 AI 端到端独立设计、编码并部署上线的实时成品。',
    specs: [
      { value: '0 行', label: '手写代码' },
      { value: '100%', label: 'AI 交付' },
      { value: '独立域名', label: '可在线验证', tone: 'ok' }
    ],
    href: sitePaths.resumeSite,
    actionLabel: '查看现场证据'
  },
  {
    id: 'mini-program',
    title: '就喝1杯',
    status: '微信体验',
    description: '想喝奶茶又怕胖？来这里假装喝一杯：点单、摇杯、插吸管，仪式感拉满，糖分热量都是 0。',
    specs: [
      { value: '0 kcal', label: '热量' },
      { value: '0g', label: '糖分' },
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
    description: LOCAL_AI_GROUP_COPY.description,
    specs: [
      { value: '本地部署', label: '私有知识库' },
      { value: '多智能体', label: '三角色协作' },
      { value: '自动派单', label: '拆解与交付', tone: 'ok' }
    ],
    href: sitePaths.sceneLocalAiGroup,
    actionLabel: '进入交互演示'
  },
  {
    id: 'kart-rl',
    title: 'PPO 强化学习 × 跑跑卡丁车',
    status: '训练完成',
    statusTone: 'ok',
    description:
      '端侧从零训练、直出原生按键，让纸箱车自悟 180° 掉头全程倒车漂移，矿山单圈从 2 分 14 秒刷进 1 分 16 秒。',
    specs: [
      { value: '8.55 亿步', label: '37.2 小时端侧训练' },
      { value: '96 路并行', label: '纯 CPU 200x+ 仿真' },
      { value: '01:16.83', label: '纸箱车矿山单圈', tone: 'ok' }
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
    pinToBottom: true,
    status: SCENE_LOGS_UNDER_MAINTENANCE ? '维护检修中' : AI_WORK_LOGS_COPY.status,
    statusTone: 'muted',
    description: AI_WORK_LOGS_COPY.description,
    specs: [
      { value: AI_WORK_LOGS_COPY.period, label: '记录时间' },
      { value: '13 篇', label: '工作日志' },
      { value: '3 类', label: '实践主题', tone: 'ok' }
    ],
    href: SCENE_LOGS_UNDER_MAINTENANCE ? undefined : sitePaths.sceneAiLogs,
    actionLabel: '查看工作日志',
    actionStyle: 'link',
    underMaintenance: SCENE_LOGS_UNDER_MAINTENANCE
  }
];

export const SCENE_PROJECT_CARDS = [
  ...sceneProjectCards.filter((card) => !card.pinToBottom),
  ...sceneProjectCards.filter((card) => card.pinToBottom)
];
