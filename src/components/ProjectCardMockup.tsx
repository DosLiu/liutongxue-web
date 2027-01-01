import { useEffect, useId, useRef, useState } from 'react';
import resumeSiteHero from '../assets/resume-site-hero.webp';
import { isSiteReducedMotion } from '../motion';
import { withBaseUrl } from '../site';
import { BrandBotIcon, GroupBotIcon, LeadBotIcon } from '../features/local-ai-group/botIcons';
import './ProjectCardMockup.css';

const KART_RL_PROMO_VIDEO_SRC = withBaseUrl('/media/kart-rl-promo.mp4');
const KART_RL_PROMO_POSTER_SRC = withBaseUrl('/media/kart-rl-poster.webp');

type ProjectCardMockupProps = {
  id: string;
  underMaintenance?: boolean;
  variant?: 'compact' | 'editorial';
  priority?: boolean;
};

function LocalAiGroupMockup({ variant = 'compact' }: { variant?: 'compact' | 'editorial' }) {
  const stageRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (variant !== 'compact') return;
    const el = stageRef.current;
    if (!el || typeof window === 'undefined') return;

    let rafId = 0;
    let currentP = 0;
    let targetP = 0;
    let listening = false;
    const reducedMotion = isSiteReducedMotion();
    const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

    const computeTarget = () => {
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      // 提前触发：卡片进入视野中下部即启动，滚到屏幕视觉中心偏上（44%）时完全展开
      const startY = vh * 0.84;
      const endY = vh * 0.44;
      const raw = Math.max(0, Math.min(1, (startY - rect.top) / Math.max(1, startY - endY)));
      return easeOutCubic(raw);
    };

    const applyProgress = (p: number) => {
      el.style.setProperty('--lag-drawer-p', p.toFixed(4));
      el.dataset.drawerState = p <= 0.001 ? 'closed' : p >= 0.999 ? 'open' : 'moving';
    };

    // 首屏初始化直接对齐目标值，无闪烁
    targetP = computeTarget();
    currentP = targetP;
    applyProgress(currentP);

    const tick = () => {
      rafId = 0;
      const diff = targetP - currentP;
      if (reducedMotion || Math.abs(diff) < 0.002) {
        currentP = targetP;
        applyProgress(currentP);
        return;
      }
      // 阻尼插值：抹平 Windows 鼠标滚轮离散 100px 跳跃，滚动条拖拽同样跟手丝滑
      currentP += diff * 0.16;
      applyProgress(currentP);
      rafId = window.requestAnimationFrame(tick);
    };

    const onScroll = () => {
      targetP = computeTarget();
      if (reducedMotion) {
        currentP = targetP;
        applyProgress(currentP);
        return;
      }
      if (!rafId) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const startListening = () => {
      if (listening) return;
      listening = true;
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onScroll, { passive: true });
      onScroll();
    };

    const stopListening = () => {
      if (!listening) return;
      listening = false;
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const observer =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              if (entries.some((entry) => entry.isIntersecting)) {
                startListening();
              } else {
                stopListening();
              }
            },
            { rootMargin: '200px 0px' }
          )
        : null;

    if (observer) {
      observer.observe(el);
    } else {
      startListening();
    }

    return () => {
      observer?.disconnect();
      stopListening();
    };
  }, [variant]);

  if (variant === 'editorial') {
    return (
      <div className="tool-mockup tool-mockup--lag-editorial" aria-hidden="true">
        <div className="mockup-window-bar">
          <div className="mockup-traffic-lights">
            <span className="mockup-dot mockup-dot--red" />
            <span className="mockup-dot mockup-dot--yellow" />
            <span className="mockup-dot mockup-dot--green" />
          </div>
          <div className="mockup-browser-url mockup-browser-url--sans">
            <span>本地AI群组 · 新媒体运营部</span>
          </div>
          <span className="mockup-pill-badge mockup-pill-badge--ok">本地运行</span>
        </div>

        <div className="mockup-lag-body">
          <div className="mockup-lag-side">
            <div className="mockup-lag-sec">群聊 · 1</div>
            <div className="mockup-lag-item is-active">
              <span className="mockup-lag-item__ico mockup-lag-item__ico--group">
                <GroupBotIcon size={12} />
              </span>
              <span className="mockup-lag-item__txt">新媒体运营部</span>
            </div>

            <div className="mockup-lag-sec">Bot · 3</div>
            <div className="mockup-lag-item">
              <span className="mockup-lag-item__ico mockup-lag-item__ico--lead">
                <LeadBotIcon size={11} />
              </span>
              <span className="mockup-lag-item__txt">新媒体运营主管</span>
            </div>

            <div className="mockup-lag-host-foot">本地主机已连接</div>
          </div>

          <div className="mockup-lag-main">
            <div className="mockup-lag-stream">
              <div className="mockup-lag-msg mockup-lag-msg--user">敲定 60 秒短视频脚本与分镜</div>
              <div className="mockup-lag-msg mockup-lag-msg--bot">
                <span className="mockup-lag-role mockup-lag-role--lead">主管</span>
                <span>已拆解，@文案 @剪辑 接力</span>
              </div>
              <div className="mockup-lag-msg mockup-lag-msg--bot">
                <span className="mockup-lag-role mockup-lag-role--writer">文案</span>
                <span>《口播脚本_v2.md》已交付</span>
              </div>
              <div className="mockup-lag-msg mockup-lag-msg--bot">
                <span className="mockup-lag-role mockup-lag-role--editor">剪辑</span>
                <span>《分镜节奏表_60s.txt》已就绪</span>
              </div>
            </div>

            <div className="mockup-lag-foot-bar">本地知识库共享 · 直连云端大模型 API</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div ref={stageRef} className="tool-mockup tool-mockup--lag-compact" aria-hidden="true">
      <div className="mockup-lag-chat-layer">
        <div className="mockup-lag-head">任务对话</div>
        <div className="mockup-lag-bubbles">
          <div className="mockup-lag-bubble mockup-lag-bubble--user">写视频脚本</div>
          <div className="mockup-lag-bubble mockup-lag-bubble--bot">文案剪辑接力</div>
        </div>
      </div>

      <div className="mockup-lag-drawer">
        <div className="mockup-lag-brand">
          <span className="mockup-lag-brand__ico">
            <BrandBotIcon size={11} />
          </span>
          <span>本地AI群组</span>
        </div>

        <div className="mockup-lag-item is-active">
          <span className="mockup-lag-item__ico mockup-lag-item__ico--group">
            <GroupBotIcon size={13} />
          </span>
          <span className="mockup-lag-item__txt">新媒体运营部</span>
        </div>

        <div className="mockup-lag-item">
          <span className="mockup-lag-item__ico mockup-lag-item__ico--lead">
            <LeadBotIcon size={12} />
          </span>
          <span className="mockup-lag-item__txt">运营主管</span>
        </div>

        <div className="mockup-lag-host-foot">本地主机已连接</div>
      </div>
    </div>
  );
}

