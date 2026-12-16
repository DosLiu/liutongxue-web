import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import test from 'node:test';
import { canPrefetch, installCoverPrefetch } from '../src/navigationPrefetch.ts';
import { TESTIMONIALS } from '../src/constants/testimonials.ts';
import { createStandbyQuality, standbyCeiling } from '../src/components/roadshow/standbyQuality.ts';
import { bookBounds, clampMobileCamera, DESKTOP_HOME, limitZoom, mobileFrame, MOBILE_HOME } from '../src/pages/meditationCamera.ts';

const dist = path => new URL(`../dist${path}`, import.meta.url);
const page = route => readFileSync(dist(route + 'index.html'), 'utf8');
const hints = html => JSON.parse(html.match(/id="navigation-assets">([^<]+)<\/script>/)?.[1]);
const entries = html => [...html.matchAll(/(?:src|href)="(\/assets\/[^"]+\.(?:js|css))"/g)].map(m => m[1]);

test('导航只预取目标页缺少的静态入口，排除当前页、动态分包和接口', () => {
  const routes = ['/', ...Object.keys(hints(page('/')))];
  assert.ok(routes.includes('/meditations/') && routes.includes('/figures/steve-jobs/'));
  for (const route of routes) {
    const html = page(route);
    const current = new Set(entries(html));
    assert.ok(current.size > 0);
    assert.doesNotMatch(html, /vendor-motion-|rel="prefetch"/);
    const targets = hints(html);
    assert.deepEqual(Object.keys(targets).sort(), routes.filter(r => r !== route).sort());
    for (const [target, paths] of Object.entries(targets)) {
      assert.match(target, /^\/(?!api\/)(?:[\w-]+\/)*$/);
      const missing = entries(page(target)).filter(path => !current.has(path));
      assert.deepEqual(paths.sort(), [...new Set(missing)].sort(), route + ' → ' + target);
    }
  }
});

test('省流量和慢速网络跳过预取', () => {
  assert.equal(canPrefetch({ saveData: true, effectiveType: '4g' }), false);
  for (const effectiveType of ['slow-2g', '2g', '3g']) {
    assert.equal(canPrefetch({ effectiveType }), false);
  }
  assert.equal(canPrefetch({ effectiveType: '4g' }), true);
  assert.equal(canPrefetch(), true);
});

test('书封在页面加载后的空闲期最多并发三张，切后台或弱网暂停，恢复后继续', t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const requests = [];
  const idle = new Set();
  const connection = Object.assign(new EventTarget(), { effectiveType: '4g', saveData: false });
  const document = Object.assign(new EventTarget(), { readyState: 'loading', hidden: false });
  const window = Object.assign(new EventTarget(), {
    setTimeout, clearTimeout,
    requestIdleCallback(fn) { idle.add(fn); return fn; },
    cancelIdleCallback(fn) { idle.delete(fn); }
  });
  const globals = {
    document, window, navigator: { connection, onLine: true },
    Image: class { constructor() { requests.push(this); } }
  };
  for (const [name, value] of Object.entries(globals)) {
    const original = Object.getOwnPropertyDescriptor(globalThis, name);
    Object.defineProperty(globalThis, name, { value, configurable: true });
    t.after(() => {
      if (original) Object.defineProperty(globalThis, name, original);
      else delete globalThis[name];
    });
  }
  const flush = () => {
    for (const fn of [...idle]) { idle.delete(fn); fn(); }
  };
  const urls = ['a', 'b', 'c', 'd', 'e', 'f'];
  const dispose = installCoverPrefetch(urls);
  flush();
  assert.equal(requests.length, 0);
  document.readyState = 'complete';
  window.dispatchEvent(new Event('load'));
  assert.equal(requests.length, 0);
  flush();
  assert.deepEqual(requests.map(image => image.src), urls.slice(0, 3));
  assert.ok(requests.every(image => image.fetchPriority === 'low'));
  requests[0].onerror();
  document.hidden = true;
  flush();
  assert.equal(requests.length, 3);
  document.hidden = false;
  connection.saveData = true;
  document.dispatchEvent(new Event('visibilitychange'));
  flush();
  assert.equal(requests.length, 3);
  connection.saveData = false;
  connection.dispatchEvent(new Event('change'));
  flush();
  assert.deepEqual(requests.map(image => image.src), urls.slice(0, 4));
  requests[1].onload();
  dispose();
  requests[2].onload();
  t.mock.timers.tick(2000);
  flush();
  assert.equal(requests.length, 4);

  requests.length = 0;
  const stop = installCoverPrefetch(['retry']);
  flush();
  for (const [attempt, delay] of [500, 1500].entries()) {
    requests[attempt].onerror();
    t.mock.timers.tick(delay - 1);
    flush();
    assert.equal(requests.length, attempt + 1);
    t.mock.timers.tick(1);
    flush();
  }
  requests[2].onerror();
  t.mock.timers.tick(10000);
  flush();
  assert.deepEqual(requests.map(r => r.src), ['retry', 'retry', 'retry']);
  stop();
});

