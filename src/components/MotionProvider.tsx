import { useEffect, type ReactNode } from 'react';
import { LazyMotion, MotionConfig, domAnimation } from 'motion/react';
import { SITE_MOTION_POLICY } from '../motion';

export default function MotionProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.dataset.motion = SITE_MOTION_POLICY;
    }
  }, []);

  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion={SITE_MOTION_POLICY === 'always' ? 'never' : 'user'}>
        {children}
      </MotionConfig>
    </LazyMotion>
  );
}
