import { useEffect } from 'react';
import FeatureCardsSection from '../components/FeatureCardsSection';
import HomeHeroVinylSection from '../components/HomeHeroVinylSection';
import SiteFooter from '../components/SiteFooter';
import SiteHeader from '../components/SiteHeader';
import StartBuildingSection from '../components/StartBuildingSection';
import TestimonialsSection from '../components/TestimonialsSection';
import ToolsSection from '../components/ToolsSection';
import { isSiteReducedMotion } from '../motion';

// 首页各区块共用一个观察器。静态 HTML 默认可见，动效不阻塞阅读。
function observeReveals() {
  if (isSiteReducedMotion() || !window.IntersectionObserver || !Element.prototype.animate) return;
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      const target = entry.target as HTMLElement;
      const { reveal, threshold, delay } = target.dataset;
      if (entry.intersectionRatio < Number(threshold)) continue;
      observer.unobserve(target);
      target.animate(
        [{ translate: `0 ${reveal}px` }, { translate: '0 0' }],
        { duration: 380, delay: Number(delay ?? 0), easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'backwards' }
      );
    }
  }, { threshold: [0.15, 0.2, 0.3] });
  document.querySelectorAll('[data-reveal]').forEach((el) => observer.observe(el));
  return () => observer.disconnect();
}

export default function HomePage() {
  useEffect(observeReveals, []);

  useEffect(() => {
    if (window.location.hash === '#contact' && window.scrollY === 0) {
      document.getElementById('contact')?.scrollIntoView({ block: 'start', behavior: 'instant' });
    }
  }, []);

  return (
    <>
      <SiteHeader activeKey="home" />

      <main>
        <HomeHeroVinylSection />

        <ToolsSection id="tools" />
        <TestimonialsSection />
        <FeatureCardsSection />
        <StartBuildingSection />
      </main>

      <SiteFooter />
    </>
  );
}