test('登录表单和样式独立打包，不进入初始页面和导航预取清单', () => {
  const assets = readdirSync(dist('/assets/'));
  for (const ext of ['js', 'css']) {
    const name = assets.find(file => file.startsWith('EmailLoginModal-') && file.endsWith('.' + ext));
    assert.ok(name);
    for (const route of ['/', ...Object.keys(hints(page('/')))]) {
      assert.ok(!page(route).includes(name), route);
    }
  }
});

test('灵言原文仅输出一次，案发现场的首图优先加载，首页复用时保持懒加载', () => {
  const home = page('/');
  const quotes = [...home.matchAll(/<p class="testimonial-text">([^<]*)<\/p>/g)];
  assert.deepEqual(quotes.map(m => m[1]), TESTIMONIALS.map(item => item.text));
  const preview = html => html.match(/<img class="mockup-browser-preview"[^>]+>/)?.[0];
  assert.match(preview(home), /loading="lazy"/);
  assert.match(home, /<link rel="preload" as="image"[^>]*resume-site-hero[^>]*media="[^"]+min-height/);
  const image = preview(page('/scene/'));
  assert.match(image, /loading="eager"/);
  assert.match(image, /fetchpriority="high"/i);
});

function simulate(quality, hz, seconds, drawMs, from = 0) {
  let frames = 0;
  let elapsed = 0;
  for (let n = 1; n <= hz * seconds; n++) {
    const dt = quality.begin(from + n * 1000 / hz);
    if (!dt) continue;
    frames++;
    elapsed += dt;
    quality.finish(drawMs);
  }
  return { frames, elapsed };
}

test('待机动画按真实时间推进，高刷屏限帧，小屏或低配置设备限制最高档', () => {
  for (const hz of [60, 120, 144, 240]) {
    const desktop = simulate(createStandbyQuality(standbyCeiling(900, false, 8, 8)), hz, 3, 1);
    assert.ok(Math.abs(desktop.frames - 180) <= 1);
    assert.ok(Math.abs(desktop.elapsed - 3) < 0.02);
  }
  for (const args of [[320, false], [800, true], [800, false, 4], [800, false, 8, 2]]) {
    const profile = createStandbyQuality(standbyCeiling(...args));
    assert.equal(simulate(profile, 120, 8, 1).frames, 240);
    assert.equal(profile.profile.name, 'balanced');
  }
});

test('持续卡顿或绘图过慢会逐级降档，恢复需稳定多个窗口，后台暂停不计入帧耗时', () => {
  const quality = createStandbyQuality(2);
  simulate(quality, 60, 1, 13);
  assert.equal(quality.profile.name, 'full');
  simulate(quality, 60, 1, 13, 1000);
  assert.equal(quality.profile.name, 'balanced');
  simulate(quality, 12, 3, 1, 2000);
  assert.equal(quality.profile.name, 'low');
  quality.reset();
  simulate(quality, 60, 3, 1, 50000);
  assert.equal(quality.profile.name, 'low');
  simulate(quality, 60, 3, 1, 53000);
  assert.equal(quality.profile.name, 'balanced');
  simulate(quality, 60, 6, 1, 56000);
  assert.equal(quality.profile.name, 'full');
});

test('集思录手机默认 36%，电脑保留原来的默认比例和缩放范围', () => {
  const html = page('/meditations/');
  assert.equal(MOBILE_HOME.scale, 0.36);
  assert.equal(DESKTOP_HOME.scale, 0.92);
  assert.match(html, /class="meditations-hud__val" data-desktop="92%" data-mobile="36%"/);
  assert.equal(limitZoom(0, null), 0.52);
  assert.equal(limitZoom(2, null), 1.32);
});

