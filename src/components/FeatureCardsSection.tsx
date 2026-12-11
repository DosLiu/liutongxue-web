import { useEffect, useRef, useState } from 'react';
import { m } from 'motion/react';
import { APPLE_SPRING_DEFAULT } from '../motion';
import './FeatureCardsSection.css';

const DEFAULT_EXTRA_GROUPS = 2; // 默认桌面端：10,000,000,000+

const METRIC_ITEMS = [
  {
    id: 'interactions',
    className: 'bento-card bento-card--wide',
    value: '10,000+',
    label: 'AI 深度交互',
    expandGroups: true
  },
  {
    id: 'topics',
    className: 'bento-card bento-card--tall',
    value: '50+',
    label: 'AI 主题交流',
    expandGroups: false
  },
  {
    id: 'partners',
    className: 'bento-card bento-card--square',
    value: '2+',
    label: '历史合作方',
    expandGroups: false
  },
  {
    id: 'projects',
    className: 'bento-card bento-card--square',
    value: '3+',
    label: 'AI 小项目在轨',
    expandGroups: false
  }
] as const;

export default function FeatureCardsSection() {
  const wideCardRef = useRef<HTMLElement | null>(null);
  const heroValueRef = useRef<HTMLParagraphElement | null>(null);
  const [extraGroups, setExtraGroups] = useState(DEFAULT_EXTRA_GROUPS);

  useEffect(() => {
    const card = wideCardRef.current;
    const valueEl = heroValueRef.current;
    if (!card || !valueEl) return;

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const updateGroups = () => {
      const valueStyles = window.getComputedStyle(valueEl);
      ctx.font = `${valueStyles.fontWeight} ${valueStyles.fontSize} ${valueStyles.fontFamily}`;
      const letterSpacing = parseFloat(valueStyles.letterSpacing) || 0;
      const measureTextWidth = (text: string) =>
        ctx.measureText(text).width + Math.max(0, text.length - 1) * letterSpacing;

      const baseWidth = measureTextWidth('10,000+');
      const groupWidth = measureTextWidth(',000');
      if (baseWidth <= 0 || groupWidth <= 0) return;

      const cardStyles = window.getComputedStyle(card);
      const paddingLeft = parseFloat(cardStyles.paddingLeft) || 0;
      const charWidth = groupWidth / 3.4;
      const availableWidth = card.clientWidth - paddingLeft - charWidth * 1.6;
      const nextGroups = Math.max(0, Math.floor((availableWidth - baseWidth) / groupWidth));

      setExtraGroups((prev) => (prev === nextGroups ? prev : nextGroups));
    };

    const resizeObserver = new ResizeObserver(updateGroups);
    resizeObserver.observe(card);
    updateGroups();
    void document.fonts?.ready.then(updateGroups);

    return () => resizeObserver.disconnect();
  }, []);

  const visualTail = extraGroups > 0 ? ',000'.repeat(extraGroups) : undefined;

  return (
    <section
      className="features-section"
      data-surface="dark"
      aria-labelledby="features-title"
    >
      <div className="features-container">
        <m.header
          className="features-header"
          initial={{ y: 12 }}
          whileInView={{ y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={APPLE_SPRING_DEFAULT}
        >
          <h2 id="features-title" className="features-title">
            数智履痕
          </h2>
        </m.header>

        <div className="bento-grid">
          {METRIC_ITEMS.map((item, index) => (
            <m.article
              key={item.id}
              ref={item.expandGroups ? wideCardRef : undefined}
              className={item.className}
              initial={{ y: 16 }}
              whileInView={{ y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ ...APPLE_SPRING_DEFAULT, delay: Math.min(index * 0.05, 0.15) }}
            >
              {item.expandGroups ? (
                <p
                  ref={heroValueRef}
                  className="bento-card__value"
                  aria-label={item.value}
                  suppressHydrationWarning
                >
                  <span className="bento-num-rise" data-visual-tail={visualTail}>
                    {item.value.replace(/\+$/, '')}
                  </span>
                  <span className="bento-num-plus">+</span>
                </p>
              ) : (
                <p className="bento-card__value">
                  {item.value.replace(/\+$/, '')}
                  <span className="bento-num-plus">+</span>
                </p>
              )}

              <h3 className="bento-card__label">{item.label}</h3>
            </m.article>
          ))}
        </div>
      </div>
    </section>
  );
}
