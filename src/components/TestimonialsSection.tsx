import { memo, useEffect, useRef, useState, type CSSProperties } from 'react';
import { m } from 'motion/react';
import { TESTIMONIALS, type TestimonialItem } from '../constants/testimonials';
import { APPLE_SPRING_DEFAULT } from '../motion';
import './TestimonialsSection.css';

type MarqueeDirection = 'left' | 'right';

const REPEAT_COUNT = 3;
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

function MarqueeRow({
  tweets,
  direction = 'left',
  speed = 3
}: {
  tweets: TestimonialItem[];
  direction?: MarqueeDirection;
  speed?: number;
}) {
  const rowRef = useRef<HTMLDivElement | null>(null);
  const firstGroupRef = useRef<HTMLDivElement | null>(null);
  const [distance, setDistance] = useState(0);
  const [isMouseOver, setIsMouseOver] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const row = rowRef.current;
    const firstGroup = firstGroupRef.current;
    if (!row || !firstGroup) return;

    const measure = () => {
      const rowStyles = window.getComputedStyle(row);
      const gap = parseFloat(rowStyles.getPropertyValue('--testimonial-marquee-gap')) || 16;
      const nextDistance = firstGroup.getBoundingClientRect().width + gap;
      setDistance((prev) => (Math.abs(prev - nextDistance) < 0.5 ? prev : nextDistance));
    };

    const resizeObserver = new ResizeObserver(measure);
    resizeObserver.observe(row);
    resizeObserver.observe(firstGroup);
    measure();

    return () => resizeObserver.disconnect();
  }, []);

  const isReady = distance > 0;
  const duration = isReady ? distance / (speed * MARQUEE_BASE_PX_PER_SECOND) : 24;

  return (
    <div
      ref={rowRef}
      className={`testimonial-row${isMouseOver ? ' is-mouse-over' : ''}`}
      onPointerEnter={(event) => {
        if (event.pointerType === 'mouse') setIsMouseOver(true);
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === 'mouse') setIsMouseOver(false);
      }}
    >
      <div className="testimonial-track-viewport">
        <div
          className={`testimonial-track testimonial-track--${direction}${isReady ? ' is-ready' : ''}`}
          style={
            isReady
              ? ({
                  '--testimonial-marquee-distance': `${distance}px`,
                  '--testimonial-marquee-duration': `${duration}s`
                } as CSSProperties)
              : undefined
          }
        >
          {Array.from({ length: REPEAT_COUNT }, (_, index) => (
            <div
              key={`testimonial-group-${direction}-${speed}-${index}`}
              ref={index === 0 ? firstGroupRef : undefined}
              className="testimonial-track-group"
              aria-hidden={index > 0}
            >
              {tweets.map((tweet) => (
                <QuoteCard key={`${index}-${tweet.id}`} tweet={tweet} />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function TestimonialsSection() {
  const [isMarqueeVisible, setIsMarqueeVisible] = useState(false);
  const marqueeRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const marquee = marqueeRef.current;
    if (!marquee) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsMarqueeVisible(entry.isIntersecting);
      },
      { threshold: 0.05 }
    );

    observer.observe(marquee);
    return () => observer.disconnect();
  }, []);

  return (
    <section id="testimonials" className="testimonials-section" aria-labelledby="testimonials-title">
      <div className="testimonials-container">
        <m.header
          className="testimonials-header"
          initial={{ y: 12 }}
          whileInView={{ y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={APPLE_SPRING_DEFAULT}
        >
          <h2 id="testimonials-title" className="testimonials-title">
            数智灵言
          </h2>
        </m.header>

        <div
          ref={marqueeRef}
          className={`testimonials-marquee-container${isMarqueeVisible ? ' is-visible' : ''}`}
        >
          <MarqueeRow tweets={TESTIMONIALS.slice(0, 4)} direction="left" speed={2.2} />
          <MarqueeRow tweets={TESTIMONIALS.slice(4, 7)} direction="right" speed={2.5} />
          <MarqueeRow tweets={TESTIMONIALS.slice(7, 10)} direction="left" speed={2.8} />
        </div>
      </div>
    </section>
  );
}
