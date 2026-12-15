import miniProgramQr from '../assets/mini-program-qr.webp';
import { sitePaths } from '../site';
import { LOCAL_AI_GROUP_COPY } from './projectCopy';

export type ToolShowcaseItem = {
  id: string;
  label: string;
  description: string;
  href?: string;
  tag?: string;
  status?: string;
  actionLabel?: string;
  isExternal?: boolean;
  /** 点击卡片直接弹窗展示二维码 */
  qr?: {
    caption: string;
    imageSrc?: string;
  };
  /** 开启后卡片打上「检修中」警戒封条并禁用点击跳转 */
  underMaintenance?: boolean;
  /** 仅用于版式预览的空内容占位框 */
  isPlaceholder?: boolean;
};

export const TOOL_SHOWCASE_ITEMS: ToolShowcaseItem[] = [
  {
    id: 'resume-site',
    label: '简历网站',
    status: '已交付上线',
    description: '我提需求，AI 完成设计、开发和上线，全程 0 行手写代码。',
    actionLabel: '查看简历网站',
    href: sitePaths.resumeSite,
    isExternal: true
  },
  {
    id: 'local-ai-group',
    label: '本地AI群组',
    status: '已投入使用',
    tag: '人人都能拥有自己的 AI 团队',
    description: LOCAL_AI_GROUP_COPY.homeDescription,
    actionLabel: '进入交互演示',
    href: sitePaths.sceneLocalAiGroup
  },
  {
    id: 'mini-program',
    label: '就喝1杯',
    status: '微信体验',
    description: '以轻量化交互还原完整喝奶茶仪式——0糖、0卡的趣味解压微信小程序。',
    actionLabel: '扫码假装喝一杯',
    qr: {
      caption: '微信扫码或长按识别，马上假装喝一杯',
      imageSrc: miniProgramQr
    }
  }
];
