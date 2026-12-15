import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import test from 'node:test';
import { canPrefetch } from '../src/navigationPrefetch.ts';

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
