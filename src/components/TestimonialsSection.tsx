import { memo, useEffect, useRef, useState, type CSSProperties } from 'react';
import { TESTIMONIALS, type TestimonialItem } from '../constants/testimonials';
import './TestimonialsSection.css';

const ROWS = [
  { tweets: TESTIMONIALS.slice(0, 4), direction: 'left', speed: 2.2 },
  { tweets: TESTIMONIALS.slice(4, 7), direction: 'right', speed: 2.5 },
  { tweets: TESTIMONIALS.slice(7, 10), direction: 'left', speed: 2.8 }
] as const;

const MARQUEE_BASE_PX_PER_SECOND = 20;

const QuoteCard = memo(({ tweet }: { tweet: TestimonialItem }) => (
  <article className="testimonial-card" aria-label={`灵言摘录 ${tweet.handle}`}>
    <p className="testimonial-text">{tweet.text}</p>
    <div className="testimonial-author">
      <span className="testimonial-handle">{tweet.handle}</span>
    </div>
  </article>
));

QuoteCard.displayName = 'QuoteCard';

type TrackSize = { stride: number; copies: number };

function MarqueeRow({ row, size }: { row: (typeof ROWS)[number]; size: TrackSize | null }) {
  const { tweets, direction, speed } = row;
  const distance = size ? size.stride * tweets.length : 0;
  const style = size ? {
    '--testimonial-marquee-distance': `${distance}px`,
    '--testimonial-marquee-duration': `${distance / (speed * MARQUEE_BASE_PX_PER_SECOND)}s`
  } as CSSProperties : undefined;

  return (
    <div className="testimonial-row">
      <div className={`testimonial-track testimonial-track--${direction}${size ? ' is-ready' : ''}`} style={style}>
        <div className="testimonial-track-group">
          {tweets.map(tweet => <QuoteCard key={tweet.id} tweet={tweet} />)}
        </div>
        {size && (
          <div className="testimonial-track-group" aria-hidden="true">
            {Array.from({ length: size.copies }, (_, i) => (
              <QuoteCard key={i} tweet={tweets[i % tweets.length]} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function TestimonialsSection() {
  const [visible, setVisible] = useState(false);
  const [size, setSize] = useState<TrackSize | null>(null);
  const marqueeRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const marquee = marqueeRef.current;
    if (!marquee) return;
    let inViewport = !window.IntersectionObserver;
    const sync = () => setVisible(inViewport && !document.hidden);
    const observer = window.IntersectionObserver && new IntersectionObserver(([entry]) => {
      inViewport = entry.isIntersecting;
      sync();
    });
    observer?.observe(marquee);
    document.addEventListener('visibilitychange', sync);
    sync();
    return () => {
      observer?.disconnect();
      document.removeEventListener('visibilitychange', sync);
    };
  }, []);

  // 三行卡片等宽。仅在可见时测量一张，补齐一个视口的尾部，离屏暂停并保留滚动位置。
  useEffect(() => {
    const marquee = marqueeRef.current;
    const card = marquee?.querySelector<HTMLElement>('.testimonial-card');
    if (!visible || !marquee || !card) return;
    const measure = () => {
      const gap = parseFloat(getComputedStyle(card.parentElement!).columnGap) || 0;
      const stride = card.getBoundingClientRect().width + gap;
      if (stride <= 0) return;
      const copies = Math.ceil(marquee.clientWidth / stride);
      setSize(prev => prev?.stride === stride && prev.copies === copies ? prev : { stride, copies });
    };
    measure();
    if (!window.ResizeObserver) {
      window.addEventListener('resize', measure);
      return () => window.removeEventListener('resize', measure);
    }
    const observer = new ResizeObserver(measure);
    observer.observe(marquee);
    observer.observe(card);
    return () => observer.disconnect();
  }, [visible]);

  return (
    <section id="testimonials" className="testimonials-section" aria-labelledby="testimonials-title">
      <div className="testimonials-container">
        <header
          className="testimonials-header"
          data-reveal="12"
          data-threshold="0.3"
        >
          <h2 id="testimonials-title" className="testimonials-title">
            数智灵言
          </h2>
        </header>

        <div
          ref={marqueeRef}
          className={`testimonials-marquee-container${visible ? ' is-visible' : ''}`}
        >
          {ROWS.map(row => <MarqueeRow key={row.tweets[0].id} row={row} size={size} />)}
        </div>
      </div>
    </section>
  );
}
