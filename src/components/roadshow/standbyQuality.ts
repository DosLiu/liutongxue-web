const LEVELS = [
  { name: 'low', fps: 20, stride: 3, maxDpr: 1, maxWidth: 960 },
  { name: 'balanced', fps: 30, stride: 2, maxDpr: 1.25, maxWidth: 1440 },
  { name: 'full', fps: 60, stride: 1, maxDpr: 1.5, maxWidth: 1920 }
] as const;

export function standbyCeiling(width: number, coarse: boolean, cores?: number, memoryGb?: number): 1 | 2 {
  const limited = (cores ?? Infinity) <= 4 || (memoryGb ?? Infinity) <= 4;
  return width < 520 || coarse || limited ? 1 : 2;
}

// 按浏览器的帧时间戳排期。累计小数余量，避免 60 Hz 屏幕上 16.6 ms 的帧被误跳过。
export function createStandbyQuality(ceiling: 1 | 2) {
  let level: number = ceiling;
  let nextDraw = 0;
  let lastDraw = 0;
  let elapsed = 0;
  let cost = 0;
  let draws = 0;
  let ticks = 0;
  let stableWindows = 0;

  function clearWindow() {
    elapsed = cost = draws = ticks = 0;
  }

  function reset() {
    nextDraw = lastDraw = stableWindows = 0;
    clearWindow();
  }

  function begin(now: number) {
    ticks++;
    if (now + 0.5 < nextDraw) return 0;
    const period = 1000 / LEVELS[level].fps;
    const delta = lastDraw ? now - lastDraw : period;
    nextDraw = (nextDraw && now - nextDraw < period ? nextDraw : now) + period;
    lastDraw = now;
    elapsed += delta;
    draws++;
    return Math.min(delta, 100) / 1000;
  }

  // 同时观察实际出帧间隔和绘图耗时。升档要求连续四个窗口都有余量，避免反复切换。
  function finish(drawMs: number) {
    cost += drawMs;
    if (elapsed < 1200) return false;
    const budget = 1000 / LEVELS[level].fps;
    const next = LEVELS[level + 1];
    const previous = level;
    if (elapsed / draws > budget * 1.25 || cost / draws > budget * 0.65) {
      level = Math.max(0, level - 1);
      stableWindows = 0;
    } else if (level < ceiling && ticks * 1000 / elapsed >= next.fps * 0.9 && cost / draws < (1000 / next.fps) * 0.32) {
      if (++stableWindows >= 4) level++;
    } else {
      stableWindows = 0;
    }
    clearWindow();
    if (previous === level) return false;
    stableWindows = 0;
    nextDraw = 0;
    return true;
  }

  return { get profile() { return LEVELS[level]; }, begin, finish, reset };
}
