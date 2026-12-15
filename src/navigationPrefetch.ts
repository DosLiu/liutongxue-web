type Connection = { saveData?: boolean; effectiveType?: string };

export function canPrefetch(connection?: Connection) {
  return !connection?.saveData && !['slow-2g', '2g', '3g'].includes(connection?.effectiveType ?? '');
}

const getConnection = () => (navigator as Navigator & { connection?: Connection & EventTarget }).connection;
export const COVER_RETRY_DELAYS = [500, 1500];

// 等当前页面加载完再利用浏览器空闲时间。请求地址与书桌一致，跨页面复用 HTTP 缓存。
export function installCoverPrefetch(sources: readonly string[]) {
  const connection = getConnection();
  const queue = sources.map(src => ({ src, attempt: 0 }));
  const retries = new Set<number>();
  let active = 0;
  let disposed = false;
  let cancelIdle: (() => void) | undefined;

  function ready() {
    return !disposed && document.readyState === 'complete' && !document.hidden && navigator.onLine &&
      canPrefetch(connection) && queue.length > 0 && active < 3;
  }

  function fill() {
    cancelIdle = undefined;
    while (ready()) {
      const { src, attempt } = queue.shift()!;
      const image = new Image();
      image.fetchPriority = 'low';
      image.decoding = 'async';
      const finish = (failed: boolean) => {
        active--;
        // 失败的缩略图退避后排到队尾。仅在书桌上才会请求备用原图。
        if (!disposed && failed && attempt < COVER_RETRY_DELAYS.length) {
          const id = window.setTimeout(() => {
            retries.delete(id);
            queue.push({ src, attempt: attempt + 1 });
            schedule();
          }, COVER_RETRY_DELAYS[attempt]);
          retries.add(id);
        }
        schedule();
      };
      image.onload = () => finish(false);
      image.onerror = () => finish(true);
      active++;
      image.src = src;
    }
  }

  function schedule() {
    if (!ready() || cancelIdle) return;
    if (typeof window.requestIdleCallback === 'function') {
      const id = window.requestIdleCallback(fill);
      cancelIdle = () => window.cancelIdleCallback(id);
    } else {
      const id = window.setTimeout(fill, 300);
      cancelIdle = () => window.clearTimeout(id);
    }
  }

  window.addEventListener('load', schedule, { once: true });
  window.addEventListener('online', schedule);
  document.addEventListener('visibilitychange', schedule);
  connection?.addEventListener?.('change', schedule);
  schedule();
  return () => {
    disposed = true;
    cancelIdle?.();
    retries.forEach(id => window.clearTimeout(id));
    window.removeEventListener('load', schedule);
    window.removeEventListener('online', schedule);
    document.removeEventListener('visibilitychange', schedule);
    connection?.removeEventListener?.('change', schedule);
  };
}

// 构建时生成的清单只包含其他 SSG 页面及其尚未加载的入口 JS / CSS。
// 保留浏览器的原生跳转，不执行目标页面脚本，也不为每个链接安装监听器。
export function installNavigationPrefetch() {
  const data = document.getElementById('navigation-assets')?.textContent;
  if (!data) return;
  const routes: Record<string, string[]> = JSON.parse(data);
  const pages = new Set<string>();
  const requested = new Set<string>();
  let timer: number | undefined;

  function hint(href: string, as: string) {
    if (requested.has(href)) return;
    requested.add(href);
    const link = document.createElement('link');
    link.rel = 'prefetch';
    link.as = as;
    link.href = href;
    link.fetchPriority = 'low';
    document.head.append(link);
  }

  function prefetch(anchor: HTMLAnchorElement) {
    if (pages.size >= 3 || document.hidden || !navigator.onLine || !anchor.isConnected) return;
    if (!canPrefetch(getConnection())) return;
    if (anchor.target && anchor.target !== '_self') return;
    if (anchor.origin !== location.origin || anchor.search || anchor.hasAttribute('download') || anchor.relList.contains('external')) return;
    const path = anchor.pathname;
    if (!routes[path] || pages.has(path)) return;
    pages.add(path);
    hint(path, 'document');
    for (const asset of routes[path]) {
      hint(asset, asset.endsWith('.css') ? 'style' : 'script');
    }
  }

  function findLink(event: Event) {
    return event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href]') : null;
  }
  function onPointer(event: PointerEvent) {
    const anchor = findLink(event);
    if (!anchor || !event.isPrimary) return;
    const modified = event.ctrlKey || event.metaKey || event.shiftKey || event.altKey;
    if (event.type === 'pointerdown') {
      window.clearTimeout(timer);
      if (!modified && event.button === 0) prefetch(anchor);
      return;
    }
    if (event.pointerType !== 'mouse' || (event.relatedTarget instanceof Node && anchor.contains(event.relatedTarget))) return;
    window.clearTimeout(timer);
    if (!modified && event.type === 'pointerover') timer = window.setTimeout(() => prefetch(anchor), 100);
  }
  function onFocus(event: FocusEvent) {
    const anchor = findLink(event);
    if (anchor?.matches(':focus-visible')) prefetch(anchor);
  }

  document.addEventListener('pointerover', onPointer);
  document.addEventListener('pointerout', onPointer);
  document.addEventListener('pointerdown', onPointer);
  document.addEventListener('focusin', onFocus);
  return () => {
    window.clearTimeout(timer);
    document.removeEventListener('pointerover', onPointer);
    document.removeEventListener('pointerout', onPointer);
    document.removeEventListener('pointerdown', onPointer);
    document.removeEventListener('focusin', onFocus);
  };
}
