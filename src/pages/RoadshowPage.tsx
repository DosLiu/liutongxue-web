import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import auditoriumKeynoteImg from '../assets/roadshow/auditorium-keynote.webp';
import SiteHeader from '../components/SiteHeader';
import { createStandbyRenderer, getStandbySceneMeta } from '../components/roadshow/standbyRenderer';
import { createStandbyQuality, standbyCeiling } from '../components/roadshow/standbyQuality';
import {
  ROADSHOW_DECKS,
  ROADSHOW_STANDBY_MODE,
  ROADSHOW_WALL_SLOTS,
  type RoadshowDeck,
  type RoadshowSlotPosition
} from '../data/roadshowDecks';
import { isSiteReducedMotion } from '../motion';
import { acquireBodyScrollLock } from '../utils/bodyScrollLock';
import './RoadshowPage.css';

type DeckMessageState = {
  type: 'ROADSHOW_DECK_STATE';
  index: number;
  total: number;
  theme?: 'dark' | 'mist' | 'light';
  label?: string;
  overview?: boolean;
};

type DeckMessageCmd = {
  type: 'ROADSHOW_DECK_CMD';
  cmd: 'toggleFocus' | 'escape';
};

const STANDBY_SCENE_META = getStandbySceneMeta(ROADSHOW_STANDBY_MODE);

const createDeckArtFallback = (deck: RoadshowDeck) =>
  deck.artBackground ??
  `radial-gradient(circle at 68% 34%, rgba(${deck.rgb[0]}, ${deck.rgb[1]}, ${deck.rgb[2]}, 0.58), transparent 62%), linear-gradient(155deg, #09172e 0%, #050a14 66%, #03050a 100%)`;

