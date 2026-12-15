import { useEffect, type ReactNode } from 'react';
import { SITE_MOTION_POLICY } from '../motion';
import { meditationThumbnails } from '../data/meditationThumbnails';
import { installCoverPrefetch, installNavigationPrefetch } from '../navigationPrefetch';

export default function SiteRuntime({ children }: { children: ReactNode }) {
  useEffect(() => {
    document.documentElement.dataset.motion = SITE_MOTION_POLICY;
    return installNavigationPrefetch();
  }, []);

  useEffect(() => {
    // 直接进入书桌时，静态 HTML 已经主动请求全部封面。
    if (document.querySelector('.meditations-shell')) return;
    return installCoverPrefetch(Object.values(meditationThumbnails));
  }, []);

  return children;
}
