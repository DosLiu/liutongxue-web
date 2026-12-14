import { ChangeEvent, FormEvent, KeyboardEvent, useEffect, useMemo, useRef, useState } from 'react';
import { m } from 'motion/react';
import { FIGURE_CHAT_HISTORY_LIMIT } from '../../../api/_lib/figure-chat-limits.js';
import steveJobsAvatar from '../../assets/figures/steve-jobs.webp';
import elonMuskAvatar from '../../assets/figures/elon-musk.webp';
import zhangYimingAvatar from '../../assets/figures/zhang-yiming.webp';
import johnVonNeumannAvatar from '../../assets/figures/john-von-neumann.webp';
import alanTuringAvatar from '../../assets/figures/alan-turing.webp';
import liuDongshengAvatar from '../../assets/figures/liu-dongsheng.webp';
import { APPLE_REDUCED_TRANSITION, APPLE_SPRING_DEFAULT, useSiteReducedMotion } from '../../motion';
import { sitePaths } from '../../site';
import EmailLoginModal from '../email-auth/EmailLoginModal';
import { useEmailAuth } from '../email-auth/useEmailAuth';
import {
  createFigureChatLocalFallback,
  createFigureChatMessageId,
  FIGURE_CHAT_DIGITAL_HUMAN_HEALTHCHECK_TIMEOUT_MS,
  FIGURE_CHAT_HEALTHCHECK_TIMEOUT_MS,
  FIGURE_CHAT_INPUT_MAX_LENGTH,
  FIGURE_CHAT_REQUEST_TIMEOUT_MS,
  getFigureChatDeveloperUnlimited,
  getFigureChatInitialRemaining,
  getFigureChatQuotaText,
  getFigureChatStatusMeta,
  normalizeAssistantReply,
  normalizeUserInput,
  setFigureChatStoredRemaining
} from './client';
import { canUseFigureChatStaticFallback, getFigureChatApiUrl } from './runtime';
import { type FigureChatQuota } from './core';
import { isStaticChatResponse, requestFigureChat, requestFigureChatHealth } from './request';
import {
  type FigureChatConfig,
  type FigureChatId,
  resolveFigureChatServiceStatus,
  type FigureChatRole,
  type FigureChatServiceStatus
} from './shared';
import './FigureChatPage.css';

const GUEST_QUOTA_REFRESH_RETRY_MS = 15000;

type ChatMessage = {
  id: string;
  role: FigureChatRole;
  content: string;
};

type FigurePresentationMeta = {
  avatarSrc?: string;
  avatarPosition?: string;
  avatarOrigin?: string;
  avatarScale?: number;
  monogram: string;
  openingLine?: string;
  starterPrompts: readonly string[];
};

const FIGURE_PRESENTATION_META: Record<FigureChatId, FigurePresentationMeta> = {
  'liu-dongsheng': {
    avatarSrc: liuDongshengAvatar,
    avatarPosition: '50% 50%',
    monogram: '刘',
    starterPrompts: [
      '你是怎么用 AI 0 手写代码交付网站的？',
      '多智能体协作里最容易踩的坑是什么？',
      '介绍一下你的工作方法和核心经历'
    ]
  },
  'steve-jobs': {
    avatarSrc: steveJobsAvatar,
    avatarPosition: '50% 22%',
    monogram: 'SJ',
    openingLine: '把你的产品问题说清楚。我们从最该删掉的东西开始聊。',
    starterPrompts: [
      '功能越来越多，怎么判断该砍掉哪些？',
      '怎么让一款工具在第一眼就显得极简好用？',
      '小团队怎么做出让人记住的产品？'
    ]
  },
  'elon-musk': {
    avatarSrc: elonMuskAvatar,
    avatarPosition: '50% 18%',
    monogram: 'EM',
    openingLine: '直接给问题和约束条件。我们按第一性原理把这件事拆到底。',
    starterPrompts: [
      '用第一性原理拆解：个人做 AI 产品怎么破局？',
      '工程推进太慢，如何把交付周期压缩一半？',
      '怎么判断一个技术方向值不值得长期投入？'
    ]
  },
  'zhang-yiming': {
    avatarSrc: zhangYimingAvatar,
    avatarPosition: '48% 26%',
    avatarOrigin: '48% 26%',
    avatarScale: 1.62,
    monogram: 'ZY',
    openingLine: '把背景、目标和关键数据说一下，我们一起冷静拆解问题。',
    starterPrompts: [
      '早期产品没流量，怎么冷启动更有效？',
      '怎么避免团队陷入低效忙碌和局部最优？',
      '做长期产品决策时如何平衡直觉和数据？'
    ]
  },
  'john-von-neumann': {
    avatarSrc: johnVonNeumannAvatar,
    avatarPosition: '50% 20%',
    monogram: 'VN',
    openingLine: '把参与方、约束条件和目标说清楚，我们先给问题做快速分类与博弈推演。',
    starterPrompts: [
      '竞争对手发起价格战，用博弈论帮我推演最优反制与均衡点',
      '我们的数据和 AI 工作流延迟偏高，怎么按计算架构定位瓶颈？',
      '面对信息不全的多方合作谈判，怎么用数学结构评估风险？'
    ]
  },
  'alan-turing': {
    avatarSrc: alanTuringAvatar,
    avatarPosition: '50% 20%',
    monogram: 'AT',
    openingLine: '先把问题形式化：输入、输出与边界条件是什么？我们一步步分解并找反例。',
    starterPrompts: [
      '帮我把一个模糊的 AI 自动化需求拆成最小可计算模型与状态机',
      '从攻击者视角审视一套系统方案，最薄弱的边界和漏洞在哪？',
      '怎么判断一个复杂 AI 目标是“困难但可解”还是“原理上不可解”？'
    ]
  }
};

