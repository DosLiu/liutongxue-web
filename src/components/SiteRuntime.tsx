import { useEffect, type ReactNode } from 'react';
import { SITE_MOTION_POLICY } from '../motion';
import { installNavigationPrefetch } from '../navigationPrefetch';

export default function SiteRuntime({ children }: { children: ReactNode }) {
  useEffect(() => {
    document.documentElement.dataset.motion = SITE_MOTION_POLICY;
    return installNavigationPrefetch();
  }, []);

  return children;
}
