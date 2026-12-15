import { useEffect, useState } from 'react';
import { isSiteReducedMotion } from '../motion';

// 保留最后一次打开的内容直到 CSS 退场结束。关闭时调用方立即加上 inert 并解除滚动锁。
export function useExitPresence<T>(value: T | null) {
  const [last, setLast] = useState(value);
  useEffect(() => {
    if (value !== null) {
      if (value !== last) setLast(value);
      return;
    }
    if (last === null) return;
    const timer = window.setTimeout(() => setLast(null), isSiteReducedMotion() ? 180 : 320);
    return () => window.clearTimeout(timer);
  }, [value, last]);

  return value ?? last;
}
