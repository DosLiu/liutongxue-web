import type { MeditationBook } from '../data/meditationsBooks';

export const MOBILE_HOME = { x: 1373, y: 885, scale: 0.36 };
export const DESKTOP_HOME = { x: 1232, y: 822, scale: 0.92 };
export const MAX_ZOOM = 1.32;

// 与 .med-book 的宽度和宽高比一致。包含每本书自身的旋转，避免开场动画影响测量。
export function bookBounds(books: readonly Pick<MeditationBook, 'x' | 'y' | 'isLit' | 'tilt'>[]) {
  let left = Infinity, right = -Infinity, top = Infinity, bottom = -Infinity;
  for (const book of books) {
    const w = book.isLit ? 196 : 180;
    const h = w / 0.72;
    const angle = parseFloat(book.tilt) * Math.PI / 180;
    const cos = Math.abs(Math.cos(angle));
    const sin = Math.abs(Math.sin(angle));
    const dx = (w * cos + h * sin - w) / 2;
    const dy = (h * cos + w * sin - h) / 2;
    left = Math.min(left, book.x - dx);
    right = Math.max(right, book.x + w + dx);
    top = Math.min(top, book.y - dy);
    bottom = Math.max(bottom, book.y + h + dy);
  }
  return { x: (left + right) / 2, y: (top + bottom) / 2, width: right - left, height: bottom - top };
}

type Bounds = ReturnType<typeof bookBounds>;

// 只在布局变化时重新计算。上下边界分别取自已点亮徽章和缩放栏。
export function mobileFrame(width: number, top: number, bottom: number, all: Bounds, lit: Bounds) {
  const height = Math.max(1, bottom - top);
  const padding = 16;
  const fit = (bounds: Bounds) => {
    const scale = Math.min((width - 2 * padding) / bounds.width, (height - 2 * padding) / bounds.height);
    return { x: bounds.x, y: bounds.y, scale: Math.max(0.01, Math.floor(scale * 100) / 100) };
  };
  return {
    width, height, cx: width / 2, cy: top + height / 2,
    all: fit(all), lit: fit(lit)
  };
}

export type MobileFrame = ReturnType<typeof mobileFrame>;

export function limitZoom(scale: number, frame: MobileFrame | null) {
  return Math.min(MAX_ZOOM, Math.max(frame?.all.scale ?? 0.52, scale));
}

export function clampMobileCamera(frame: MobileFrame, bounds: Bounds, x: number, y: number, scale: number) {
  // 最小比例始终展示完整书桌。视图比内容高时，按可用区域居中计算拖动范围。
  const limit = (position: number, center: number, size: number, available: number) => {
    if (scale === frame.all.scale) return center;
    const travel = Math.max(0, size * scale - available) / 2 + Math.min(160, available / 2);
    return Math.min(center + travel, Math.max(center - travel, position));
  };
  return {
    x: limit(x, frame.cx - bounds.x * scale, bounds.width, frame.width),
    y: limit(y, frame.cy - bounds.y * scale, bounds.height, frame.height),
    scale
  };
}