export default function FigureChatPage({ config }: { config: FigureChatConfig }) {
  const apiUrl = getFigureChatApiUrl();
  const allowStaticFallback = canUseFigureChatStaticFallback(apiUrl);
  const isDigitalHuman = config.id === 'liu-dongsheng';
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isDeveloperUnlimited] = useState(() => getFigureChatDeveloperUnlimited(config));
  const [serverQuota, setServerQuota] = useState<FigureChatQuota>();
  const [localRemaining, setLocalRemaining] = useState<number | null>(() => apiUrl ? null : getFigureChatInitialRemaining(config));
  const [shouldCheckService, setShouldCheckService] = useState(Boolean(apiUrl));
  const [healthRefreshTick, setHealthRefreshTick] = useState(0);
  const [isSending, setIsSending] = useState(false);
  const [serviceStatus, setServiceStatus] = useState<FigureChatServiceStatus>(apiUrl ? 'checking' : 'offline');
  const [hasModelReply, setHasModelReply] = useState(false);
  const [error, setError] = useState('');
  const [statusNotice, setStatusNotice] = useState('');
  const [isStreamScrolled, setIsStreamScrolled] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isAccountMenuOpen, setIsAccountMenuOpen] = useState(false);
  const accountMenuRef = useRef<HTMLDivElement | null>(null);
  const accountBtnRef = useRef<HTMLButtonElement | null>(null);
  const auth = useEmailAuth();
  const chatAppRef = useRef<HTMLDivElement | null>(null);
  const chatStreamRef = useRef<HTMLElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const healthCheckRef = useRef<AbortController | null>(null);
  const chatRequestRef = useRef<AbortController | null>(null);
  const chatTimeoutRef = useRef<number | undefined>(undefined);
  const requestCountRef = useRef(0);
  const sendingRef = useRef(false);
  const hasServerQuotaRef = useRef(false);
  const shouldReduceMotion = useSiteReducedMotion();
  const activeServerQuota =
    serverQuota ?? (auth.authenticated && auth.quota ? auth.quota : undefined);
  hasServerQuotaRef.current = Boolean(activeServerQuota);
  const quotaScope = activeServerQuota?.scope ?? 'device';
  const quotaMode = activeServerQuota?.mode ?? 'device';
  const quotaLimit = activeServerQuota && activeServerQuota.limit > 0 ? activeServerQuota.limit : config.freeLimit;
  const remaining = activeServerQuota ? activeServerQuota.remaining ?? null : localRemaining;
  const quotaResetAt = Date.parse(activeServerQuota?.resetAt ?? '');
  const normalizedInput = useMemo(() => normalizeUserInput(input), [input]);
  const isQuotaExhausted = !isDeveloperUnlimited && remaining !== null && remaining <= 0;
  const canSend = normalizedInput.length > 0 && !isQuotaExhausted && !isSending;
  const quotaText = getFigureChatQuotaText(config, isDeveloperUnlimited, remaining, quotaLimit, quotaScope, quotaMode);
  const compactQuotaText = isDeveloperUnlimited
    ? '不限'
    : remaining !== null
      ? `${remaining}/${quotaLimit}`
      : `—/${quotaLimit}`;
  const statusMeta = getFigureChatStatusMeta(serviceStatus);
  const quotaExhaustedText = quotaScope === 'account'
    ? '今日对话次数已用完'
    : quotaMode === 'daily' ? '今日体验次数已用完，北京时间 0 点恢复' : '免费体验次数已用完';
  const presentation = FIGURE_PRESENTATION_META[config.id];
  const statusDisplayLabel = serviceStatus === 'api' && !hasModelReply
    ? config.id === 'liu-dongsheng' ? '资料已连接' : '服务已配置'
    : statusMeta.label;

  useEffect(() => {
    if (serverQuota) auth.syncQuota(serverQuota);
  }, [auth.syncQuota, serverQuota]);

  useEffect(() => {
    if (auth.authenticated && auth.quota) {
      setServerQuota(auth.quota);
    }
  }, [auth.authenticated, auth.quota]);

  useEffect(() => {
    return () => {
      if (chatTimeoutRef.current !== undefined) {
        window.clearTimeout(chatTimeoutRef.current);
        chatTimeoutRef.current = undefined;
      }
      chatRequestRef.current?.abort();
      chatRequestRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!isAccountMenuOpen) return undefined;
    const handlePointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && accountMenuRef.current?.contains(event.target)) return;
      setIsAccountMenuOpen(false);
    };
    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsAccountMenuOpen(false);
        accountBtnRef.current?.focus();
      }
    };
    window.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isAccountMenuOpen]);

  const handleAuthLogout = async () => {
    setIsAccountMenuOpen(false);
    await auth.logout();
    setServerQuota(undefined);
    setError('');
    setShouldCheckService(true);
    setHealthRefreshTick((tick) => tick + 1);
  };

  const scrollStreamToBottom = (behavior: ScrollBehavior) => {
    const stream = chatStreamRef.current;
    if (!stream) return;
    stream.scrollTo({ top: stream.scrollHeight, behavior });
  };

  useEffect(() => {
    if (typeof window !== 'undefined' && window.matchMedia('(pointer: fine)').matches) {
      textareaRef.current?.focus();
    }
  }, []);

  // 同步 iOS Safari / 微信 WKWebView 软键盘弹起时的可视视口高度，防止顶栏被顶飞、消息被键盘遮挡
  useEffect(() => {
    if (typeof window === 'undefined' || !window.visualViewport) return undefined;
    const vv = window.visualViewport;
    let prevHeight = vv.height;

    const syncViewport = () => {
      const app = chatAppRef.current;
      if (!app) return;
      const isPinchZoomed = (vv.scale ?? 1) > 1.02;
      const keyboardLikelyOpen = !isPinchZoomed && (window.innerHeight - vv.height > 110 || vv.offsetTop > 0);
      if (keyboardLikelyOpen) {
        app.style.setProperty('--chat-vvh', `${Math.round(vv.height)}px`);
        app.style.transform = vv.offsetTop > 0 ? `translateY(${Math.round(vv.offsetTop)}px)` : '';
      } else {
        app.style.removeProperty('--chat-vvh');
        app.style.transform = '';
      }
      if (vv.height < prevHeight - 60) {
        window.requestAnimationFrame(() => scrollStreamToBottom('auto'));
      }
      prevHeight = vv.height;
    };

    vv.addEventListener('resize', syncViewport);
    vv.addEventListener('scroll', syncViewport);
    return () => {
      vv.removeEventListener('resize', syncViewport);
      vv.removeEventListener('scroll', syncViewport);
      const app = chatAppRef.current;
      if (app) {
        app.style.removeProperty('--chat-vvh');
        app.style.transform = '';
      }
    };
  }, []);

  useEffect(() => {
    if (messages.length === 0 && !isSending) {
      if (chatStreamRef.current) {
        chatStreamRef.current.scrollTop = 0;
      }
      return;
    }
    scrollStreamToBottom(shouldReduceMotion ? 'auto' : 'smooth');
  }, [messages, isSending, shouldReduceMotion]);

  // 自动调整胶囊内输入框高度（单行起步，最多约 6 行，随文字增减与窗口缩放实时变化）
  useEffect(() => {
    const syncHeight = () => {
      const el = textareaRef.current;
      if (!el) return;
      el.style.height = 'auto';
      const maxHeight = 160;
      const nextHeight = Math.min(el.scrollHeight, maxHeight);
      el.style.height = `${nextHeight}px`;
      el.style.overflowY = el.scrollHeight > maxHeight ? 'auto' : 'hidden';
    };
    syncHeight();
    window.addEventListener('resize', syncHeight);
    return () => window.removeEventListener('resize', syncHeight);
  }, [input]);

  useEffect(() => {
    if (!apiUrl || (!shouldCheckService && !Number.isFinite(quotaResetAt))) return;

    let cancelled = false;
    let timerId: number | undefined;
    let pending: AbortController | null = null;

    const scheduleRefresh = (delay: number) => {
      window.clearTimeout(timerId);
      timerId = window.setTimeout(() => void refresh(), delay);
    };

    const refresh = async () => {
      if (cancelled || pending || document.visibilityState === 'hidden' || !navigator.onLine) return;
      if (sendingRef.current) {
        scheduleRefresh(1000);
        return;
      }

      const requestCount = requestCountRef.current;
      const controller = new AbortController();
      pending = healthCheckRef.current = controller;
      const checkDigitalHuman = shouldCheckService && isDigitalHuman;
      const healthcheckTimeout = checkDigitalHuman ? FIGURE_CHAT_DIGITAL_HUMAN_HEALTHCHECK_TIMEOUT_MS : FIGURE_CHAT_HEALTHCHECK_TIMEOUT_MS;
      const timeoutId = window.setTimeout(() => controller.abort(), healthcheckTimeout);
      const isCurrent = () => !cancelled && requestCount === requestCountRef.current;

      try {
        const healthUrl = new URL(apiUrl, window.location.href);
        if (checkDigitalHuman) healthUrl.searchParams.set('figureId', config.id);
        const payload = await requestFigureChatHealth(healthUrl.toString(), controller.signal, allowStaticFallback);
        if (!isCurrent()) return;

        const quota = payload?.quota;
        if (!shouldCheckService) {
          const resetAt = Date.parse(quota?.resetAt ?? '');
          if (quota?.enforced && (quota.scope !== quotaScope || resetAt > Math.max(Date.now(), quotaResetAt))) {
            setServerQuota(quota);
            setError('');
            return;
          }
          scheduleRefresh(GUEST_QUOTA_REFRESH_RETRY_MS);
          return;
        }

        if (!payload && hasServerQuotaRef.current) throw new Error('Missing chat health response');
        const status = resolveFigureChatServiceStatus(payload?.status, payload?.mode, 'offline');
        setServiceStatus(status);
        setStatusNotice(quota?.mode === 'unavailable' || (checkDigitalHuman && payload && (status === 'offline' || payload.reason?.includes('上次成功读取')))
          ? payload?.reason || quota?.reason || '对话服务暂时不可用，请稍后重试。'
          : '');
        if (quota) {
          setServerQuota(quota);
        } else if (!hasServerQuotaRef.current && (!payload || status !== 'offline')) {
          // A static preview or a legacy API can still use the local demo balance.
          setLocalRemaining(current => current ?? getFigureChatInitialRemaining(config));
        }

        if (payload && (status === 'offline' || quota?.mode === 'unavailable')) {
          scheduleRefresh(GUEST_QUOTA_REFRESH_RETRY_MS);
        } else {
          setShouldCheckService(false);
        }
      } catch {
        if (!isCurrent()) return;
        if (shouldCheckService) setServiceStatus('offline');
        scheduleRefresh(GUEST_QUOTA_REFRESH_RETRY_MS);
      } finally {
        window.clearTimeout(timeoutId);
        pending = null;
        if (healthCheckRef.current === controller) healthCheckRef.current = null;
        if (!cancelled && !isCurrent()) scheduleRefresh(1000);
      }
    };

    const refreshWhenVisible = () => {
      if (document.visibilityState === 'visible' && (shouldCheckService || Date.now() >= quotaResetAt)) {
        scheduleRefresh(0);
      }
    };

    scheduleRefresh(shouldCheckService ? 0 : Math.max(0, quotaResetAt - Date.now()));
    document.addEventListener('visibilitychange', refreshWhenVisible);
    window.addEventListener('online', refreshWhenVisible);

    return () => {
      cancelled = true;
      window.clearTimeout(timerId);
      pending?.abort();
      document.removeEventListener('visibilitychange', refreshWhenVisible);
      window.removeEventListener('online', refreshWhenVisible);
    };
  }, [allowStaticFallback, apiUrl, config, healthRefreshTick, isDigitalHuman, quotaResetAt, quotaScope, shouldCheckService]);

  const handleClear = () => {
    setMessages([]);
    setInput('');
    setError('');
    setStatusNotice('');
    if (typeof window !== 'undefined' && window.matchMedia('(pointer: fine)').matches) {
      window.requestAnimationFrame(() => textareaRef.current?.focus());
    }
  };

  const submitMessage = async () => {
    const content = normalizedInput;
    if (!content || sendingRef.current) return;

    if (isQuotaExhausted) {
      setError(`${quotaExhaustedText}。`);
      return;
    }

    const draft = input;
    const userMessage: ChatMessage = { id: createFigureChatMessageId('user'), role: 'user', content };
    const requestMessages = [...messages, userMessage]
      .filter(({ content: text }) => text.trim())
      .slice(-FIGURE_CHAT_HISTORY_LIMIT)
      .map(({ role, content: text }) => ({ role, content: text }));
    sendingRef.current = true;
    requestCountRef.current++;
    // Keep a concurrent health check from setting another guest cookie or overwriting the new balance.
    healthCheckRef.current?.abort();

    setMessages((current) => [...current, userMessage]);
    setInput('');
    setError('');
    setStatusNotice('');
    setIsSending(true);

    const rejectMessage = (reason: string, retryHealth: boolean) => {
      setMessages(current => current.filter(message => message.id !== userMessage.id));
      setInput(current => (current.trim() ? current : draft));
      setError(reason);
      if (retryHealth) {
        setServiceStatus('offline');
        setShouldCheckService(true);
      }
    };

    const controller = apiUrl ? new AbortController() : null;
    chatRequestRef.current = controller;
    const timeoutId = controller ? window.setTimeout(() => controller.abort(), FIGURE_CHAT_REQUEST_TIMEOUT_MS) : undefined;
    chatTimeoutRef.current = timeoutId;
    try {
      let { replyText, nextStatus, nextNotice, shouldConsume } = createFigureChatLocalFallback({ content, apiUrl, config });
      let receivedQuota = false;
      if (apiUrl && controller) {
        const { response, payload } = await requestFigureChat(apiUrl, { figureId: config.id, messages: requestMessages }, controller.signal);
        if (payload?.quota) {
          receivedQuota = true;
          setServerQuota(payload.quota);
          if (auth.authenticated && payload.quota.scope === 'device') {
            void auth.refresh();
          }
        }

        if (response.status === 429 || payload?.error === 'quota_exhausted') {
          rejectMessage(payload?.reason || payload?.quota?.reason || '当前对话次数已用完。', false);
          return;
        }
        if (payload?.error === 'guest_session_required') {
          setServiceStatus('offline');
          setShouldCheckService(false);
          rejectMessage(payload.reason || '需要启用浏览器 Cookie 才能使用游客体验，请重试。', false);
          return;
        }
        if (payload?.error || payload?.status === 'offline' || (isDigitalHuman && payload?.mode === 'mock')) {
          rejectMessage(payload.reason || payload.quota?.reason || '对话服务暂时不可用，请稍后重试。', true);
          return;
        }

        if (!payload && !hasServerQuotaRef.current && allowStaticFallback && isStaticChatResponse(response)) {
          nextStatus = 'offline';
          setLocalRemaining(current => current ?? getFigureChatInitialRemaining(config));
          setShouldCheckService(false);
        } else {
          if (!response.ok || !payload || (payload.mode === 'api' && !payload.reply.trim())) {
            throw new Error(`Request failed with ${response.status}`);
          }

          replyText = normalizeAssistantReply(payload.reply || replyText);
          setHasModelReply(payload.mode === 'api');
          nextStatus = resolveFigureChatServiceStatus(payload.status, payload.mode, 'mock');
          shouldConsume = Boolean(payload.shouldConsume ?? payload.mode === 'api');
          if (payload.mode === 'mock') nextNotice = payload.reason || nextNotice;
          else if (isDigitalHuman && payload.reason?.includes('上次成功读取')) nextNotice = payload.reason;
          else nextNotice = payload.quota?.mode === 'unavailable' ? payload.quota.reason || '' : '';
          if (payload.quota) setShouldCheckService(payload.quota.mode === 'unavailable');
        }
      }

      setServiceStatus(nextStatus);
      setStatusNotice(nextNotice);
      setMessages((current) => [...current, {
        id: createFigureChatMessageId('assistant'),
        role: 'assistant',
        content: replyText
      }]);

      if (shouldConsume && !hasServerQuotaRef.current && !receivedQuota && !isDeveloperUnlimited) {
        const next = Math.max(0, (localRemaining ?? getFigureChatInitialRemaining(config)) - 1);
        setFigureChatStoredRemaining(config, next);
        setLocalRemaining(next);
      }
    } catch {
      rejectMessage('暂时无法连接对话服务，请稍后重试。', true);
    } finally {
      window.clearTimeout(timeoutId);
      if (chatTimeoutRef.current === timeoutId) chatTimeoutRef.current = undefined;
      if (chatRequestRef.current === controller) chatRequestRef.current = null;
      setIsSending(false);
      sendingRef.current = false;
    }
  };

  const handleInputKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.nativeEvent.isComposing || event.keyCode === 229 || event.key === 'Process') {
      return;
    }

    const isDesktopPointer =
      typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (isDesktopPointer && event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      void submitMessage();
    }
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    void submitMessage();
  };

  const handleInputChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    setInput(event.target.value);

    if (error) {
      setError('');
    }
  };

  const handleSelectStarter = (prompt: string) => {
    setInput(prompt);
    if (error) setError('');
    // 同步调用 focus 以满足 iOS Safari 用户手势链要求
    textareaRef.current?.focus();
  };

  const renderAvatarMedia = (size: 'sm' | 'lg') =>
    presentation.avatarSrc ? (
      <img
        src={presentation.avatarSrc}
        alt=""
        className="chat-avatar__image"
        style={{
          objectPosition: presentation.avatarPosition ?? 'center',
          ...(presentation.avatarOrigin ? { transformOrigin: presentation.avatarOrigin } : {}),
          ...(presentation.avatarScale ? { transform: `scale(${presentation.avatarScale})` } : {})
        }}
        decoding="async"
        fetchPriority={size === 'lg' ? 'high' : 'auto'}
      />
    ) : (
      <span className="chat-avatar__monogram">{presentation.monogram}</span>
    );

  const heroStatusTitle =
    statusMeta.toneClassName === 'is-healthy'
      ? 'API 服务在线'
      : statusMeta.toneClassName === 'is-unhealthy'
        ? 'API 服务已断线'
        : statusMeta.toneClassName === 'is-preview'
          ? '本地预览模式'
          : '正在检测 API 服务状态';

  const renderAvatar = (size: 'sm' | 'lg') => {
    if (size === 'sm') {
      return (
        <span className="chat-avatar chat-avatar--sm" aria-hidden="true">
          {renderAvatarMedia('sm')}
        </span>
      );
    }

    return (
      <div
        className={`chat-hero-avatar ${statusMeta.toneClassName}`}
        aria-hidden="true"
        suppressHydrationWarning
      >
        {presentation.avatarSrc ? (
          <span
            className="chat-hero-avatar__glow"
            style={{ backgroundImage: `url(${presentation.avatarSrc})` }}
          />
        ) : null}
        <span className="chat-hero-avatar__ring">
          <span className="chat-hero-avatar__gap">
            <span className="chat-avatar chat-avatar--lg">{renderAvatarMedia('lg')}</span>
          </span>
        </span>
        <span
          className="chat-hero-avatar__status-dot"
          title={heroStatusTitle}
          suppressHydrationWarning
        />
      </div>
    );
  };

  return (
    <div ref={chatAppRef} className="chat-app">
      <header className={`chat-topbar${isStreamScrolled ? ' is-scrolled' : ''}`}>
        <div className="chat-topbar__inner">
          <a href={sitePaths.figures} className="chat-topbar__back" aria-label="返回思维现场">
            <span className="chat-topbar__back-chevron" aria-hidden="true">
              ‹
            </span>
            <span>思维现场</span>
          </a>

          <div className="chat-topbar__identity">
            {renderAvatar('sm')}
            <div className="chat-topbar__title-wrap">
              <h1 className="chat-topbar__title">{config.title}</h1>
              <span
                className={`chat-status-badge ${statusMeta.toneClassName}`}
                title={`在线模式：${statusDisplayLabel}`}
                aria-live="polite"
                suppressHydrationWarning
              >
                <span className="chat-status-dot" aria-hidden="true" />
                <span className="chat-status-text" suppressHydrationWarning>
                  {statusDisplayLabel}
                </span>
              </span>
            </div>
          </div>

          <div className="chat-topbar__actions">
            <span className="chat-quota-pill" aria-live="polite" title={quotaText} suppressHydrationWarning>
              <span className="chat-quota-pill__full">{quotaText}</span>
              <span className="chat-quota-pill__compact" aria-hidden="true">{compactQuotaText}</span>
            </span>
            {auth.loginReady ? (
              auth.authenticated && auth.user ? (
                <div className="chat-account-wrap" ref={accountMenuRef}>
                  <button
                    ref={accountBtnRef}
                    type="button"
                    className="chat-auth-btn chat-auth-btn--signed"
                    aria-label={`账号菜单 ${auth.user.displayName || auth.user.emailMasked}`}
                    aria-expanded={isAccountMenuOpen}
                    aria-haspopup="menu"
                    onClick={() => setIsAccountMenuOpen((open) => !open)}
                  >
                    <span className="chat-auth-btn__dot" aria-hidden="true" />
                    <span className="chat-auth-btn__label">{auth.user.displayName || auth.user.emailMasked}</span>
                    <span className="chat-auth-btn__chev" aria-hidden="true">⌄</span>
                  </button>
                  {isAccountMenuOpen ? (
                    <div className="chat-account-popover" role="menu">
                      <div className="chat-account-popover__email">
                        {auth.user.displayName || auth.user.emailMasked}
                      </div>
                      <div className="chat-account-popover__meta">
                        {auth.user.memberTier === 'free' ? '免费会员' : '邮箱已登录'} · 今日账号额度{' '}
                        {quotaScope === 'account' && remaining !== null
                          ? `${remaining}/${quotaLimit} 次`
                          : auth.quota?.remaining !== null && auth.quota?.remaining !== undefined
                            ? `${auth.quota.remaining}/${auth.quota.limit || auth.dailyLimit} 次`
                            : `每日 ${auth.dailyLimit} 次`}
                        ，北京时间 0 点重置
                      </div>
                      <button
                        type="button"
                        role="menuitem"
                        className="chat-account-popover__logout"
                        onClick={() => void handleAuthLogout()}
                      >
                        退出登录
                      </button>
                    </div>
                  ) : null}
                </div>
              ) : (
                <button
                  type="button"
                  className="chat-auth-btn"
                  onClick={() => setIsLoginModalOpen(true)}
                >
                  登录
                </button>
              )
            ) : null}
            <button
              type="button"
              className="chat-clear-btn"
              onClick={handleClear}
              disabled={isSending || (messages.length === 0 && input.length === 0 && !statusNotice && !error)}
            >
              清空
            </button>
          </div>
        </div>
      </header>

      <main
        ref={chatStreamRef}
        className="chat-stream"
        aria-label={config.panelAriaLabel}
        onScroll={(event) => setIsStreamScrolled(event.currentTarget.scrollTop > 6)}
      >
        <div className="chat-stream__inner">
          {messages.length === 0 ? (
            <section className="chat-empty" aria-label="开场介绍与推荐提问">
              {renderAvatar('lg')}
              <h2 className="chat-empty__title">{config.title}</h2>
              {presentation.openingLine ? (
                <p className="chat-empty__lead">{presentation.openingLine}</p>
              ) : null}

              <div className="chat-starters" role="group" aria-label="推荐提问">
                {presentation.starterPrompts.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    className="chat-starter-chip"
                    onClick={() => handleSelectStarter(prompt)}
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </section>
          ) : (
            <div className="chat-messages" aria-live="polite" aria-busy={isSending}>
              {messages.map((message) => (
                <m.article
                  key={message.id}
                  className={`chat-bubble-row chat-bubble-row--${message.role}`}
                  initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
                  animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
                  transition={shouldReduceMotion ? APPLE_REDUCED_TRANSITION : APPLE_SPRING_DEFAULT}
                >
                  {message.role === 'assistant' ? (
                    <span className="chat-bubble-sender">{config.assistantLabel}</span>
                  ) : null}
                  <div className={`chat-bubble chat-bubble--${message.role}`}>
                    <p className="chat-bubble__text">{message.content}</p>
                  </div>
                </m.article>
              ))}

              {isSending ? (
                <m.div
                  className="chat-bubble-row chat-bubble-row--assistant"
                  aria-label={`${config.assistantLabel}正在输入`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.16 }}
                >
                  <span className="chat-bubble-sender">{config.assistantLabel}</span>
                  <div className="chat-bubble chat-bubble--assistant chat-bubble--typing">
                    <span className="chat-typing-dots" aria-hidden="true">
                      <span />
                      <span />
                      <span />
                    </span>
                  </div>
                </m.div>
              ) : null}

              <div ref={messagesEndRef} aria-hidden="true" />
            </div>
          )}
        </div>
      </main>

      <footer className="chat-composer-bar">
        <div className="chat-composer-bar__inner">
          {isQuotaExhausted && quotaScope !== 'account' && auth.loginReady && !auth.authenticated ? (
            <div className="chat-quota-upgrade" role="region" aria-label="登录升级每日对话额度">
              <span className="chat-quota-upgrade__text">
                今日 5 次游客体验已用完，<strong>邮箱登录可升级至每日 {auth.dailyLimit} 次</strong>（当前对话完整保留）
              </span>
              <button
                type="button"
                className="chat-quota-upgrade__btn"
                onClick={() => setIsLoginModalOpen(true)}
              >
                立即登录
              </button>
            </div>
          ) : null}

          <div className="chat-feedback" id="figure-chat-feedback" aria-live="polite">
            {statusNotice && statusNotice !== error ? (
              <p className="chat-feedback__notice">{statusNotice}</p>
            ) : null}
            {error ? <p className="chat-feedback__error">{error}</p> : null}
          </div>

          <form onSubmit={handleSubmit}>
            <label className="sr-only" htmlFor="figure-chat-input">
              把你当前最想了解的问题，用一句话说清楚
            </label>
            <div className="chat-composer-pill">
              <textarea
                id="figure-chat-input"
                ref={textareaRef}
                className="chat-composer-input"
                value={input}
                onChange={handleInputChange}
                onKeyDown={handleInputKeyDown}
                placeholder={isQuotaExhausted ? quotaExhaustedText : '把你想聊的问题说清楚…'}
                rows={1}
                enterKeyHint="send"
                maxLength={FIGURE_CHAT_INPUT_MAX_LENGTH}
                aria-describedby="figure-chat-input-meta figure-chat-note figure-chat-feedback"
              />

              <button
                type="submit"
                className="chat-send-btn"
                disabled={!canSend}
                aria-label={isSending ? '正在发送' : '发送问题'}
              >
                <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path
                    d="M8 12.5V3.5M8 3.5L4.25 7.25M8 3.5L11.75 7.25"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </div>

            <div className="chat-composer-meta" id="figure-chat-input-meta">
              <span id="figure-chat-note">
                <span className="chat-composer-note__desktop">Enter 发送 · Shift+Enter 换行 · </span>
                刷新后对话自动清空
              </span>
              <span className="chat-composer-count">
                {input.length}/{FIGURE_CHAT_INPUT_MAX_LENGTH}
              </span>
            </div>
          </form>
        </div>
      </footer>

      <EmailLoginModal
        open={isLoginModalOpen}
        theme="light"
        dailyLimit={auth.dailyLimit}
        defaultCooldownSeconds={auth.cooldownSeconds}
        onClose={() => setIsLoginModalOpen(false)}
        onSendCode={auth.sendCode}
        onVerifyCode={auth.verifyCode}
        onCompleteRegistration={auth.completeRegistration}
        onAuthenticated={(result) => {
          if (result.quota) setServerQuota(result.quota);
          setError('');
          if (!result.quota || serviceStatus === 'offline') {
            setShouldCheckService(true);
          }
        }}
      />
    </div>
  );
}