function AppletBobaArtwork({ editorial, artworkId }: { editorial: boolean; artworkId?: string }) {
  const uid = useId().replace(/:/g, '');
  const clipId = `boba-cup-clip-${uid}`;
  const liquidClipId = `boba-liquid-clip-${uid}`;
  const liquidId = `boba-liquid-${uid}`;
  const glassId = `boba-glass-${uid}`;
  const iceId = `boba-ice-${uid}`;
  const pearlId = `boba-pearl-${uid}`;
  const lidId = `boba-lid-${uid}`;
  const cupPath = 'M22 44H94L87 136C86.2 145.6 78.2 153 68.5 153H47.5C37.8 153 29.8 145.6 29 136L22 44Z';
  const glassEdge = editorial ? 'rgba(51,34,24,0.24)' : 'rgba(29,29,31,0.16)';
  const iceEdge = editorial ? 'rgba(255,255,255,0.44)' : undefined;

  // 液面路径：杯身整体逆时针旋转 -14°，因此在未旋转 SVG 坐标内沿 +14° (tan 14° ≈ 0.249) 走向，
  // 旋转后在屏幕上呈现遵循重力的真实水平液面，并带轻微摇杯波浪
  const liquidPath = 'M18 59.5C32 59.8 44 67.2 58 69C72 70.8 84 74.8 98 79V155H18V59.5Z';
  const liquidWaveStroke = 'M18 59.5C32 59.8 44 67.2 58 69C72 70.8 84 74.8 98 79';

  // 11 颗珍珠按 -14° 重力自然向左下角滑落堆积（左侧堆叠 3 层，向右侧平缓递减）
  const pearls = [
    { cx: 36.5, cy: 135.5, r: 5.0 },
    { cx: 47.0, cy: 139.0, r: 5.2 },
    { cx: 58.0, cy: 140.0, r: 5.2 },
    { cx: 69.5, cy: 140.0, r: 5.1 },
    { cx: 79.5, cy: 136.5, r: 4.9 },
    { cx: 35.0, cy: 125.0, r: 4.9 },
    { cx: 45.5, cy: 128.5, r: 5.1 },
    { cx: 56.5, cy: 127.5, r: 5.0 },
    { cx: 67.5, cy: 130.0, r: 4.9 },
    { cx: 37.5, cy: 114.5, r: 4.7 },
    { cx: 48.0, cy: 118.5, r: 4.7 }
  ];

  return (
    <svg
      id={artworkId}
      className={artworkId ? undefined : 'mockup-boba-svg'}
      viewBox="0 0 116 164"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <clipPath id={clipId}>
          <path d={cupPath} />
        </clipPath>
        <clipPath id={liquidClipId}>
          <path d={liquidPath} />
        </clipPath>
        <linearGradient id={liquidId} x1="64" y1="62" x2="42" y2="152" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ecd0ae" />
          <stop offset="55%" stopColor="#d8a369" />
          <stop offset="100%" stopColor="#c48549" />
        </linearGradient>
        {editorial && (
          <>
            <linearGradient id={glassId}>
              <stop offset="0%" stopColor="#fff" stopOpacity="0.53" />
              <stop offset="20%" stopColor="#fff" stopOpacity="0.02" />
              <stop offset="68%" stopColor="#fff" stopOpacity="0" />
              <stop offset="100%" stopColor="#713a20" stopOpacity="0.24" />
            </linearGradient>
            <linearGradient id={iceId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fffaf1" stopOpacity="0.86" />
              <stop offset="55%" stopColor="#fff4e5" stopOpacity="0.51" />
              <stop offset="100%" stopColor="#c78351" stopOpacity="0.33" />
            </linearGradient>
            <radialGradient id={pearlId} cx="31%" cy="24%" r="84%">
              <stop offset="0%" stopColor="#68402a" />
              <stop offset="63%" stopColor="#3f2417" />
              <stop offset="100%" stopColor="#23140e" />
            </radialGradient>
            <linearGradient id={lidId} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#fff" />
              <stop offset="66%" stopColor="#faf9f7" />
              <stop offset="100%" stopColor="#dedad4" />
            </linearGradient>
          </>
        )}
      </defs>

      {/* 吸管杯外上半截（与杯内整根吸管严格共线：(72,8) -> (41,144)） */}
      <path d="M72 8L64.5 41" stroke="#e06555" strokeWidth="8.5" strokeLinecap="round" />
      <path d="M70.4 10L63.8 39" stroke="rgba(255,255,255,0.34)" strokeWidth="1.8" strokeLinecap="round" />

      {/* 透明杯身底色 */}
      <path d={cupPath} fill="#ffffff" />

      <g clipPath={`url(#${clipId})`}>
        {/* 顶部空气区（透明杯壁） */}
        <rect x="18" y="44" width="80" height="44" fill="#ffffff" />

        {/* 吸管杯内液面以上段：刻意向下延伸进液面之下，由上方液面精准裁切，彻底消除接缝圆头 */}
        <path d="M64.5 41L55 82.7" stroke="#e06555" strokeWidth="8.5" strokeLinecap="round" opacity="0.78" />
        <path d="M63.1 42.5L54.1 82" stroke="rgba(255,255,255,0.32)" strokeWidth="1.7" strokeLinecap="round" />

        {/* 焦糖奶茶液面（重力真水平 + 柔和微浪） */}
        <path d={liquidPath} fill={`url(#${liquidId})`} />

        {/* 液面以下全部元素：由液面路径精确裁剪，保证吸管在液面处零错位折射 */}
        <g clipPath={`url(#${liquidClipId})`}>
          {/* 吸管杯内浸没段（透过奶茶折射延伸至杯底珍珠） */}
          <path d="M64.5 41L41 144" stroke="#b84a3d" strokeWidth="8.5" strokeLinecap="round" opacity="0.46" />
          <path d="M63.1 42.5L40.5 141" stroke="rgba(255,255,255,0.26)" strokeWidth="1.7" strokeLinecap="round" />

          {/* 半透明冰块（顺应真实水平液面轻柔漂浮） */}
          {editorial && (
            <g fill={`url(#${iceId})`} stroke={iceEdge} strokeWidth="0.55" opacity="0.72">
              <rect x="52" y="74" width="11" height="10" rx="2.8" transform="rotate(-19 57.5 79)" />
              <rect x="49" y="91" width="11" height="11" rx="3" transform="rotate(18 54.5 96.5)" />
              <rect x="79" y="92" width="9" height="9" rx="2.6" transform="rotate(-16 83.5 96.5)" />
            </g>
          )}
          <rect
            x="33"
            y="71"
            width="15"
            height="15"
            rx="4"
            fill={editorial ? `url(#${iceId})` : 'rgba(255,255,255,0.42)'}
            stroke={iceEdge}
            strokeWidth="0.65"
            transform="rotate(10 40.5 78.5)"
          />
          <rect
            x="66"
            y="81"
            width="14"
            height="14"
            rx="3.8"
            fill={editorial ? `url(#${iceId})` : 'rgba(255,255,255,0.35)'}
            stroke={iceEdge}
            strokeWidth="0.65"
            transform="rotate(20 73 88)"
          />
        </g>

        {/* 液面边缘柔光弯月面 */}
        <path d={liquidWaveStroke} stroke="rgba(255,250,242,0.52)" strokeWidth="1.6" strokeLinecap="round" />

        {/* 11 颗错落 Q 弹黑糖珍珠 + 细腻高光点 */}
        {pearls.map((p) => (
          <g key={`${p.cx}-${p.cy}`}>
            <circle cx={p.cx} cy={p.cy} r={p.r} fill={editorial ? `url(#${pearlId})` : '#3a2315'} />
            <circle cx={p.cx - p.r * 0.3} cy={p.cy - p.r * 0.32} r={p.r * 0.28} fill="rgba(255,255,255,0.28)" />
          </g>
        ))}

        {/* 玻璃杯壁高光 */}
        {editorial && (
          <>
            <path d={cupPath} fill={`url(#${glassId})`} />
            <path d="M87 54L83 114" stroke="rgba(255,255,255,0.55)" strokeWidth="1.4" strokeLinecap="round" />
          </>
        )}
        <path d="M32 51L37 134" stroke="rgba(255,255,255,0.58)" strokeWidth="4.2" strokeLinecap="round" />
      </g>

      {/* 杯盖沿 */}
      <rect
        x="17"
        y="34"
        width="82"
        height="10.5"
        rx="5.25"
        fill={editorial ? `url(#${lidId})` : '#ffffff'}
        stroke={glassEdge}
        strokeWidth="2"
      />

      {/* 杯身外轮廓 */}
      <path d={cupPath} stroke={glassEdge} strokeWidth="2" />
    </svg>
  );
}

function AppletBobaWallpaper() {
  const uid = useId().replace(/:/g, '');
  const cupId = `boba-wallpaper-cup-${uid}`;
  const patternId = `boba-wallpaper-pattern-${uid}`;

  return (
    <svg className="mockup-boba-wallpaper" aria-hidden="true">
      <defs>
        <AppletBobaArtwork editorial={false} artworkId={cupId} />
        <pattern
          id={patternId}
          width="70"
          height="108"
          patternUnits="userSpaceOnUse"
          patternTransform="translate(12 9) rotate(-16)"
        >
          <use href={`#${cupId}`} x="-5" y="0" width="40" height="57" />
          <use href={`#${cupId}`} x="30" y="54" width="40" height="57" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${patternId})`} />
    </svg>
  );
}

function KartRlVideoMockup() {
  const [videoMissing, setVideoMissing] = useState(false);

  return (
    <div className="tool-mockup tool-mockup--kart-video">
      <div className="mockup-window-bar" aria-hidden="true">
        <div className="mockup-traffic-lights">
          <span className="mockup-dot mockup-dot--red" />
          <span className="mockup-dot mockup-dot--yellow" />
          <span className="mockup-dot mockup-dot--green" />
        </div>
        <div className="mockup-browser-url mockup-browser-url--sans">
          <span>KartRL · 纸箱车进化宣传片</span>
        </div>
        <span className="mockup-pill-badge mockup-pill-badge--ok">01:16.83</span>
      </div>

      <div className="mockup-kart-stage">
        {videoMissing ? (
          <div className="mockup-kart-standby" role="status">
            <span className="mockup-kart-standby__icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M8.5 6.4v11.2c0 .8.88 1.28 1.56.86l8.9-5.6a1 1 0 0 0 0-1.72l-8.9-5.6a1 1 0 0 0-1.56.86Z" />
              </svg>
            </span>
            <p className="mockup-kart-standby__title">宣传片 MP4 播放位已就绪</p>
            <p className="mockup-kart-standby__hint">
              放入 <code>public/media/kart-rl-promo.mp4</code> 即可直接播放
            </p>
            <span className="mockup-kart-standby__meta">矿山曲折滑坡 · 02:14.12 → 01:16.83</span>
          </div>
        ) : (
          <video
            className="mockup-kart-video"
            src={KART_RL_PROMO_VIDEO_SRC}
            poster={KART_RL_PROMO_POSTER_SRC}
            controls
            playsInline
            preload="metadata"
            aria-label="PPO 强化学习跑跑卡丁车纸箱车倒车王进化宣传片"
            onError={() => setVideoMissing(true)}
          />
        )}
      </div>
    </div>
  );
}

export function ProjectCardMockup({ id, underMaintenance = false, variant = 'compact', priority = false }: ProjectCardMockupProps) {
  if (id === 'local-ai-group') {
    return <LocalAiGroupMockup variant={variant} />;
  }

  if (id === 'kart-rl') {
    return <KartRlVideoMockup />;
  }

  if (id === 'ai-work-logs') {
    return (
      <div className="tool-mockup tool-mockup--terminal" aria-hidden="true">
        <div className="mockup-window-bar">
          <div className="mockup-traffic-lights">
            <span className="mockup-dot mockup-dot--red" />
            <span className="mockup-dot mockup-dot--yellow" />
            <span className="mockup-dot mockup-dot--green" />
          </div>
          {variant === 'editorial' ? (
            <>
              <div className="mockup-browser-url">
                <span>ai-swarm-trace.log</span>
              </div>
              <span className={`mockup-pill-badge${underMaintenance ? ' mockup-pill-badge--warn' : ' mockup-pill-badge--ok'}`}>
                {underMaintenance ? '检修中' : '归档中'}
              </span>
            </>
          ) : (
            <span className="mockup-window-title">ai-swarm-trace.log</span>
          )}
        </div>
        <div className="mockup-terminal-body">
          <div className="mockup-terminal-line">
            <span className="term-prompt">agent@swarm</span>
            <span className="term-sep">:</span>
            <span className="term-path">~/logs</span>
            <span className="term-cmd">$ {underMaintenance ? 'sync --pause' : 'sync --watch'}</span>
          </div>
          <div className="mockup-terminal-line term-dim">
            {underMaintenance ? '› 历史日志归档整理中，稍后开放访问' : '› 13 篇协作日志已自动归档'}
          </div>
          <div className="mockup-terminal-line term-highlight">
            {underMaintenance ? (
              <>
                <span className="term-warn">●</span> 归档结构整理中
              </>
            ) : (
              <>
                <span className="term-success">●</span> 全程留痕校验通过
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (id === 'resume-site') {
    return (
      <div className="tool-mockup tool-mockup--browser" aria-hidden="true">
        <div className="mockup-window-bar mockup-window-bar--resume">
          <div className="mockup-traffic-lights">
            <span className="mockup-dot mockup-dot--red" />
            <span className="mockup-dot mockup-dot--yellow" />
            <span className="mockup-dot mockup-dot--green" />
          </div>
          <div className="mockup-browser-url">
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="8" cy="8" r="6" />
              <ellipse cx="8" cy="8" rx="2.6" ry="6" />
              <path d="M2.2 8h11.6" />
            </svg>
            <span>jianli.liutongxue.com.cn</span>
          </div>
        </div>
        <div className="mockup-browser-viewport">
          {/* 首页只在首屏能露出预览图的长屏布局提前请求，浏览器按媒体条件选择。 */}
          {variant === 'compact' && !priority && (
            <link
              rel="preload"
              as="image"
              href={resumeSiteHero}
              media="(max-width: 640px) and (min-height: 840px), (min-height: 1080px)"
              fetchPriority="high"
            />
          )}
          <img
            className="mockup-browser-preview"
            src={resumeSiteHero}
            alt=""
            width={1012}
            height={456}
            loading={priority ? 'eager' : 'lazy'}
            fetchPriority={priority ? 'high' : 'auto'}
            decoding="async"
          />
        </div>
      </div>
    );
  }

  if (id === 'next-project') {
    return (
      <div className="tool-mockup tool-mockup--blueprint" aria-hidden="true">
        <span className="mockup-blueprint-plus">
          <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
            <path d="M10 4.5v11M4.5 10h11" />
          </svg>
        </span>
        <span className="mockup-blueprint-slot">SLOT 05 · NEXT</span>
      </div>
    );
  }

  const isEditorial = variant === 'editorial';
  const isHomeApplet = id === 'mini-program' && !isEditorial;
  return (
    <div
      className={`tool-mockup ${isHomeApplet ? 'tool-mockup--applet-home' : 'tool-mockup--applet'}`}
      aria-hidden={isEditorial || undefined}
    >
      {isEditorial ? (
        <span className="mockup-applet-copy">
          快乐是真的<span className="mockup-applet-continuation">热量是假的</span>
        </span>
      ) : (
        <div className="mockup-applet-metrics">
          <span className="mockup-applet-metric"><strong>0</strong>糖</span>
          <span className="mockup-applet-metric"><strong>0</strong>卡</span>
        </div>
      )}
      {isHomeApplet ? (
        <AppletBobaWallpaper />
      ) : (
        <div className="mockup-boba-stage">
          <AppletBobaArtwork editorial={isEditorial} />
        </div>
      )}
    </div>
  );
}

/** 游戏内「现场检修中」宽腰带黑黄警戒封条 */
export function MaintenanceTapeOverlay() {
  return (
    <div className="maintenance-tape-overlay" aria-hidden="true">
      <div className="maintenance-tape">
        <span className="maintenance-tape__rail" />
        <span className="maintenance-tape__band">
          <span className="maintenance-tape__icon">⚠</span>
          <span className="maintenance-tape__text">现场检修中</span>
          <span className="maintenance-tape__sep">·</span>
          <span className="maintenance-tape__en">MAINTENANCE</span>
        </span>
        <span className="maintenance-tape__rail" />
      </div>
    </div>
  );
}
