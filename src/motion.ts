import { useReducedMotion } from 'motion/react';

// 公共动效配置（对齐 DESIGN.md 第 4 节 & apple-design 弹簧参数）

/**
 * 全站动效策略总开关（单行切换，JS + CSS 全站所有页面同步生效）：
 * - 'always'（默认）：始终开启完整动效，不受 Windows 关闭系统动画 / 远程桌面触发的 prefers-reduced-motion 影响
 * - 'system'：严格跟随访客操作系统的 prefers-reduced-motion 无障碍设置
 */
export type SiteMotionPolicy = 'always' | 'system';
export const SITE_MOTION_POLICY: SiteMotionPolicy = 'always';

/** 全站统一 Hook：受 SITE_MOTION_POLICY 总开关管控 */
export function useSiteReducedMotion(): boolean {
  const prefersReduced = useReducedMotion();
  return SITE_MOTION_POLICY === 'system' && Boolean(prefersReduced);
}

/** 非 Hook 场景辅助判断（如 useEffect 里的自动播放逻辑） */
export function isSiteReducedMotion(): boolean {
  if (SITE_MOTION_POLICY !== 'system' || typeof window === 'undefined') {
    return false;
  }
  return Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
}

/** 默认 UI 过渡：临界阻尼，干净落定，无多余弹跳 */
export const APPLE_SPRING_DEFAULT = {
  type: 'spring',
  bounce: 0,
  duration: 0.38
} as const;

/** 抽屉 / 弹窗 / 浮层：利落克制 */
export const APPLE_SPRING_SHEET = {
  type: 'spring',
  bounce: 0,
  duration: 0.32
} as const;

/** prefers-reduced-motion 兜底：180ms 纯透明度淡入淡出 */
export const APPLE_REDUCED_TRANSITION = {
  duration: 0.18,
  ease: 'easeOut'
} as const;
