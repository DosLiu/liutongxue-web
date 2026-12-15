import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import test from 'node:test';
import { canPrefetch } from '../src/navigationPrefetch.ts';
import { TESTIMONIALS } from '../src/constants/testimonials.ts';
import { createStandbyQuality, standbyCeiling } from '../src/components/roadshow/standbyQuality.ts';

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

test('集思录书桌使用缩略图，每本书的资料独立打包', () => {
  const html = page('/meditations/');
  const assets = readdirSync(dist('/assets/'));
  const starters = entries(html).filter(path => path.endsWith('.js'));
  const source = new URL('../src/data/meditations/', import.meta.url);
  const details = readdirSync(source).filter(name => name.endsWith('.ts'));
  assert.ok(details.length > 0);
  assert.doesNotMatch(html, /(?:src|href)="[^"]+-cover-[^"]+\.webp"/);
  for (const file of details) {
    const id = file.slice(0, -3);
    const thumb = assets.find(name => name.startsWith(id + '-thumb-') && name.endsWith('.webp'));
    const cover = assets.find(name => name.startsWith(id + '-cover-') && name.endsWith('.webp'));
    const chunk = assets.find(name => name.startsWith(id + '-') && name.endsWith('.js'));
    assert.ok(thumb && cover && chunk, id);
    assert.ok(html.includes(`src="/assets/${thumb}"`), id);
    assert.ok(statSync(dist('/assets/' + thumb)).size < statSync(dist('/assets/' + cover)).size, id);
    assert.ok(!starters.includes('/assets/' + chunk), id);
  }
});
