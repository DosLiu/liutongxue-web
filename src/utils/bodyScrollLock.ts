let lockCount = 0;
let savedBodyOverflow = '';
let savedBodyPaddingRight = '';
let savedHtmlOverflow = '';
let savedScrollbarComp = '';
let htmlLockCount = 0;

export type BodyScrollLockOptions = {
  compensateScrollbar?: boolean;
  lockHtml?: boolean;
};

/**
 * 引用计数式页面滚动锁：
 * 多个弹层（如集思录 Cinema + 邮箱登录弹窗、或路演全屏）嵌套开启、任意顺序关闭时，
 * 只有最后一个持有者释放后才恢复 overflow 与滚动条补偿，避免残留 overflow: hidden。
 */
export function acquireBodyScrollLock(options: BodyScrollLockOptions = {}): () => void {
  if (typeof document === 'undefined' || typeof window === 'undefined') {
    return () => undefined;
  }

  const { compensateScrollbar = true, lockHtml = false } = options;
  const { body, documentElement: html } = document;

  if (lockCount === 0) {
    savedBodyOverflow = body.style.overflow;
    savedBodyPaddingRight = body.style.paddingRight;
    savedScrollbarComp = html.style.getPropertyValue('--scrollbar-comp');

    const scrollbarWidth = compensateScrollbar ? window.innerWidth - html.clientWidth : 0;
    body.style.overflow = 'hidden';
    if (scrollbarWidth > 0) {
      body.style.paddingRight = `${scrollbarWidth}px`;
      html.style.setProperty('--scrollbar-comp', `${scrollbarWidth}px`);
    }
  }
  lockCount += 1;

  if (lockHtml) {
    if (htmlLockCount === 0) {
      savedHtmlOverflow = html.style.overflow;
      html.style.overflow = 'hidden';
    }
    htmlLockCount += 1;
  }

  let released = false;
  return () => {
    if (released) return;
    released = true;

    if (lockHtml) {
      htmlLockCount = Math.max(0, htmlLockCount - 1);
      if (htmlLockCount === 0) {
        html.style.overflow = savedHtmlOverflow;
      }
    }

    lockCount = Math.max(0, lockCount - 1);
    if (lockCount === 0) {
      body.style.overflow = savedBodyOverflow;
      body.style.paddingRight = savedBodyPaddingRight;
      if (savedScrollbarComp) {
        html.style.setProperty('--scrollbar-comp', savedScrollbarComp);
      } else {
        html.style.removeProperty('--scrollbar-comp');
      }
    }
  };
}
