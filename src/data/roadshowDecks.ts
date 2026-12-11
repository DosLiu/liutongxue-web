import { withBaseUrl } from '../site';

export type RoadshowSlotPosition = 'left-top' | 'left-bottom' | 'right-top' | 'right-bottom';

export type RoadshowStandbyMode = 'tree' | 'earth' | 'torus';

/**
 * 路演大厅巨幕待机 3D 粒子光雕总开关（仅代码层切换，前端页面保持纯净不展示切换按钮）：
 * - 'tree'  : 翠绿流金粒子圣诞树（当前默认）
 * - 'earth' : 漂浮粒子地球 · 下一站 杭州（30.27°N · 120.15°E）
 * - 'torus' : 原版 Apple 蓝 3D 粒子光环
 */
export const ROADSHOW_STANDBY_MODE: RoadshowStandbyMode = 'tree';

export type RoadshowDeck = {
  id: string;
  slot: RoadshowSlotPosition;
  code: string;
  tag: string;
  title: string;
  /** 实体盒面上的精简主标题（支持 2 行，使用 \n 分行） */
  coverTitle: string;
  /** 实体盒面上的精简副标题（如页数/主题） */
  coverSubtitle: string;
  /** HTML PPT 访问路径（例如 /roadshow/decks/xxx/index.html） */
  deckUrl: string;
  totalSlides: number;
  accent: string;
  accentHi: string;
  spineColor: string;
  rgb: readonly [number, number, number];
  /** 可选：自定义盒面海报背景（未传时按主色自动生成） */
  artBackground?: string;
};

export type RoadshowWallSlot = {
  position: RoadshowSlotPosition;
  side: 'left' | 'right';
  slotCode: string;
  /** 空槽时的极简铭文（例如右下角「下一站 — 杭州」） */
  emptyLabel?: string;
  /** 是否在空槽铭文前显示呼吸蓝光微点 */
  showTourDot?: boolean;
};

/**
 * 演播厅左右暗墙 4 层透明亚克力壁挂卡盒架布局：
 * - 左上 / 左下 / 右上：路演 PPT 实体典藏盒展位（最多自然容纳 3–4 盘精品路演）
 * - 右下：巡演预告留白托架「下一站 — 杭州」
 */
export const ROADSHOW_WALL_SLOTS: readonly RoadshowWallSlot[] = [
  { position: 'left-top', side: 'left', slotCode: '01' },
  { position: 'left-bottom', side: 'left', slotCode: '02' },
  { position: 'right-top', side: 'right', slotCode: '03' },
  { position: 'right-bottom', side: 'right', slotCode: '04', emptyLabel: '下一站 — 杭州', showTourDot: true }
];

/**
 * 当前已上架的路演 PPT 片库（点击两侧透明亚克力架实体盒即可在巨幕全屏无损放映）。
 */
export const ROADSHOW_DECKS: readonly RoadshowDeck[] = [
  {
    id: 'grok-bot-team',
    slot: 'left-top',
    code: 'DECK 01',
    tag: 'KEYNOTE',
    title: '把岗位，交给GROK群组',
    coverTitle: '把岗位，\n交给GROK群组',
    coverSubtitle: '25 页 · 8 步搭建指南',
    deckUrl: withBaseUrl('/roadshow/decks/grok-bot-team/index.html'),
    totalSlides: 25,
    accent: '#0071e3',
    accentHi: '#24a7ff',
    spineColor: '#004ea8',
    rgb: [0, 113, 227],
    artBackground:
      'radial-gradient(circle at 72% 28%, rgba(36, 167, 255, 0.46), transparent 58%), radial-gradient(circle at 22% 86%, rgba(94, 92, 230, 0.34), transparent 56%), linear-gradient(155deg, #0a1933 0%, #050a14 66%, #03050a 100%)'
  }
];
