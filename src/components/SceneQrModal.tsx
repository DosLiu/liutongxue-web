import { useEffect, useRef } from 'react';
import { AnimatePresence, m } from 'motion/react';
import { APPLE_REDUCED_TRANSITION, APPLE_SPRING_SHEET, useSiteReducedMotion } from '../motion';
import './SceneQrModal.css';

type QrModalTarget = {
  title: string;
  qr?: {
    caption: string;
    imageSrc?: string;
  };
};

type SceneQrModalProps = {
  block: QrModalTarget | null;
  onClose: () => void;
};

export default function SceneQrModal({ block, onClose }: SceneQrModalProps) {
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const shouldReduceMotion = useSiteReducedMotion();
  const isOpen = Boolean(block?.qr);

  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // 锁定背景滚动：PC 桌面端保持 scrollY 原位并同步补偿固定顶栏，避免 Windows 17px 横跳与顶栏闪烁；移动端保留 fixed 锁防 iOS 穿透
  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    const { body, documentElement: html } = document;
    const isFineDesktop = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const scrollY = window.scrollY;
    const previous = {
      position: body.style.position,
      top: body.style.top,
      left: body.style.left,
      right: body.style.right,
      width: body.style.width,
      overflow: body.style.overflow,
      overscrollBehavior: body.style.overscrollBehavior,
      paddingRight: body.style.paddingRight,
      htmlOverflow: html.style.overflow,
      htmlScrollBehavior: html.style.scrollBehavior,
      scrollbarComp: html.style.getPropertyValue('--scrollbar-comp')
    };
    const scrollbarWidth = window.innerWidth - html.clientWidth;

    if (isFineDesktop) {
      body.style.overflow = 'hidden';
      body.style.overscrollBehavior = 'none';
      html.style.overflow = 'hidden';
    } else {
      body.style.position = 'fixed';
      body.style.top = `-${scrollY}px`;
      body.style.left = '0';
      body.style.right = '0';
      body.style.width = '100%';
      body.style.overflow = 'hidden';
      html.style.overflow = 'hidden';
    }

    if (scrollbarWidth > 0) {
      body.style.paddingRight = `${scrollbarWidth}px`;
      html.style.setProperty('--scrollbar-comp', `${scrollbarWidth}px`);
    }

    return () => {
      body.style.position = previous.position;
      body.style.top = previous.top;
      body.style.left = previous.left;
      body.style.right = previous.right;
      body.style.width = previous.width;
      body.style.overflow = previous.overflow;
      body.style.overscrollBehavior = previous.overscrollBehavior;
      body.style.paddingRight = previous.paddingRight;
      html.style.overflow = previous.htmlOverflow;
      if (previous.scrollbarComp) html.style.setProperty('--scrollbar-comp', previous.scrollbarComp);
      else html.style.removeProperty('--scrollbar-comp');

      if (!isFineDesktop) {
        html.style.scrollBehavior = 'auto';
        window.scrollTo(0, scrollY);
        html.style.scrollBehavior = previous.htmlScrollBehavior;
      }
    };
  }, [isOpen]);

  // 打开时聚焦弹窗、Tab 不逃逸，关闭后把焦点还给触发元素
  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    const previouslyFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    closeButtonRef.current?.focus();

    const handleTabKey = (event: KeyboardEvent) => {
      if (event.key !== 'Tab') {
        return;
      }

      event.preventDefault();
      closeButtonRef.current?.focus();
    };

    document.addEventListener('keydown', handleTabKey);

    return () => {
      document.removeEventListener('keydown', handleTabKey);
      previouslyFocused?.focus();
    };
  }, [isOpen]);

  const panelTransition = shouldReduceMotion ? APPLE_REDUCED_TRANSITION : APPLE_SPRING_SHEET;

  return (
    <AnimatePresence>
      {block?.qr ? (
        <m.div
          key="scene-qr-modal-backdrop"
          className="scene-qr-modal"
          role="presentation"
          onClick={onClose}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18, ease: 'easeOut' }}
        >
          <m.div
            key="scene-qr-modal-panel"
            className="scene-qr-modal__panel"
            role="dialog"
            aria-modal="true"
            aria-label={`${block.title}小程序码`}
            onClick={(event) => event.stopPropagation()}
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
            animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, scale: 1 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
            transition={panelTransition}
          >
            <button
              ref={closeButtonRef}
              type="button"
              className="scene-qr-modal__close"
              aria-label="关闭"
              onClick={onClose}
            >
              <svg viewBox="0 0 14 14" fill="none" aria-hidden="true">
                <path d="M3 3l8 8M11 3l-8 8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
            </button>

            <h2 className="scene-qr-modal__title">{block.title}</h2>

            {block.qr.imageSrc ? (
              <div className="scene-qr-modal__frame">
                <img
                  className="scene-qr-modal__image"
                  src={block.qr.imageSrc}
                  alt={`${block.title}小程序码`}
                  decoding="async"
                  fetchPriority="high"
                />
              </div>
            ) : (
              <div className="scene-qr-modal__image scene-qr-modal__image--placeholder" aria-hidden="true">
                小程序码待替换
              </div>
            )}

            <p className="scene-qr-modal__caption">{block.qr.caption}</p>
          </m.div>
        </m.div>
      ) : null}
    </AnimatePresence>
  );
}