export default function RoadshowPage() {
  const shellRef = useRef<HTMLDivElement | null>(null);
  const screenRef = useRef<HTMLDivElement | null>(null);
  const standbyCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const mirrorCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const loadTimerRef = useRef<number | null>(null);

  const [activeDeckId, setActiveDeckId] = useState<string | null>(null);
  const interactionRef = useRef({
    isDragging: false,
    lastPointerX: 0,
    userYawOffset: 0,
    userYawVel: 0,
    pointerNormX: 0,
    pointerNormY: 0,
    smoothPointerX: 0,
    smoothPointerY: 0
  });

  const [slideIndex, setSlideIndex] = useState(0);
  const [slideTotal, setSlideTotal] = useState(0);
  const [slideLabel, setSlideLabel] = useState('');
  const [isOverview, setIsOverview] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [isLoadingDeck, setIsLoadingDeck] = useState(false);
  const enteredNativeFullscreenRef = useRef(false);
  const fitTimersRef = useRef<number[]>([]);
  const screenRectRef = useRef<DOMRect | null>(null);
  const leftWallRef = useRef<HTMLElement | null>(null);
  const rightWallRef = useRef<HTMLElement | null>(null);
  const mobileRackRef = useRef<HTMLElement | null>(null);

  const scheduleFitCommands = useCallback(
    (delays: number[], sendCmd: (payload: Record<string, unknown>) => void) => {
      for (const id of fitTimersRef.current) {
        window.clearTimeout(id);
      }
      fitTimersRef.current = delays.map((ms) =>
        window.setTimeout(() => {
          sendCmd({ cmd: 'fit' });
        }, ms)
      );
    },
    []
  );

  const deckBySlot = useMemo(() => {
    const map = new Map<RoadshowSlotPosition, RoadshowDeck>();
    for (const deck of ROADSHOW_DECKS) {
      map.set(deck.slot, deck);
    }
    return map;
  }, []);

  const activeDeck = useMemo(
    () => (activeDeckId ? ROADSHOW_DECKS.find((item) => item.id === activeDeckId) ?? null : null),
    [activeDeckId]
  );

  const leftSlots = useMemo(() => ROADSHOW_WALL_SLOTS.filter((slot) => slot.side === 'left'), []);
  const rightSlots = useMemo(() => ROADSHOW_WALL_SLOTS.filter((slot) => slot.side === 'right'), []);

  const setAmbient = useCallback((rgb: readonly [number, number, number], opacity = 0.34) => {
    const el = shellRef.current;
    if (!el) return;
    el.style.setProperty('--rs-amb-r', String(rgb[0]));
    el.style.setProperty('--rs-amb-g', String(rgb[1]));
    el.style.setProperty('--rs-amb-b', String(rgb[2]));
    el.style.setProperty('--rs-amb-op', String(opacity));
  }, []);

  const drawStageMirror = useCallback((rgb: readonly [number, number, number], brightness = 0.56) => {
    const canvas = mirrorCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const [r, g, b] = rgb;
    const base = ctx.createLinearGradient(0, 0, w, 0);
    base.addColorStop(0.06, `rgba(${r},${g},${b},0.05)`);
    base.addColorStop(0.22, `rgba(${r},${g},${b},${brightness})`);
    base.addColorStop(0.5, `rgba(255,255,255,${Math.min(0.82, brightness + 0.12)})`);
    base.addColorStop(0.78, `rgba(${r},${g},${b},${brightness})`);
    base.addColorStop(0.94, `rgba(${r},${g},${b},0.05)`);
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, w, h);

    [0.24, 0.5, 0.76].forEach((cx) => {
      const grad = ctx.createRadialGradient(w * cx, h * 0.48, 2, w * cx, h * 0.52, w * 0.17);
      grad.addColorStop(0, `rgba(255,255,255,${Math.min(0.55, brightness * 0.72)})`);
      grad.addColorStop(0.45, `rgba(${r},${g},${b},${brightness * 0.58})`);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    });
  }, []);

  const sendDeckCommand = useCallback((payload: Record<string, unknown>) => {
    const targetOrigin =
      typeof window !== 'undefined' && window.location.origin && window.location.origin !== 'null'
        ? window.location.origin
        : null;
    if (!targetOrigin) return;
    iframeRef.current?.contentWindow?.postMessage({ type: 'ROADSHOW_HOST_CMD', ...payload }, targetOrigin);
  }, []);

  const exitNativeFullscreen = useCallback(() => {
    const doc = document as Document & {
      webkitFullscreenElement?: Element | null;
      webkitExitFullscreen?: () => Promise<void> | void;
    };
    if (doc.fullscreenElement || doc.webkitFullscreenElement) {
      Promise.resolve(doc.exitFullscreen?.() ?? doc.webkitExitFullscreen?.()).catch(() => {});
    }
    enteredNativeFullscreenRef.current = false;
  }, []);

  const enterFullscreen = useCallback(() => {
    setIsFocused(true);
    const el = screenRef.current as (HTMLDivElement & {
      webkitRequestFullscreen?: () => Promise<void> | void;
    }) | null;
    if (el) {
      const req = el.requestFullscreen?.bind(el) ?? el.webkitRequestFullscreen?.bind(el);
      if (req) {
        Promise.resolve(req())
          .then(() => {
            const doc = document as Document & { webkitFullscreenElement?: Element | null };
            enteredNativeFullscreenRef.current = Boolean(doc.fullscreenElement || doc.webkitFullscreenElement);
          })
          .catch(() => {
            enteredNativeFullscreenRef.current = false;
          });
      }
    }
    scheduleFitCommands([80, 360], sendDeckCommand);
  }, [scheduleFitCommands, sendDeckCommand]);

  const exitFullscreen = useCallback(() => {
    setIsFocused(false);
    exitNativeFullscreen();
    scheduleFitCommands([80, 360], sendDeckCommand);
  }, [exitNativeFullscreen, scheduleFitCommands, sendDeckCommand]);

  const ejectDeck = useCallback(() => {
    if (loadTimerRef.current !== null) {
      window.clearTimeout(loadTimerRef.current);
      loadTimerRef.current = null;
    }
    exitNativeFullscreen();
    setActiveDeckId(null);
    setSlideIndex(0);
    setSlideTotal(0);
    setSlideLabel('');
    setIsOverview(false);
    setIsFocused(false);
    setIsLoadingDeck(false);
    setAmbient(STANDBY_SCENE_META.ambientRgb, STANDBY_SCENE_META.ambientOpacity);
  }, [exitNativeFullscreen, setAmbient]);

  const loadDeck = useCallback(
    (deck: RoadshowDeck) => {
      if (loadTimerRef.current !== null) {
        window.clearTimeout(loadTimerRef.current);
      }
      // 取消墙面卡盒按钮焦点，避免全屏/播放时按 Enter 误触发退碟
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
      setActiveDeckId(deck.id);
      setSlideIndex(0);
      setSlideTotal(deck.totalSlides);
      setSlideLabel('');
      setIsOverview(false);
      setIsLoadingDeck(true);
      setAmbient(deck.rgb, 0.38);
      drawStageMirror(deck.rgb, 0.56);

      // 以首个 ROADSHOW_DECK_STATE / onLoad 结束 Loading，此处仅作 1500ms 兜底超时
      loadTimerRef.current = window.setTimeout(() => {
        sendDeckCommand({ cmd: 'fit' });
        setIsLoadingDeck(false);
        loadTimerRef.current = null;
      }, 1500);
    },
    [drawStageMirror, sendDeckCommand, setAmbient]
  );

  const toggleFocus = useCallback(() => {
    if (isFocused) exitFullscreen();
    else enterFullscreen();
  }, [enterFullscreen, exitFullscreen, isFocused]);

  // 全屏模式下将两侧与移动端卡盒架及顶栏标记为 inert，并锁定 html/body/shell 滚动防止 iOS 伪全屏滚动穿透
  useEffect(() => {
    const headerEl = shellRef.current?.querySelector<HTMLElement>('header.header') ?? null;
    const inertTargets = [leftWallRef.current, rightWallRef.current, mobileRackRef.current, headerEl];
    for (const target of inertTargets) {
      if (!target) continue;
      if (isFocused) target.setAttribute('inert', '');
      else target.removeAttribute('inert');
    }
    if (!isFocused) return undefined;
    const releaseScrollLock = acquireBodyScrollLock({ compensateScrollbar: false, lockHtml: true });
    const shellEl = shellRef.current;
    const prevShellOverflow = shellEl?.style.overflow ?? '';
    if (shellEl) shellEl.style.overflow = 'hidden';
    return () => {
      for (const target of inertTargets) {
        target?.removeAttribute('inert');
      }
      if (shellEl) shellEl.style.overflow = prevShellOverflow;
      releaseScrollLock();
    };
  }, [isFocused]);

  // 同步浏览器原生 Fullscreen 退出（如系统 Esc 退出全屏时同步退回演播厅）
  useEffect(() => {
    const handleFullscreenChange = () => {
      const doc = document as Document & { webkitFullscreenElement?: Element | null };
      const activeEl = doc.fullscreenElement ?? doc.webkitFullscreenElement ?? null;
      if (activeEl) {
        enteredNativeFullscreenRef.current = true;
        setIsFocused(true);
      } else if (enteredNativeFullscreenRef.current) {
        enteredNativeFullscreenRef.current = false;
        setIsFocused(false);
      }
      scheduleFitCommands([60], sendDeckCommand);
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
    };
  }, [scheduleFitCommands, sendDeckCommand]);

  // 清理定时器
  useEffect(() => {
    return () => {
      if (loadTimerRef.current !== null) {
        window.clearTimeout(loadTimerRef.current);
      }
      for (const id of fitTimersRef.current) {
        window.clearTimeout(id);
      }
      fitTimersRef.current = [];
    };
  }, []);

  // 监听 HTML PPT iframe 的翻页与明暗主题同步消息（仅接受同源且来自当前 iframe 的消息）
  useEffect(() => {
    const handleMessage = (event: MessageEvent<DeckMessageState | DeckMessageCmd>) => {
      if (event.origin !== window.location.origin || event.source !== iframeRef.current?.contentWindow) return;
      const data = event.data;
      if (!data || typeof data !== 'object') return;

      if (data.type === 'ROADSHOW_DECK_STATE' && activeDeck) {
        if (loadTimerRef.current !== null) {
          window.clearTimeout(loadTimerRef.current);
          loadTimerRef.current = null;
        }
        setIsLoadingDeck(false);
        setSlideIndex(data.index);
        if (data.total > 0) setSlideTotal(data.total);
        setSlideLabel(data.label ?? '');
        setIsOverview(Boolean(data.overview));

        if (data.theme === 'dark') {
          setAmbient(activeDeck.rgb, 0.4);
          drawStageMirror(activeDeck.rgb, 0.56);
        } else if (data.theme === 'mist') {
          setAmbient([198, 214, 238], 0.44);
          drawStageMirror([212, 224, 242], 0.72);
        } else {
          setAmbient([224, 234, 248], 0.48);
          drawStageMirror([236, 242, 250], 0.8);
        }
      } else if (data.type === 'ROADSHOW_DECK_CMD') {
        if (data.cmd === 'toggleFocus') {
          toggleFocus();
        } else if (data.cmd === 'escape') {
          if (isFocused) exitFullscreen();
          else ejectDeck();
        }
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [activeDeck, drawStageMirror, ejectDeck, exitFullscreen, isFocused, setAmbient, toggleFocus]);

  // 键盘快捷键控制（兼容翻页笔 PageDown/PageUp/Home/End / 总览 / 全屏 / 退回）
  useEffect(() => {
    if (!activeDeck) return undefined;

    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        (target.matches('input, textarea, select, [contenteditable="true"]') || target.isContentEditable)
      ) {
        return;
      }
      // 顶栏「关于我的」下拉菜单或移动端导航抽屉打开时，让 Esc 先关闭菜单而不退碟
      if (event.key === 'Escape' && document.querySelector('.nav-dropdown__menu.is-open, .mobile-nav-drawer')) {
        return;
      }

      if (event.key === 'ArrowRight' || event.key === ' ' || event.key === 'PageDown') {
        event.preventDefault();
        sendDeckCommand({ cmd: 'next' });
      } else if (event.key === 'ArrowLeft' || event.key === 'PageUp') {
        event.preventDefault();
        sendDeckCommand({ cmd: 'prev' });
      } else if (event.key === 'Home') {
        event.preventDefault();
        sendDeckCommand({ cmd: 'home' });
      } else if (event.key === 'End') {
        event.preventDefault();
        sendDeckCommand({ cmd: 'end' });
      } else if (event.key === 'g' || event.key === 'G') {
        event.preventDefault();
        sendDeckCommand({ cmd: 'overview' });
      } else if (event.key === 'f' || event.key === 'F') {
        event.preventDefault();
        toggleFocus();
      } else if (event.key === 'Escape') {
        if (isOverview) sendDeckCommand({ cmd: 'overview' });
        else if (isFocused) exitFullscreen();
        else ejectDeck();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeDeck, ejectDeck, exitFullscreen, isFocused, isOverview, sendDeckCommand, toggleFocus]);

  // 仅在待机巨幕可见时绘制。实测负载调整采样密度、像素缓冲和帧率，旋转仍按真实时间推进。
  useEffect(() => {
    if (activeDeckId !== null) return undefined;

    const standbyCanvas = standbyCanvasRef.current;
    const mirrorCanvas = mirrorCanvasRef.current;
    if (!standbyCanvas || !mirrorCanvas) return undefined;

    const sCtx = standbyCanvas.getContext('2d');
    const rCtx = mirrorCanvas.getContext('2d');
    if (!sCtx || !rCtx) return undefined;

    const renderer = createStandbyRenderer();
    const reducedMotion = isSiteReducedMotion();
    const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches;
    const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
    let cssW = 0;
    let cssH = 0;
    let rafId = 0;
    let time = 0;
    let inView = !window.IntersectionObserver;
    let ceiling: 1 | 2 = standbyCeiling(standbyCanvas.clientWidth, isCoarsePointer, navigator.hardwareConcurrency, memory);
    let quality = createStandbyQuality(ceiling);
    let resizePending = true;
    let updateMirror = true;

    const drawFrame = (dt: number) => {
      const inter = interactionRef.current;
      time += dt;

      const dtFactor = dt * 60;
      if (!inter.isDragging) {
        inter.userYawVel *= Math.pow(0.93, dtFactor);
        inter.userYawOffset += inter.userYawVel * dtFactor;
      }
      const pointerLerp = 1 - Math.pow(1 - 0.06, dtFactor);
      inter.smoothPointerX += (inter.pointerNormX - inter.smoothPointerX) * pointerLerp;
      inter.smoothPointerY += (inter.pointerNormY - inter.smoothPointerY) * pointerLerp;

      renderer.draw(ROADSHOW_STANDBY_MODE, {
        ctx: sCtx,
        w: cssW,
        h: cssH,
        time,
        sceneElapsed: time,
        stride: quality.profile.stride,
        userYawOffset: inter.userYawOffset,
        smoothPointerX: inter.smoothPointerX,
        smoothPointerY: inter.smoothPointerY
      });

      // 地面只显示模糊倒影，隔帧复制即可。激活和调整尺寸后的首帧总是刷新。
      const refresh = updateMirror;
      updateMirror = !updateMirror;
      if (!refresh) return;
      const rw = mirrorCanvas.width;
      const rh = mirrorCanvas.height;
      rCtx.clearRect(0, 0, rw, rh);
      rCtx.save();
      rCtx.translate(0, rh);
      rCtx.scale(1, -1);
      rCtx.drawImage(
        standbyCanvas,
        0,
        standbyCanvas.height * 0.44,
        standbyCanvas.width,
        standbyCanvas.height * 0.56,
        rw * 0.07,
        0,
        rw * 0.86,
        rh * 1.08
      );
      rCtx.restore();
    };

    const resizeBuffers = () => {
      const { maxDpr, maxWidth, name } = quality.profile;
      const dpr = Math.min(window.devicePixelRatio || 1, maxDpr, maxWidth / cssW);
      const width = Math.max(1, Math.round(cssW * dpr));
      const height = Math.max(1, Math.round(cssH * dpr));
      if (standbyCanvas.width !== width) standbyCanvas.width = width;
      if (standbyCanvas.height !== height) standbyCanvas.height = height;
      sCtx.setTransform(width / cssW, 0, 0, height / cssH, 0, 0);
      standbyCanvas.dataset.quality = name;
      if (mirrorCanvas.width !== 480) mirrorCanvas.width = 480;
      if (mirrorCanvas.height !== 48) mirrorCanvas.height = 48;
      updateMirror = true;
      resizePending = false;
    };

    const canDraw = () => inView && !document.hidden && cssW > 0 && cssH > 0;
    const loop = (now: number) => {
      rafId = 0;
      if (!canDraw()) return;
      const dt = quality.begin(now);
      if (dt > 0) {
        if (resizePending) resizeBuffers();
        const started = performance.now();
        drawFrame(dt);
        if (quality.finish(performance.now() - started)) resizePending = true;
      }
      rafId = window.requestAnimationFrame(loop);
    };

    const syncPlayback = () => {
      if (!canDraw()) {
        if (rafId) window.cancelAnimationFrame(rafId);
        rafId = 0;
        quality.reset();
      } else if (reducedMotion) {
        if (resizePending) resizeBuffers();
        drawFrame(0);
      } else if (!rafId) {
        updateMirror = true;
        rafId = window.requestAnimationFrame(loop);
      }
    };

    const handleResize = () => {
      const rect = standbyCanvas.getBoundingClientRect();
      screenRectRef.current = screenRef.current?.getBoundingClientRect() ?? rect;
      cssW = Math.round(rect.width);
      cssH = Math.round(rect.height);
      const limit = standbyCeiling(cssW, isCoarsePointer, navigator.hardwareConcurrency, memory);
      if (limit !== ceiling) {
        ceiling = limit;
        quality = createStandbyQuality(ceiling);
      }
      resizePending = true;
      syncPlayback();
    };

    const resizeObserver = window.ResizeObserver && new ResizeObserver(handleResize);
    const visibilityObserver = window.IntersectionObserver && new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      syncPlayback();
    });
    handleResize();
    resizeObserver?.observe(standbyCanvas);
    visibilityObserver?.observe(standbyCanvas);
    window.addEventListener('resize', handleResize);
    document.addEventListener('visibilitychange', syncPlayback);
    return () => {
      resizeObserver?.disconnect();
      visibilityObserver?.disconnect();
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', syncPlayback);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [activeDeckId]);

  const handleScreenPointerDown = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      if (activeDeckId !== null) return;
      screenRectRef.current = screenRef.current?.getBoundingClientRect() ?? null;
      interactionRef.current.isDragging = true;
      interactionRef.current.lastPointerX = event.clientX;
      try {
        event.currentTarget.setPointerCapture(event.pointerId);
      } catch {
        // 忽略个别触摸设备不支持 pointer capture 的情况
      }
    },
    [activeDeckId]
  );

  const handleScreenPointerMove = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      if (activeDeckId !== null) return;
      const rect = screenRectRef.current ?? screenRef.current?.getBoundingClientRect() ?? null;
      if (rect && rect.width > 0 && rect.height > 0) {
        screenRectRef.current = rect;
        interactionRef.current.pointerNormX = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
        interactionRef.current.pointerNormY = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
      }
      if (interactionRef.current.isDragging) {
        const dx = event.clientX - interactionRef.current.lastPointerX;
        interactionRef.current.lastPointerX = event.clientX;
        interactionRef.current.userYawVel = dx * 0.0085;
        interactionRef.current.userYawOffset += interactionRef.current.userYawVel;
      }
    },
    [activeDeckId]
  );

  const handleScreenPointerEnd = useCallback(() => {
    interactionRef.current.isDragging = false;
  }, []);

  const handleScreenPointerLeave = useCallback(() => {
    interactionRef.current.isDragging = false;
    interactionRef.current.pointerNormX = 0;
    interactionRef.current.pointerNormY = 0;
  }, []);

  const hasDecks = ROADSHOW_DECKS.length > 0;
  const formattedCurrent = String(slideIndex + 1).padStart(2, '0');
  const formattedTotal = String(Math.max(1, slideTotal)).padStart(2, '0');

  const pillText = activeDeck
    ? `正在放映：${activeDeck.title}（${formattedCurrent}/${formattedTotal}${slideLabel ? ` · ${slideLabel}` : ''}）`
    : hasDecks
      ? '从两侧任选一盒，点击即刻放映'
      : '演播厅已就绪 · 路演片库陆续上架中';

  const renderWallLedge = (slot: (typeof ROADSHOW_WALL_SLOTS)[number]) => {
    const deck = deckBySlot.get(slot.position);
    const isPlayingThis = Boolean(deck && activeDeckId === deck.id);

    const style = deck
      ? ({
          '--case-accent': deck.accent,
          '--case-top-hi': deck.accentHi,
          '--case-spine': deck.spineColor,
          '--case-rgb': `${deck.rgb[0]}, ${deck.rgb[1]}, ${deck.rgb[2]}`
        } as React.CSSProperties)
      : ({
          '--case-accent': '#2997ff',
          '--case-top-hi': '#5ac8fa',
          '--case-rgb': '41, 151, 255'
        } as React.CSSProperties);

    return (
      <div
        key={slot.position}
        className={`roadshow-ledge${isPlayingThis ? ' is-playing' : ''}`}
        style={style}
      >
        <div className="roadshow-ledge__glow" aria-hidden="true" />
        <div className="roadshow-ledge__backplate" aria-hidden="true">
          <span className="roadshow-ledge__pin roadshow-ledge__pin--l" />
          <span className="roadshow-ledge__pin roadshow-ledge__pin--r" />
        </div>

        {deck ? (
          <>
            <button
              type="button"
              className="roadshow-case-btn"
              aria-label={isPlayingThis ? `放回《${deck.title}》` : `取出并放映《${deck.title}》`}
              onClick={() => (isPlayingThis ? ejectDeck() : loadDeck(deck))}
            >
              <div className="roadshow-case">
                <div className="roadshow-case__header">
                  <span>{deck.tag}</span>
                  <span>{slot.slotCode}</span>
                </div>
                <div
                  className="roadshow-case__art"
                  style={{ '--art-bg': createDeckArtFallback(deck) } as React.CSSProperties}
                >
                  <div className="roadshow-case__main">
                    <div className="roadshow-case__title">{deck.coverTitle}</div>
                    <div className="roadshow-case__sub">{deck.coverSubtitle}</div>
                  </div>
                </div>
              </div>
            </button>
            <span className="roadshow-in-deck-tag" aria-hidden="true">
              放映中 · 点此放回
            </span>
          </>
        ) : (
          <div className={`roadshow-empty-slot${slot.showTourDot ? ' roadshow-empty-slot--tour' : ''}`}>
            {slot.showTourDot ? <span className="roadshow-empty-slot__dot" aria-hidden="true" /> : null}
            <span>{slot.emptyLabel ?? `SLOT ${slot.slotCode}`}</span>
          </div>
        )}

        <div className="roadshow-ledge__lip" aria-hidden="true" />
      </div>
    );
  };

  const initialShellStyle = {
    '--rs-amb-r': String(STANDBY_SCENE_META.ambientRgb[0]),
    '--rs-amb-g': String(STANDBY_SCENE_META.ambientRgb[1]),
    '--rs-amb-b': String(STANDBY_SCENE_META.ambientRgb[2]),
    '--rs-amb-op': String(STANDBY_SCENE_META.ambientOpacity)
  } as React.CSSProperties;

  return (
    <div ref={shellRef} className="roadshow-shell" data-surface="dark" style={initialShellStyle}>
      <SiteHeader activeKey="about" surface="dark" />

      <h1 className="sr-only">路演大厅 · 刘同学的产品与 AI 实战演播厅</h1>

      <main className={`roadshow-viewport${isFocused ? ' is-focus' : ''}`} aria-label="路演大厅暗场演播厅">
        <div
          className="roadshow-wing-backdrop"
          style={{ backgroundImage: `url(${auditoriumKeynoteImg})` }}
          aria-hidden="true"
        />

        <div className={`roadshow-camera-rig${activeDeck ? ' is-playing' : ''}`}>
          <img
            className="roadshow-photo"
            src={auditoriumKeynoteImg}
            alt="极夜 Keynote 暗场演播厅"
            draggable={false}
          />
          <div className="roadshow-ambient" aria-hidden="true" />

          {/* 顶部白色悬浮状态胶囊 */}
          <div className={`roadshow-pill${hasDecks ? ' has-action' : ''}`}>
            <span className="roadshow-pill__text">
              {activeDeck ? (
                pillText
              ) : hasDecks ? (
                <>
                  <span className="roadshow-pill__hint--desktop">从两侧任选一盒，点击即刻放映</span>
                  <span className="roadshow-pill__hint--mobile">从下方任选一盒，点击即刻放映</span>
                </>
              ) : (
                pillText
              )}
            </span>
            {hasDecks ? (
              <button
                type="button"
                className="roadshow-pill__btn"
                aria-label={activeDeck ? (isFocused ? '退出全屏' : '全屏观看') : '立即开始放映'}
                onClick={() => {
                  if (activeDeck) toggleFocus();
                  else if (ROADSHOW_DECKS[0]) loadDeck(ROADSHOW_DECKS[0]);
                }}
              >
                →
              </button>
            ) : null}
          </div>

          {/* 正中巨幕：待机 3D 粒子光雕（圣诞树 / 粒子地球·杭州 / 粒子光环） / 放映 HTML PPT */}
          <div
            ref={screenRef}
            className={`roadshow-screen${activeDeck ? ' is-playing' : ''}`}
            onPointerDown={handleScreenPointerDown}
            onPointerMove={handleScreenPointerMove}
            onPointerUp={handleScreenPointerEnd}
            onPointerCancel={handleScreenPointerEnd}
            onPointerLeave={handleScreenPointerLeave}
          >
            <canvas ref={standbyCanvasRef} className="roadshow-standby-canvas" aria-hidden="true" />

            <div className="roadshow-reg-dots" aria-hidden="true">
              <span className="roadshow-reg-dot roadshow-reg-dot--tl" />
              <span className="roadshow-reg-dot roadshow-reg-dot--tr" />
              <span className="roadshow-reg-dot roadshow-reg-dot--bl" />
              <span className="roadshow-reg-dot roadshow-reg-dot--br" />
            </div>

            <div className="roadshow-deck-layer">
              {activeDeck ? (
                <iframe
                  ref={iframeRef}
                  className="roadshow-deck-frame"
                  src={activeDeck.deckUrl}
                  title={activeDeck.title}
                  allow="fullscreen; clipboard-write"
                  allowFullScreen
                  onLoad={() => {
                    sendDeckCommand({ cmd: 'fit' });
                    if (loadTimerRef.current !== null) {
                      window.clearTimeout(loadTimerRef.current);
                      loadTimerRef.current = null;
                    }
                    setIsLoadingDeck(false);
                  }}
                />
              ) : null}
            </div>

            <div className={`roadshow-loader${isLoadingDeck ? ' is-on' : ''}`} aria-hidden={!isLoadingDeck}>
              <span className="roadshow-loader__ring" />
              <span className="roadshow-loader__msg">
                {activeDeck ? `LOADING ${activeDeck.code} …` : 'LOADING …'}
              </span>
            </div>

            {activeDeck && isFocused ? (
              <div className="roadshow-rotate-hint" aria-hidden="true">
                左右滑屏翻页 · 横屏观看更清晰
              </div>
            ) : null}

            {activeDeck ? (
              <div className="roadshow-controls" role="toolbar" aria-label="幻灯片放映控制">
                <button
                  type="button"
                  className="roadshow-ctrl-btn"
                  disabled={slideIndex <= 0}
                  onClick={() => sendDeckCommand({ cmd: 'prev' })}
                >
                  ‹ 上一页
                </button>
                <span className="roadshow-ctrl-page">
                  {formattedCurrent} / {formattedTotal}
                </span>
                <button
                  type="button"
                  className="roadshow-ctrl-btn"
                  disabled={slideTotal > 0 && slideIndex >= slideTotal - 1}
                  onClick={() => sendDeckCommand({ cmd: 'next' })}
                >
                  下一页 ›
                </button>
                <span className="roadshow-ctrl-sep" aria-hidden="true" />
                <button
                  type="button"
                  className={`roadshow-ctrl-btn${isOverview ? ' is-on' : ''}`}
                  onClick={() => sendDeckCommand({ cmd: 'overview' })}
                >
                  总览 (G)
                </button>
                <button
                  type="button"
                  className="roadshow-ctrl-btn roadshow-ctrl-btn--primary"
                  onClick={toggleFocus}
                >
                  {isFocused ? '退出全屏' : '全屏观看'}
                </button>
                <button type="button" className="roadshow-ctrl-btn" onClick={ejectDeck}>
                  放回货架
                </button>
              </div>
            ) : null}
          </div>

          {/* 黑镜舞台 1:1 实时镜像倒影 */}
          <div className="roadshow-mirror-zone" aria-hidden="true">
            <canvas ref={mirrorCanvasRef} className="roadshow-mirror-canvas" />
          </div>
          <div className="roadshow-stage-glint" aria-hidden="true" />

          {/* 左暗墙 2 层透明亚克力壁挂卡盒架 */}
          <aside ref={leftWallRef} className="roadshow-acrylic-wall roadshow-acrylic-wall--left" aria-label="左侧路演透明亚克力架">
            {leftSlots.map(renderWallLedge)}
          </aside>

          {/* 右暗墙 2 层透明亚克力壁挂卡盒架（含右下「下一站 — 杭州」） */}
          <aside ref={rightWallRef} className="roadshow-acrylic-wall roadshow-acrylic-wall--right" aria-label="右侧路演透明亚克力架">
            {rightSlots.map(renderWallLedge)}
          </aside>
        </div>

        {/* 移动端非全屏专属放映控制条（位于银幕下方，彻底避免被银幕裁切） */}
        {activeDeck && !isFocused ? (
          <div className="roadshow-mobile-controls" role="toolbar" aria-label="移动端幻灯片放映控制">
            <div className="roadshow-mobile-controls__row">
              <button
                type="button"
                className="roadshow-mobile-ctrl-btn"
                disabled={slideIndex <= 0}
                onClick={() => sendDeckCommand({ cmd: 'prev' })}
              >
                ‹ 上一页
              </button>
              <span className="roadshow-mobile-ctrl-page">
                {formattedCurrent} / {formattedTotal}
              </span>
              <button
                type="button"
                className="roadshow-mobile-ctrl-btn"
                disabled={slideTotal > 0 && slideIndex >= slideTotal - 1}
                onClick={() => sendDeckCommand({ cmd: 'next' })}
              >
                下一页 ›
              </button>
            </div>
            <div className="roadshow-mobile-controls__row">
              <button
                type="button"
                className={`roadshow-mobile-ctrl-btn${isOverview ? ' is-on' : ''}`}
                onClick={() => sendDeckCommand({ cmd: 'overview' })}
              >
                总览
              </button>
              <button
                type="button"
                className="roadshow-mobile-ctrl-btn roadshow-mobile-ctrl-btn--primary"
                onClick={toggleFocus}
              >
                全屏观看
              </button>
              <button type="button" className="roadshow-mobile-ctrl-btn" onClick={ejectDeck}>
                放回货架
              </button>
            </div>
          </div>
        ) : null}

        {/* 移动端透明亚克力展位栅格 */}
        <section ref={mobileRackRef} className="roadshow-mobile-rack" aria-label="路演展位">
          {ROADSHOW_WALL_SLOTS.map((slot) => {
            const deck = deckBySlot.get(slot.position);
            if (deck) {
              const isPlayingThis = activeDeckId === deck.id;
              return (
                <button
                  key={slot.position}
                  type="button"
                  className="roadshow-mobile-slot roadshow-mobile-slot--btn"
                  style={{ '--case-accent': deck.accent } as React.CSSProperties}
                  onClick={() => (isPlayingThis ? ejectDeck() : loadDeck(deck))}
                >
                  <span className="roadshow-mobile-slot__title">{deck.coverTitle.replace(/\n/g, ' ')}</span>
                  <span className="roadshow-mobile-slot__sub">
                    {isPlayingThis ? '正在放映 · 点此放回' : deck.coverSubtitle}
                  </span>
                </button>
              );
            }
            return (
              <div key={slot.position} className="roadshow-mobile-slot">
                {slot.showTourDot ? (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#f5f5f7', fontWeight: 600 }}>
                    <span className="roadshow-empty-slot__dot" aria-hidden="true" />
                    {slot.emptyLabel}
                  </span>
                ) : (
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, opacity: 0.45 }}>
                    SLOT {slot.slotCode}
                  </span>
                )}
              </div>
            );
          })}
        </section>
      </main>
    </div>
  );
}