test('集思录手机横竖屏的全部和已点亮视图都留出边距，缩到下限不漂移', () => {
  const html = page('/meditations/');
  const cards = /class="med-book (is-lit|is-vellum)[^"]*"[^>]*style="left:([\d.-]+)px;top:([\d.-]+)px;--tilt:([\d.-]+deg)/g;
  const books = [...html.matchAll(cards)].map(([, kind, x, y, tilt]) => ({
    x: Number(x), y: Number(y), isLit: kind === 'is-lit', tilt
  }));
  assert.equal(books.length, html.match(/class="med-book /g).length);
  const all = bookBounds(books);
  const lit = bookBounds(books.filter(book => book.isLit));
  for (const [width, top, bottom] of [[360, 91, 622], [390, 91, 686], [430, 91, 774], [844, 100, 272]]) {
    const frame = mobileFrame(width, top, bottom, all, lit);
    const min = limitZoom(0, frame);
    assert.ok(min > 0 && min < frame.lit.scale && frame.lit.scale < MOBILE_HOME.scale);
    assert.equal(limitZoom(2, frame), 1.32);
    for (const [view, bounds] of [[frame.all, all], [frame.lit, lit]]) {
      const { scale, x, y } = clampMobileCamera(frame, all, frame.cx - view.x * view.scale, frame.cy - view.y * view.scale, view.scale);
      assert.ok(x + (bounds.x - bounds.width / 2) * scale >= 16);
      assert.ok(x + (bounds.x + bounds.width / 2) * scale <= width - 16);
      assert.ok(y + (bounds.y - bounds.height / 2) * scale >= top + 16);
      assert.ok(y + (bounds.y + bounds.height / 2) * scale <= bottom - 16);
    }
    assert.equal(min, frame.all.scale);
    assert.deepEqual(clampMobileCamera(frame, all, -1000, 1000, min), {
      x: frame.cx - all.x * min, y: frame.cy - all.y * min, scale: min
    });
  }
});

test('集思录书桌使用缩略图，每本书的资料独立打包', () => {
  const html = page('/meditations/');
  const assets = readdirSync(dist('/assets/'));
  const starters = entries(html).filter(path => path.endsWith('.js'));
  const source = new URL('../src/data/meditations/', import.meta.url);
  const details = readdirSync(source).filter(name => name.endsWith('.ts'));
  assert.ok(details.length > 0);
  const images = [...html.matchAll(/<img [^>]*-thumb-[^>]+>/g)].map(m => m[0]);
  assert.equal(images.length, details.length);
  assert.ok(images.every(tag => tag.includes('loading="eager"')));
  assert.equal(images.filter(tag => /fetchpriority="high"/i.test(tag)).length, 1);
  const home = page('/');
  assert.doesNotMatch(home, /(?:src|href)="[^"]+-(?:thumb|cover)-[^"]+\.webp"/);
  const homeScripts = entries(home).filter(path => path.endsWith('.js')).map(path => readFileSync(dist(path), 'utf8')).join('\n');
  assert.doesNotMatch(homeScripts, /\/assets\/[\w.-]+-cover-[\w-]+\.webp/);
  assert.doesNotMatch(html, /(?:src|href)="[^"]+-cover-[^"]+\.webp"/);
  for (const file of details) {
    const id = file.slice(0, -3);
    const thumb = assets.find(name => name.startsWith(id + '-thumb-') && name.endsWith('.webp'));
    const cover = assets.find(name => name.startsWith(id + '-cover-') && name.endsWith('.webp'));
    const chunk = assets.find(name => name.startsWith(id + '-') && name.endsWith('.js'));
    assert.ok(thumb && cover && chunk, id);
    assert.ok(html.includes(`src="/assets/${thumb}"`), id);
    assert.ok(homeScripts.includes('/assets/' + thumb), id);
    assert.ok(statSync(dist('/assets/' + thumb)).size < statSync(dist('/assets/' + cover)).size, id);
    assert.ok(!starters.includes('/assets/' + chunk), id);
  }
});
