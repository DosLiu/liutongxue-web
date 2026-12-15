import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'vite';

const scriptDir = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(scriptDir, '..');
const distDir = resolve(repoRoot, 'dist');
const tempSsrDir = resolve(repoRoot, '.ssg-temp');
const ssrEntry = resolve(repoRoot, 'src/ssg/renderPage.tsx');

const routeToHtmlFile = (route) =>
  route === '/' ? resolve(distDir, 'index.html') : resolve(distDir, route.slice(1), 'index.html');

try {
  await build({
    configFile: resolve(repoRoot, 'vite.config.ts'),
    logLevel: 'silent',
    build: {
      ssr: ssrEntry,
      outDir: tempSsrDir,
      emptyOutDir: true,
      ssrEmitAssets: false,
      rollupOptions: {
        input: ssrEntry,
        output: {
          entryFileNames: 'renderPage.mjs'
        }
      }
    }
  });

  const ssrModuleUrl = pathToFileURL(resolve(tempSsrDir, 'renderPage.mjs')).href;
  const { renderPage, SSG_ROUTES } = await import(ssrModuleUrl);

  // 仅使用本次构建的静态页面和入口资源。书籍详情、弹窗等动态分包不参与导航预取。
  const pages = new Map();
  for (const route of SSG_ROUTES) {
    const htmlPath = routeToHtmlFile(route);
    if (!existsSync(htmlPath)) {
      throw new Error(`SSG 目标页面不存在: ${htmlPath}`);
    }
    const rawHtml = readFileSync(htmlPath, 'utf8');
    const head = rawHtml.split('</head>')[0];
    const assets = new Set();
    for (const [tag] of head.matchAll(/<(?:script|link)\b[^>]*>/g)) {
      if (!/(?:type="module"|rel="(?:stylesheet|modulepreload)")/.test(tag)) continue;
      const path = tag.match(/(?:src|href)="(\/assets\/[\w.-]+\.(?:js|css))"/)?.[1];
      if (path) assets.add(path);
    }
    pages.set(route, { htmlPath, rawHtml, assets });
  }

  for (const [route, { htmlPath, rawHtml, assets }] of pages) {
    const renderedHtml = renderPage(route);
    if (!renderedHtml || renderedHtml.trim().length === 0) {
      throw new Error(`SSG 渲染结果为空: ${route}`);
    }

    const rootPlaceholder = '<div id="root"></div>';
    if (!rawHtml.includes(rootPlaceholder)) {
      throw new Error(`未在 ${htmlPath} 中找到空挂载点 ${rootPlaceholder}`);
    }

    const targets = {};
    for (const [target, page] of pages) {
      if (target !== route) targets[target] = [...page.assets].filter(path => !assets.has(path));
    }
    const hints = `<script type="application/json" id="navigation-assets">${JSON.stringify(targets)}</script>`;
    const finalHtml = rawHtml
      .replace('</head>', () => `${hints}\n  </head>`)
      .replace(rootPlaceholder, () => `<div id="root">${renderedHtml}</div>`);
    writeFileSync(htmlPath, finalHtml, 'utf8');
  }

  console.log(`SSG pre-render completed: ${pages.size} pages rendered into dist/.`);
} finally {
  rmSync(tempSsrDir, { recursive: true, force: true });
}
