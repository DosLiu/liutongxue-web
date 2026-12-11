import { useEffect } from 'react';
import FeatureCardsSection from '../components/FeatureCardsSection';
import HomeHeroVinylSection from '../components/HomeHeroVinylSection';
import SiteFooter from '../components/SiteFooter';
import SiteHeader from '../components/SiteHeader';
import StartBuildingSection from '../components/StartBuildingSection';
import TestimonialsSection from '../components/TestimonialsSection';
import ToolsSection from '../components/ToolsSection';

export default function HomePage() {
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
