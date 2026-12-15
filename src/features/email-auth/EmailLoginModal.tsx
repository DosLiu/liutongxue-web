import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { acquireBodyScrollLock } from '../../utils/bodyScrollLock';
import type { SendEmailCodeResponse, VerifyEmailCodeResponse } from './useEmailAuth';
import './EmailLoginModal.css';

export type EmailLoginModalProps = {
  open: boolean;
  theme?: 'dark' | 'light';
  dailyLimit?: number;
  defaultCooldownSeconds?: number;
  onClose: () => void;
  onSendCode: (email: string) => Promise<SendEmailCodeResponse>;
  onVerifyCode: (email: string, code: string) => Promise<VerifyEmailCodeResponse>;
  onCompleteRegistration: (email: string, memberName: string) => Promise<VerifyEmailCodeResponse>;
  onAuthenticated?: (result: VerifyEmailCodeResponse) => void;
};

type ModalStep = 'email' | 'code' | 'registration' | 'success';

const EMAIL_SIMPLE_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function EmailLoginModal({
  open,
  theme = 'dark',
  dailyLimit = 10,
  defaultCooldownSeconds = 60,
  onClose,
  onSendCode,
  onVerifyCode,
  onCompleteRegistration,
  onAuthenticated
}: EmailLoginModalProps) {
  const [step, setStep] = useState<ModalStep>('email');
  const [email, setEmail] = useState('');
  const [maskedEmail, setMaskedEmail] = useState('');
  const [memberName, setMemberName] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [isOtpFocused, setIsOtpFocused] = useState(false);
  const [errorText, setErrorText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [shakeTick, setShakeTick] = useState(0);
  const [successSub, setSuccessSub] = useState('');

  const backdropRef = useRef<HTMLDivElement | null>(null);
  const modalRef = useRef<HTMLDivElement | null>(null);
  const backdropPointerDownRef = useRef(false);
  const emailInputRef = useRef<HTMLInputElement | null>(null);
  const otpInputRef = useRef<HTMLInputElement | null>(null);
  const memberNameInputRef = useRef<HTMLInputElement | null>(null);
  const titleRef = useRef<HTMLHeadingElement | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  const onCloseRef = useRef(onClose);
  const onAuthenticatedRef = useRef(onAuthenticated);
  const openRef = useRef(open);
  const submittingRef = useRef(false);
  const sessionIdRef = useRef(0);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    onAuthenticatedRef.current = onAuthenticated;
  }, [onAuthenticated]);

  useEffect(() => {
    openRef.current = open;
  }, [open]);

  // 打开时重置内部状态、补偿 Windows 滚动条防横跳、锁定 Tab 焦点并在关闭时还回触发元素
  useEffect(() => {
    sessionIdRef.current += 1;
    submittingRef.current = false;
    if (!open) return undefined;

    const previouslyFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null;

    setStep('email');
    setOtpCode('');
    setMemberName('');
    setIsOtpFocused(false);
    setErrorText('');
    setIsSubmitting(false);
    setShakeTick(0);

    const isFinePointer = typeof window !== 'undefined' && window.matchMedia('(pointer: fine)').matches;
    const focusTimer = isFinePointer
      ? window.setTimeout(() => {
          emailInputRef.current?.focus();
        }, 60)
      : undefined;

    const vv = typeof window !== 'undefined' ? window.visualViewport : null;
    const syncBackdropViewport = () => {
      const backdrop = backdropRef.current;
      if (!backdrop || !vv) return;
      const isPinchZoomed = (vv.scale ?? 1) > 1.02;
      const keyboardLikelyOpen = !isPinchZoomed && (window.innerHeight - vv.height > 100 || vv.offsetTop > 0);
      if (keyboardLikelyOpen) {
        backdrop.style.height = `${Math.round(vv.height)}px`;
        backdrop.style.top = `${Math.round(vv.offsetTop)}px`;
        backdrop.style.bottom = 'auto';
      } else {
        backdrop.style.height = '';
        backdrop.style.top = '';
        backdrop.style.bottom = '';
      }
    };
    if (vv) {
      syncBackdropViewport();
      vv.addEventListener('resize', syncBackdropViewport);
      vv.addEventListener('scroll', syncBackdropViewport);
    }

    const releaseScrollLock = acquireBodyScrollLock({ compensateScrollbar: true });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopImmediatePropagation();
        onCloseRef.current();
        return;
      }
      if (event.key === 'Tab' && modalRef.current) {
        const focusables = Array.from(
          modalRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), input:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'
          )
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown, true);
    return () => {
      sessionIdRef.current += 1;
      submittingRef.current = false;
      if (focusTimer !== undefined) window.clearTimeout(focusTimer);
      if (vv) {
        vv.removeEventListener('resize', syncBackdropViewport);
        vv.removeEventListener('scroll', syncBackdropViewport);
      }
      const backdrop = backdropRef.current;
      if (backdrop) {
        backdrop.style.height = '';
        backdrop.style.top = '';
        backdrop.style.bottom = '';
      }
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }
      releaseScrollLock();
      window.removeEventListener('keydown', handleKeyDown, true);
      previouslyFocused?.focus();
    };
  }, [open]);

  useEffect(() => {
    if (!open || step !== 'registration') return;
    if (window.matchMedia('(pointer: fine)').matches) {
      memberNameInputRef.current?.focus();
    } else {
      titleRef.current?.focus({ preventScroll: true });
    }
  }, [open, step]);

  // 60s 重发倒计时
  const hasCooldown = cooldown > 0;
  useEffect(() => {
    if (!hasCooldown) return undefined;
    const timer = window.setInterval(() => {
      setCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [hasCooldown]);

  const pinOtpCaretToEnd = useCallback((el?: HTMLInputElement | null) => {
    const target = el ?? otpInputRef.current;
    if (!target) return;
    const len = target.value.length;
    try {
      target.setSelectionRange(len, len);
    } catch {
      // Ignore browsers that disallow setSelectionRange on certain input states
    }
  }, []);

  const handleSend = useCallback(async () => {
    if (submittingRef.current) return;
    const normalized = email.trim().toLowerCase();
    if (!EMAIL_SIMPLE_REGEX.test(normalized)) {
      setErrorText('请输入有效的邮箱地址，例如 name@qq.com');
      emailInputRef.current?.focus();
      return;
    }

    const requestSessionId = sessionIdRef.current;
    submittingRef.current = true;
    setErrorText('');
    setIsSubmitting(true);
    try {
      const result = await onSendCode(normalized);
      if (!openRef.current || requestSessionId !== sessionIdRef.current) return;

      if (!result.ok) {
        if (result.error === 'cooldown_active') {
          const remaining = result.cooldownSeconds ?? defaultCooldownSeconds;
          setCooldown(remaining);
          setMaskedEmail((prev) => prev || normalized);
          setShakeTick(0);
          setErrorText(`验证码已发送，请直接输入（${remaining}s 后可重新发送）。`);
          setStep('code');
          window.setTimeout(() => {
            otpInputRef.current?.focus();
            pinOtpCaretToEnd();
          }, 60);
          return;
        }
        setErrorText(result.message || '验证码发送失败，请稍后重试。');
        return;
      }

      setMaskedEmail(result.maskedEmail || normalized);
      setOtpCode('');
      setShakeTick(0);
      setCooldown(result.cooldownSeconds ?? defaultCooldownSeconds);
      setStep('code');
      window.setTimeout(() => {
        otpInputRef.current?.focus();
        pinOtpCaretToEnd();
      }, 60);
    } finally {
      if (requestSessionId === sessionIdRef.current) {
        submittingRef.current = false;
        setIsSubmitting(false);
      }
    }
  }, [defaultCooldownSeconds, email, onSendCode, pinOtpCaretToEnd]);

  const finishLogin = useCallback((result: VerifyEmailCodeResponse) => {
    const display = result.user?.displayName || result.user?.emailMasked || maskedEmail;
    const tier = result.user?.memberTier === 'free' ? ' · 免费会员' : '';
    const remaining = result.quota?.remaining;
    const quotaText = typeof remaining === 'number'
      ? `今日剩余 ${remaining} / ${result.quota?.limit ?? dailyLimit} 次`
      : `每日 ${dailyLimit} 次对话`;
    setSuccessSub(`${display}${tier} · ${quotaText}`);
    setStep('success');
    onAuthenticatedRef.current?.(result);

    if (closeTimerRef.current !== null) window.clearTimeout(closeTimerRef.current);
    closeTimerRef.current = window.setTimeout(() => {
      closeTimerRef.current = null;
      onCloseRef.current();
    }, 950);
  }, [dailyLimit, maskedEmail]);

  const submitVerify = useCallback(
    async (fullCode: string) => {
      if (submittingRef.current) return;
      if (!/^\d{6}$/.test(fullCode)) {
        setErrorText('请输入完整的 6 位数字验证码');
        return;
      }

      const requestSessionId = sessionIdRef.current;
      submittingRef.current = true;
      setErrorText('');
      setIsSubmitting(true);
      try {
        const result = await onVerifyCode(email.trim().toLowerCase(), fullCode);
        if (!openRef.current || requestSessionId !== sessionIdRef.current) return;

        if (!result.ok) {
          setErrorText(result.message || '验证码不正确，请重新输入。');
          setShakeTick((prev) => prev + 1);
          if (result.error === 'too_many_attempts' || result.error === 'code_expired') {
            setOtpCode('');
          }
          window.requestAnimationFrame(() => {
            otpInputRef.current?.focus();
            pinOtpCaretToEnd();
          });
          return;
        }

        if (result.registrationRequired) {
          setStep('registration');
          return;
        }

        finishLogin(result);
      } finally {
        if (requestSessionId === sessionIdRef.current) {
          submittingRef.current = false;
          setIsSubmitting(false);
        }
      }
    },
    [email, finishLogin, onVerifyCode, pinOtpCaretToEnd]
  );

  const submitRegistration = useCallback(async () => {
    if (submittingRef.current) return;

    const requestSessionId = sessionIdRef.current;
    submittingRef.current = true;
    setErrorText('');
    setIsSubmitting(true);
    try {
      const result = await onCompleteRegistration(email, memberName.trim());
      if (!openRef.current || requestSessionId !== sessionIdRef.current) return;

      if (!result.ok) {
        if (result.error === 'registration_expired') {
          setStep('email');
          setOtpCode('');
        }
        setErrorText(result.message || '注册失败，请重试。');
        return;
      }

      finishLogin(result);
    } finally {
      if (requestSessionId === sessionIdRef.current) {
        submittingRef.current = false;
        setIsSubmitting(false);
      }
    }
  }, [email, finishLogin, memberName, onCompleteRegistration]);

  const handleOtpInputChange = (rawValue: string) => {
    if (submittingRef.current) return;
    // 优先提取独立 6 位验证码（避免粘贴“你的登录验证码是 654321，5 分钟内有效”时误吞末尾“5”）
    const standaloneSix = rawValue.match(/(?:^|\D)(\d{6})(?:\D|$)/)?.[1];
    const digitsOnly = rawValue.replace(/\D/g, '');
    let nextCode: string;
    if (standaloneSix) {
      nextCode = standaloneSix;
    } else if (otpCode.length === 6 && digitsOnly.length === 7 && digitsOnly.startsWith(otpCode)) {
      // 已有 6 位（如刚输错一次）再按 1 个数字：作为新验证码的首位重输，不做滑动窗口误提交
      nextCode = digitsOnly.slice(-1);
    } else if (digitsOnly.length > 6) {
      // iOS QuickType 在残留旧值后追加了 6 位新码时取末尾 6 位
      nextCode = digitsOnly.slice(-6);
    } else {
      nextCode = digitsOnly;
    }
    setOtpCode(nextCode);
    if (errorText) setErrorText('');
  };

  const handleOtpInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.nativeEvent.isComposing || event.keyCode === 229 || event.key === 'Process') {
      return;
    }
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight' || event.key === 'Home' || event.key === 'End') {
      event.preventDefault();
      pinOtpCaretToEnd(event.currentTarget);
      return;
    }
    if (event.key === 'Enter') {
      event.preventDefault();
      void submitVerify(otpCode);
    }
  };

  if (!open || typeof document === 'undefined') return null;

  return createPortal(
    <div
      ref={backdropRef}
      className="email-auth-backdrop"
      role="presentation"
      onPointerDown={(event) => {
        backdropPointerDownRef.current = event.target === event.currentTarget;
      }}
      onClick={(event) => {
        if (backdropPointerDownRef.current && event.target === event.currentTarget) onClose();
        backdropPointerDownRef.current = false;
      }}
    >
      <div
        ref={modalRef}
        className="email-auth-modal"
        data-theme={theme}
        role="dialog"
        aria-modal="true"
        aria-labelledby="email-auth-modal-title"
      >
        <button
          type="button"
          className="email-auth-modal__close"
          aria-label="关闭登录窗口"
          onClick={onClose}
        >
          ×
        </button>

        <div className="email-auth-modal__eyebrow">Liutongxue · 邮箱验证</div>
        <h2 id="email-auth-modal-title" ref={titleRef} tabIndex={-1} className="email-auth-modal__title">
          {step === 'registration' ? '完成会员注册' : '邮箱快捷登录'}
        </h2>
        <p className="email-auth-modal__desc">
          {step === 'registration'
            ? `邮箱 ${maskedEmail} 已验证，免费会员每日可对话 ${dailyLimit} 次。`
            : `用邮箱验证码登录，每日可对话 ${dailyLimit} 次。`}
        </p>

        {step === 'email' ? (
          <form
            className="email-auth-step"
            onSubmit={(event) => {
              event.preventDefault();
              void handleSend();
            }}
          >
            <label className="sr-only" htmlFor="email-auth-input">
              邮箱地址
            </label>
            <input
              id="email-auth-input"
              ref={emailInputRef}
              className="email-auth-input"
              type="email"
              inputMode="email"
              autoComplete="email"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="next"
              placeholder="输入 QQ / 163 / 企业等邮箱"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                if (errorText) setErrorText('');
              }}
              disabled={isSubmitting}
            />
            {errorText ? <div className="email-auth-error" role="alert">{errorText}</div> : <div className="email-auth-error" />}
            <button type="submit" className="email-auth-primary-btn" disabled={isSubmitting}>
              {isSubmitting ? '正在发送验证码…' : '获取 6 位验证码'}
            </button>
            <div className="email-auth-helper-row">
              <span>验证码 5 分钟内有效</span>
              <span>登录后不丢失当前对话</span>
            </div>
          </form>
        ) : null}

        {step === 'code' ? (
          <div className="email-auth-step">
            <div className="email-auth-target">
              <span>
                已发送至 <strong>{maskedEmail}</strong>
              </span>
              <button
                type="button"
                className="email-auth-link-btn"
                onClick={() => {
                  setStep('email');
                  setErrorText('');
                  window.setTimeout(() => emailInputRef.current?.focus(), 50);
                }}
              >
                修改邮箱
              </button>
            </div>

            <div
              className="email-auth-otp-wrap"
              onClick={() => {
                otpInputRef.current?.focus();
                pinOtpCaretToEnd();
              }}
            >
              <input
                ref={otpInputRef}
                className="email-auth-otp-native"
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                autoComplete="one-time-code"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                enterKeyHint="done"
                aria-label="输入 6 位数字验证码"
                value={otpCode}
                readOnly={isSubmitting}
                aria-busy={isSubmitting}
                onFocus={(event) => {
                  setIsOtpFocused(true);
                  pinOtpCaretToEnd(event.currentTarget);
                }}
                onClick={(event) => pinOtpCaretToEnd(event.currentTarget)}
                onSelect={(event) => pinOtpCaretToEnd(event.currentTarget)}
                onBlur={() => setIsOtpFocused(false)}
                onChange={(event) => handleOtpInputChange(event.target.value)}
                onKeyDown={handleOtpInputKeyDown}
              />
              <div
                key={shakeTick}
                className={`email-auth-otp-grid${shakeTick > 0 ? ' is-shake' : ''}`}
                aria-hidden="true"
              >
                {Array.from({ length: 6 }, (_, index) => {
                  const char = otpCode[index] ?? '';
                  const activeIndex = Math.min(otpCode.length, 5);
                  const isActive = isOtpFocused && !isSubmitting && index === activeIndex;
                  return (
                    <div
                      key={index}
                      className={`email-auth-otp-cell${char ? ' is-filled' : ''}${isActive ? ' is-active' : ''}`}
                    >
                      {char || (isActive ? <span className="email-auth-otp-caret" /> : null)}
                    </div>
                  );
                })}
              </div>
            </div>

            {errorText ? <div className="email-auth-error" role="alert">{errorText}</div> : <div className="email-auth-error" />}

            <button
              type="button"
              className="email-auth-primary-btn"
              disabled={isSubmitting || otpCode.length < 6}
              onClick={() => void submitVerify(otpCode)}
            >
              {isSubmitting ? '正在验证…' : '确认验证码'}
            </button>

            <div className="email-auth-helper-row">
              <span>未收到可检查垃圾箱</span>
              <button
                type="button"
                className="email-auth-link-btn"
                disabled={cooldown > 0 || isSubmitting}
                onClick={() => void handleSend()}
              >
                {cooldown > 0 ? `${cooldown}s 后重新发送` : '重新发送验证码'}
              </button>
            </div>
          </div>
        ) : null}

        {step === 'registration' ? (
          <form
            className="email-auth-step"
            onSubmit={(event) => {
              event.preventDefault();
              void submitRegistration();
            }}
          >
            <label className="email-auth-field-label" htmlFor="email-auth-member-name">
              会员名<span>（选填）</span>
            </label>
            <input
              id="email-auth-member-name"
              ref={memberNameInputRef}
              className="email-auth-input"
              name="memberName"
              autoComplete="nickname"
              enterKeyHint="done"
              maxLength={24}
              placeholder="例如 阿刘"
              value={memberName}
              aria-describedby="email-auth-member-name-note"
              onChange={(event) => {
                setMemberName(event.target.value);
                if (errorText) setErrorText('');
              }}
              disabled={isSubmitting}
            />
            <p id="email-auth-member-name-note" className="email-auth-field-note">
              留空时，会员名显示为脱敏邮箱。
            </p>
            {errorText ? <div className="email-auth-error" role="alert">{errorText}</div> : null}
            <button type="submit" className="email-auth-primary-btn" disabled={isSubmitting}>
              {isSubmitting ? '正在完成注册…' : '完成注册'}
            </button>
          </form>
        ) : null}

        {step === 'success' ? (
          <div className="email-auth-step email-auth-success">
            <div className="email-auth-success__icon" aria-hidden="true">
              ✓
            </div>
            <div className="email-auth-success__title">登录成功</div>
            <div className="email-auth-success__sub">{successSub}</div>
          </div>
        ) : null}
      </div>
    </div>,
    document.body
  );
}
