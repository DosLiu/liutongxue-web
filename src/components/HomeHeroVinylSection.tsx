import { useEffect, useId, useRef, useState } from 'react';
import vinylAudioUrl from '../assets/home/ai-daodi-shuyu-nage-niandai.mp3';
import { isSiteReducedMotion } from '../motion';
import { sitePaths } from '../site';
import './HomeHeroVinylSection.css';

const HERO_HOLD_MS = 2300;
const LYRIC_HOLD_MS = 4000;
const FLIGHT_MS = 1360;
const RELAY_APPROACH_MS = 760;
const RELAY_HOLD_MS = 280;
const TRAIL_COUNT = 5;
const VINYL_PLAYBACK_LABELS = {
  idle: '播放《AI 到底属于哪个年代》',
  loading: '取消播放《AI 到底属于哪个年代》',
  playing: '暂停播放《AI 到底属于哪个年代》',
  paused: '继续播放《AI 到底属于哪个年代》',
  finished: '重新播放《AI 到底属于哪个年代》',
  error: '重试播放《AI 到底属于哪个年代》'
};

const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

const randomRange = (min: number, max: number) => min + Math.random() * (max - min);

type FlightPoint = {
  cx: number;
  cy: number;
  fontSize: number;
  rotation: number;
};

export default function HomeHeroVinylSection() {
  const [vinylPlayback, setVinylPlayback] = useState<keyof typeof VINYL_PLAYBACK_LABELS>('idle');
  const vinylAudioRef = useRef<HTMLAudioElement | null>(null);
  const vinylGradId = useId();

  const stageRef = useRef<HTMLElement | null>(null);
  const heroSlotRef = useRef<HTMLSpanElement | null>(null);
  const relaySlotRef = useRef<HTMLSpanElement | null>(null);
  const lyricSlotRef = useRef<HTMLSpanElement | null>(null);
  const flyerRef = useRef<HTMLSpanElement | null>(null);
  const trailRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const sleeveRef = useRef<HTMLDivElement | null>(null);

  const toggleVinylPlayback = () => {
    const audio = vinylAudioRef.current;
    if (!audio) return;
    if (!audio.paused) {
      audio.pause();
      return;
    }

    if (audio.error) audio.load();
    setVinylPlayback('loading');
    void audio.play().catch((error: DOMException) => {
      if (error.name !== 'AbortError' && audio.paused) setVinylPlayback('error');
    });
  };

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const stage = stageRef.current;
    const heroSlot = heroSlotRef.current;
    const relaySlot = relaySlotRef.current;
    const lyricSlot = lyricSlotRef.current;
    const flyer = flyerRef.current;
    const sleeve = sleeveRef.current;
    if (!stage || !heroSlot || !relaySlot || !lyricSlot || !flyer) return;

    let timerId = 0;
    let rafId = 0;
    let disposed = false;
    let inViewport = true;
    const reducedMotion = isSiteReducedMotion();

    const clearScheduled = () => {
      if (timerId) {
        window.clearTimeout(timerId);
        timerId = 0;
      }
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const measureSlot = (el: HTMLElement, rotation = 0): FlightPoint => {
      const stageRect = stage.getBoundingClientRect();
      const rect = el.getBoundingClientRect();
      const visualScale = Number(el.dataset.visualScale || '1');
      const fontSize = (parseFloat(window.getComputedStyle(el).fontSize) || 16) * visualScale;
      return {
        cx: rect.left - stageRect.left + rect.width / 2,
        cy: rect.top - stageRect.top + rect.height / 2,
        fontSize,
        rotation
      };
    };

    const hideFlyer = () => {
      flyer.classList.remove('is-flying');
      trailRefs.current.forEach((dot) => {
        if (dot) dot.style.opacity = '0';
      });
    };

    const setRestState = (target: 'hero' | 'lyric') => {
      if (disposed) return;
      hideFlyer();

      if (target === 'hero') {
        heroSlot.classList.remove('is-empty');
        lyricSlot.classList.add('is-empty');
        heroSlot.classList.remove('is-landed');
        void heroSlot.offsetWidth;
        heroSlot.classList.add('is-landed');
        timerId = window.setTimeout(() => startFlight('lyric'), HERO_HOLD_MS);
      } else {
        heroSlot.classList.add('is-empty');
        lyricSlot.classList.remove('is-empty');
        if (sleeve) {
          sleeve.classList.remove('is-catching');
          void sleeve.offsetWidth;
          sleeve.classList.add('is-catching');
        }
        timerId = window.setTimeout(() => startFlight('hero'), LYRIC_HOLD_MS);
      }
    };

    const flyBetween = (from: FlightPoint, to: FlightPoint, durationMs: number, onArrival: () => void) => {
      const baseFontSize = Math.max(from.fontSize, to.fontSize);
      flyer.style.fontSize = `${baseFontSize}px`;
      const halfW = flyer.offsetWidth / 2;
      const halfH = flyer.offsetHeight / 2;

      const fromScale = from.fontSize / baseFontSize;
      const toScale = to.fontSize / baseFontSize;
      const isCompact = window.innerWidth <= 640;

      // 每段独立抽取螺旋参数，短距离接力适当收小摆幅。
      const distance = Math.hypot(to.cx - from.cx, to.cy - from.cy);
      const spiralDir = Math.random() < 0.5 ? 1 : -1;
      const spiralTurns = randomRange(1.15, 1.85) * Math.sqrt(durationMs / FLIGHT_MS);
      const spiralRadius = Math.min(distance * 0.28, isCompact ? randomRange(22, 38) : randomRange(38, 66));
      const spiralAspect = randomRange(0.72, 1.15);
      const spiralPhase = randomRange(0, Math.PI * 2);
      const driftX = randomRange(-0.45, 0.45) * spiralRadius;
      const driftY = randomRange(-0.35, 0.35) * spiralRadius;

      const sampleSpiralPos = (rawProgress: number) => {
        const clamped = Math.max(0, Math.min(1, rawProgress));
        const t = easeInOutCubic(clamped);
        const envelope = Math.pow(Math.sin(Math.PI * t), 1.15);
        const baseX = from.cx + (to.cx - from.cx) * t + driftX * envelope;
        const baseY = from.cy + (to.cy - from.cy) * t + driftY * envelope;
        const angle = spiralPhase + spiralDir * spiralTurns * Math.PI * 2 * t;
        return {
          t,
          envelope,
          angle,
          x: baseX + Math.cos(angle) * spiralRadius * envelope,
          y: baseY + Math.sin(angle) * spiralRadius * spiralAspect * envelope
        };
      };

      const placeFlyer = (x: number, y: number, rotation: number, scale: number) => {
        flyer.style.transform = `translate3d(${(x - halfW).toFixed(2)}px, ${(y - halfH).toFixed(2)}px, 0) rotate(${rotation.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
      };

      placeFlyer(from.cx, from.cy, from.rotation, fromScale);
      flyer.classList.add('is-flying');

      const startTime = performance.now();

      const step = (now: number) => {
        if (disposed) return;
        const rawT = Math.min(1, (now - startTime) / durationMs);
        const p = sampleSpiralPos(rawT);

        const midLift = p.envelope * 0.1;
        const scale = fromScale + (toScale - fromScale) * p.t + midLift;
        // 螺旋飞行时随横向切线微微压弯倾斜，丝滑灵动且保持 AI 清晰可读
        const bankAngle = -Math.sin(p.angle) * spiralDir * 18 * p.envelope;
        const rotation = from.rotation + (to.rotation - from.rotation) * p.t + bankAngle;

        placeFlyer(p.x, p.y, rotation, scale);

        // 5 颗极轻柔蓝色星尘拖尾，凸显随机螺旋轨迹（不含任何重复文字）
        for (let i = 0; i < TRAIL_COUNT; i += 1) {
          const dot = trailRefs.current[i];
          if (!dot) continue;
          const lagT = rawT - (i + 1) * 0.028;
          if (lagT <= 0.01 || lagT >= 0.99) {
            dot.style.opacity = '0';
            continue;
          }
          const tp = sampleSpiralPos(lagT);
          const fade = Math.sin(Math.PI * lagT) * (1 - i / (TRAIL_COUNT + 0.5)) * 0.45;
          const dotScale = 1 - i * 0.14;
          dot.style.opacity = fade.toFixed(3);
          dot.style.transform = `translate3d(${tp.x.toFixed(2)}px, ${tp.y.toFixed(2)}px, 0) translate(-50%, -50%) scale(${dotScale.toFixed(2)})`;
        }

        if (rawT < 1) {
          rafId = window.requestAnimationFrame(step);
        } else {
          rafId = 0;
          onArrival();
        }
      };

      rafId = window.requestAnimationFrame(step);
    };

    const startFlight = (dest: 'hero' | 'lyric') => {
      if (disposed || reducedMotion || !inViewport) return;
      clearScheduled();
      if (document.hidden) return;

      const cardAngle = window.innerWidth <= 640 ? -1.1 : -1.5;
      const hero = measureSlot(heroSlot);
      heroSlot.classList.add('is-empty');
      lyricSlot.classList.add('is-empty');

      if (dest === 'hero') {
        flyBetween(measureSlot(lyricSlot, cardAngle), hero, FLIGHT_MS, () => setRestState('hero'));
        return;
      }

      const relay = measureSlot(relaySlot);
      flyBetween(hero, relay, RELAY_APPROACH_MS, () => {
        hideFlyer();
        relaySlot.classList.add('is-relaying');

        timerId = window.setTimeout(() => {
          timerId = 0;
          relaySlot.classList.remove('is-relaying');
          flyBetween(relay, measureSlot(lyricSlot, cardAngle), FLIGHT_MS - RELAY_APPROACH_MS, () => setRestState('lyric'));
        }, RELAY_HOLD_MS);
      });
    };

    const parkAtHero = () => {
      clearScheduled();
      hideFlyer();
      relaySlot.classList.remove('is-relaying');
      heroSlot.classList.remove('is-empty');
      lyricSlot.classList.add('is-empty');
    };

    const resetToHero = (delayMs = 1200) => {
      parkAtHero();
      if (!reducedMotion && inViewport && !document.hidden) {
        timerId = window.setTimeout(() => startFlight('lyric'), delayMs);
      }
    };

    let lastViewportWidth = window.innerWidth;
    const onResize = () => {
      // 忽略手机上下滚动时地址栏伸缩导致的纯高度变化，避免中途打断飞跃「AI」动画
      if (Math.abs(window.innerWidth - lastViewportWidth) <= 2) return;
      lastViewportWidth = window.innerWidth;
      resetToHero(1200);
    };
    const onVisibilityChange = () => {
      if (document.hidden) {
        parkAtHero();
      } else {
        resetToHero(1400);
      }
    };

    const observer =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              const visible = entries.some((entry) => entry.isIntersecting);
              if (visible === inViewport) return;
              inViewport = visible;
              stage.classList.toggle('is-offscreen', !visible);
              if (!visible) {
                parkAtHero();
              } else {
                resetToHero(1000);
              }
            },
            { threshold: 0.01 }
          )
        : null;

    observer?.observe(stage);
    resetToHero(HERO_HOLD_MS);
    window.addEventListener('resize', onResize, { passive: true });
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      disposed = true;
      observer?.disconnect();
      parkAtHero();
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, []);

  const openingLyricAfterAi = (
    <>到底属于哪个年代，00、10、20、<span className="home-lyric-phrase">还是 Z 世代，</span></>
  );

  return (
    <section ref={stageRef} className="home-hero home-hero--vinyl" aria-labelledby="home-hero-title">
      {/* 螺旋飞行星尘微光拖尾（纯光点，不重复文字） */}
      {Array.from({ length: TRAIL_COUNT }, (_, idx) => (
        <span
          key={idx}
          ref={(el) => {
            trailRefs.current[idx] = el;
          }}
          className="home-ai-trail-dot"
          aria-hidden="true"
        />
      ))}

      {/* 飞行体在副标题交棒时交由原位文字呈现。 */}
      <span ref={flyerRef} className="home-ai-flyer" aria-hidden="true">
        AI
      </span>

      <div className="home-hero__inner home-hero__inner--vinyl">
        <h1 id="home-hero-title" className="home-hero__title home-hero__title--vinyl">
          一个持续进化中的
          <span className="home-hero__signature">
            <span ref={heroSlotRef} className="home-hero__ai home-ai-slot">
              AI
            </span>
            {' · 刘同学'}
          </span>
        </h1>
        <p className="home-hero__subtitle">
          用 <span ref={relaySlotRef} className="home-hero__subtitle-ai">AI</span> 做设计、造产品，解决真实的落地问题
        </p>

        <div className={`home-vinyl-wrap${vinylPlayback === 'playing' ? ' is-playing' : ''}`}>
          {/* 后方错角暖黄唱片内衬纸 */}
          <div className="home-vinyl-backsheet" aria-hidden="true" />

          {/* 黑胶 + 唱针一体化组件（任意视口高度下唱针精准锁定黑胶沟槽） */}
          <div className="home-vinyl-player-unit">
            <button
              type="button"
              className="home-vinyl-disc-btn"
              onClick={toggleVinylPlayback}
              aria-label={VINYL_PLAYBACK_LABELS[vinylPlayback]}
            >
              <svg className="home-vinyl-disc-svg" viewBox="0 0 180 180" fill="none" aria-hidden="true">
                <defs>
                  <linearGradient id={vinylGradId} x1="15%" y1="10%" x2="85%" y2="90%">
                    <stop offset="0%" stopColor="#2c303b" />
                    <stop offset="28%" stopColor="#14151a" />
                    <stop offset="52%" stopColor="#262a34" />
                    <stop offset="76%" stopColor="#131418" />
                    <stop offset="100%" stopColor="#22252e" />
                  </linearGradient>
                </defs>

                <circle cx="90" cy="90" r="85" fill={`url(#${vinylGradId})`} stroke="#141416" strokeWidth="3" />

                <g className="home-vinyl-spin-group">
                  <circle cx="90" cy="90" r="76" stroke="rgba(255,255,255,0.12)" strokeWidth="0.9" />
                  <circle cx="90" cy="90" r="69" stroke="rgba(255,255,255,0.08)" strokeWidth="0.9" />
                  <circle cx="90" cy="90" r="62" stroke="rgba(255,255,255,0.12)" strokeWidth="0.9" />
                  <circle cx="90" cy="90" r="55" stroke="rgba(255,255,255,0.08)" strokeWidth="0.9" />
                  <circle cx="90" cy="90" r="48" stroke="rgba(255,255,255,0.12)" strokeWidth="0.9" />
                  <circle cx="90" cy="90" r="41" stroke="rgba(255,255,255,0.09)" strokeWidth="0.9" />

                  <path
                    d="M90 12 A78 78 0 0 1 157 51"
                    stroke="rgba(255,255,255,0.18)"
                    strokeWidth="10"
                    strokeLinecap="round"
                    opacity="0.5"
                  />
                  <path
                    d="M90 168 A78 78 0 0 1 23 129"
                    stroke="rgba(255,255,255,0.14)"
                    strokeWidth="8"
                    strokeLinecap="round"
                    opacity="0.45"
                  />

                  <circle cx="90" cy="90" r="31" fill="#ffd60a" stroke="#141416" strokeWidth="2.4" />
                  <circle cx="90" cy="90" r="24" stroke="rgba(20,20,22,0.18)" strokeWidth="1" strokeDasharray="3 3" />

                  <circle cx="90" cy="69" r="3.4" fill="#0071e3" />
                  <path d="M74 102 A19 19 0 0 0 106 102" stroke="#141416" strokeWidth="2" strokeLinecap="round" />

                  <circle cx="90" cy="90" r="7.5" fill="#141416" />
                  <circle cx="90" cy="90" r="3" fill="#ffffff" />
                </g>
              </svg>
            </button>

            <svg className="home-vinyl-tonearm" viewBox="0 0 72 86" fill="none" aria-hidden="true">
              <circle cx="52" cy="16" r="11" fill="#ffffff" stroke="#141416" strokeWidth="2.2" />
              <circle cx="52" cy="16" r="4.5" fill="#141416" />
              <path
                d="M48 24 L31 61 L23 68"
                stroke="#141416"
                strokeWidth="3.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <rect
                x="13"
                y="63"
                width="14"
                height="9"
                rx="2.5"
                transform="rotate(-38 20 67.5)"
                fill="#0071e3"
                stroke="#141416"
                strokeWidth="2"
              />
            </svg>
          </div>

          {/* 唱片封套歌词主体 */}
          <div ref={sleeveRef} className="home-vinyl-sleeve">
            <div className="home-vinyl-spine" aria-hidden="true" />

            {/* 2× 超采样 GPU 平滑斜线层：sizer 零 CLS 撑开原生高度，hd 层以 2 倍字号水平光栅化后缩回 0.5 倍消除像素台阶 */}
            <div className="home-lyric-setup-stage">
              <div className="home-lyric-setup home-lyric-setup--sizer" aria-hidden="true">
                <span><span className="home-lyric-ai-slot">AI</span>{' '}{openingLyricAfterAi}</span>
                <span>翻开信息课本，答案就算仔细找，也会找不到，背也会背不好，</span>
              </div>
              <p className="home-lyric-setup home-lyric-setup--hd">
                <span>
                  <span
                    ref={lyricSlotRef}
                    data-visual-scale="0.5"
                    className="home-lyric-ai-slot home-ai-slot is-empty"
                  >
                    AI
                  </span>{' '}
                  {openingLyricAfterAi}
                </span>
                <span>翻开信息课本，答案就算仔细找，也会找不到，背也会背不好，</span>
              </p>
            </div>

            <div className="home-lyric-focus-row">
              <span className="home-lyric-focus-badge">放松，让我，来说</span>
              <span className="home-vinyl-music-meta" aria-hidden="true">
                {/* 《快乐崇拜》「放·松 (休止) 让·我·来·说」真实 6 音节五线谱 + 三连音顶梁跳动音柱 */}
                <svg className="home-vinyl-staff" viewBox="0 0 186 56" fill="none">
                  <g stroke="rgba(20,20,22,0.22)" strokeWidth="1">
                    <line x1="2" y1="22" x2="182" y2="22" />
                    <line x1="2" y1="28" x2="182" y2="28" />
                    <line x1="2" y1="34" x2="182" y2="34" />
                    <line x1="2" y1="40" x2="182" y2="40" />
                    <line x1="2" y1="46" x2="182" y2="46" />
                  </g>
                  <line x1="3" y1="22" x2="3" y2="46" stroke="rgba(20,20,22,0.34)" strokeWidth="1.2" />

                  {/* 【放 · 松】双八分音符连音 */}
                  <g fill="#141416" stroke="#141416">
                    <ellipse cx="22" cy="31" rx="4.2" ry="3.1" transform="rotate(-18 22 31)" stroke="none" />
                    <line x1="25.6" y1="30.5" x2="25.6" y2="16.5" strokeWidth="1.5" />
                    <ellipse cx="44" cy="34" rx="4.2" ry="3.1" transform="rotate(-18 44 34)" stroke="none" />
                    <line x1="47.6" y1="33.5" x2="47.6" y2="18.5" strokeWidth="1.5" />
                    <path d="M25.2 16.5 L48 18.5" strokeWidth="2.6" strokeLinecap="butt" />
                  </g>

                  {/* 半拍休止符 */}
                  <g stroke="rgba(20,20,22,0.52)" strokeWidth="1.4" strokeLinecap="round">
                    <circle cx="63.5" cy="29" r="1.4" fill="rgba(20,20,22,0.52)" stroke="none" />
                    <path d="M64 29.5 C66.8 30.5 68 29.2 69 28 L64.5 40" fill="none" />
                  </g>

                  {/* 【让 · 我 · 来】最宽三连音符 + 贴合顶梁跳动的 5 根黑蓝音柱 */}
                  <g>
                    <g fill="#141416" stroke="#141416">
                      <ellipse cx="86" cy="37" rx="4.1" ry="3" transform="rotate(-18 86 37)" stroke="none" />
                      <line x1="89.5" y1="36.5" x2="89.5" y2="21.5" strokeWidth="1.45" />
                      <ellipse cx="106" cy="34" rx="4.1" ry="3" transform="rotate(-18 106 34)" stroke="none" />
                      <line x1="109.5" y1="33.5" x2="109.5" y2="19.5" strokeWidth="1.45" />
                      <ellipse cx="126" cy="31" rx="4.1" ry="3" transform="rotate(-18 126 31)" stroke="none" />
                      <line x1="129.5" y1="30.5" x2="129.5" y2="17.5" strokeWidth="1.45" />
                      <path d="M89.1 21.5 L129.9 17.5" strokeWidth="2.4" />
                      <path d="M89.1 25.2 L129.9 21.2" strokeWidth="1.8" />
                    </g>

                    <g transform="rotate(-5.6 109.5 16)">
                      <rect className="home-staff-eq home-staff-eq--1" x="95" y="10" width="3" height="6.5" rx="1.5" fill="#141416" />
                      <rect className="home-staff-eq home-staff-eq--2" x="101.5" y="2" width="3.2" height="14.5" rx="1.6" fill="#0071e3" />
                      <rect className="home-staff-eq home-staff-eq--3" x="108" y="7" width="3" height="9.5" rx="1.5" fill="#141416" />
                      <rect className="home-staff-eq home-staff-eq--4" x="114.5" y="3" width="3.2" height="13.5" rx="1.6" fill="#0071e3" />
                      <rect className="home-staff-eq home-staff-eq--5" x="121" y="9" width="3" height="7.5" rx="1.5" fill="#141416" />
                    </g>
                  </g>

                  {/* 【说】苹果蓝重音落拍 */}
                  <g fill="#0071e3" stroke="#0071e3">
                    <path d="M148 13.5 L156 15.7 L148 17.9" fill="none" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    <ellipse cx="152" cy="28" rx="4.6" ry="3.4" transform="rotate(-18 152 28)" stroke="none" />
                    <line x1="155.8" y1="27.5" x2="155.8" y2="43.5" strokeWidth="1.6" />
                  </g>

                  {/* 终止双纵线 */}
                  <line x1="175" y1="22" x2="175" y2="46" stroke="rgba(20,20,22,0.45)" strokeWidth="1.2" />
                  <line x1="180" y1="22" x2="180" y2="46" stroke="#141416" strokeWidth="2.6" />
                </svg>
              </span>
            </div>
          </div>
        </div>

        <audio
          ref={vinylAudioRef}
          src={vinylAudioUrl}
          preload="none"
          onPlaying={({ currentTarget }) => {
            if (!currentTarget.paused) setVinylPlayback('playing');
          }}
          onWaiting={({ currentTarget }) => {
            if (!currentTarget.paused) setVinylPlayback('loading');
          }}
          onPause={({ currentTarget }) => {
            if (!currentTarget.paused || currentTarget.ended) return;
            const nextPlayback = currentTarget.currentTime > 0 ? 'paused' : 'idle';
            setVinylPlayback(currentTarget.error ? 'error' : nextPlayback);
          }}
          onEnded={({ currentTarget }) => {
            if (currentTarget.ended) setVinylPlayback('finished');
          }}
          onError={() => setVinylPlayback('error')}
        />
        <p className={vinylPlayback === 'error' ? 'home-vinyl-playback-error' : 'sr-only'} role="status">
          {vinylPlayback === 'error' ? '音频暂时无法播放，请点击唱片重试。' : ''}
        </p>

        <div className="home-hero__actions home-hero__actions--vinyl">
          <a href={sitePaths.scene} className="apple-btn-primary">
            探索案发现场
          </a>
          <a href={sitePaths.figures} className="apple-btn-secondary home-hero__btn-secondary">
            进入思维现场
          </a>
        </div>
      </div>
    </section>
  );
}
