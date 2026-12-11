import { getSceneCollectionPath, getSceneDetailPath } from './data/scene/routes';
import type { SceneLogKey } from './data/scene/types';

const baseUrl = import.meta.env.BASE_URL;

export const withBaseUrl = (pathname: string) => baseUrl + pathname.replace(/^\//, '');

export const sitePaths = {
  home: baseUrl,
  scene: withBaseUrl('/scene/'),
  sceneLocalAiGroup: withBaseUrl('/scene/local-ai-group/'),
  sceneAiLogs: withBaseUrl('/scene/ai-logs/'),
  figures: withBaseUrl('/figures/'),
  figuresLiuDongsheng: withBaseUrl('/figures/liu-dongsheng/'),
  figuresSteveJobs: withBaseUrl('/figures/steve-jobs/'),
  figuresElonMusk: withBaseUrl('/figures/elon-musk/'),
  figuresZhangYiming: withBaseUrl('/figures/zhang-yiming/'),
  figuresJohnVonNeumann: withBaseUrl('/figures/john-von-neumann/'),
  figuresAlanTuring: withBaseUrl('/figures/alan-turing/'),
  meditations: withBaseUrl('/meditations/'),
  roadshow: withBaseUrl('/roadshow/'),
  // 首页「与我链接」二维码区块锚点（用字符串拼接，避免被 smoke-check 当作独立路由）
  contact: baseUrl + '#contact',
  resumeSite: 'https://jianli.liutongxue.com.cn/'
} as const;

export const getSceneCollectionHref = (sceneKey: SceneLogKey) => withBaseUrl(getSceneCollectionPath(sceneKey));

export const getSceneDetailHref = (sceneKey: SceneLogKey, publishedAt: string) =>
  withBaseUrl(getSceneDetailPath(sceneKey, publishedAt));

export const siteNavItems = [
  { label: '首页', key: 'home', href: sitePaths.home },
  { label: '案发现场', key: 'scene', href: sitePaths.scene },
  { label: '思维现场', key: 'figures', href: sitePaths.figures }
] as const;

export type SiteNavKey = (typeof siteNavItems)[number]['key'];

export type SiteDropdownItem = {
  key: string;
  label: string;
  href?: string;
};

// 导航「关于我的」下拉菜单（集思录与路演大厅均已上线）
export const siteAboutMenu: { label: string; items: readonly SiteDropdownItem[] } = {
  label: '关于我的',
  items: [
    { key: 'meditations', label: '集思录', href: sitePaths.meditations },
    { key: 'roadshow', label: '路演大厅', href: sitePaths.roadshow }
  ]
};

// 导航右侧高亮按钮：跳转到首页「与我链接」二维码区块
export const siteContactCta = { label: '与我链接', href: sitePaths.contact } as const;
