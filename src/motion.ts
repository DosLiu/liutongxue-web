/**
 * 全站动效策略总开关（单行切换，JS + CSS 全站所有页面同步生效）：
 * - 'always'（默认）：始终开启完整动效，不受 Windows 关闭系统动画 / 远程桌面触发的 prefers-reduced-motion 影响
 * - 'system'：严格跟随访客操作系统的 prefers-reduced-motion 无障碍设置
 */
export type SiteMotionPolicy = 'always' | 'system';
export const SITE_MOTION_POLICY: SiteMotionPolicy = 'always';

export function isSiteReducedMotion(): boolean {
  if (SITE_MOTION_POLICY !== 'system' || typeof window === 'undefined') {
    return false;
  }
  return Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
}
