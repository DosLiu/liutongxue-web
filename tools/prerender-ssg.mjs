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

  let renderedCount = 0;

  for (const route of SSG_ROUTES) {
    const htmlPath = routeToHtmlFile(route);
    if (!existsSync(htmlPath)) {
      throw new Error(`SSG 目标页面不存在: ${htmlPath}`);
    }

    const renderedHtml = renderPage(route);
    if (!renderedHtml || renderedHtml.trim().length === 0) {
      throw new Error(`SSG 渲染结果为空: ${route}`);
    }

    const rawHtml = readFileSync(htmlPath, 'utf8');
    const rootPlaceholder = '<div id="root"></div>';
    if (!rawHtml.includes(rootPlaceholder)) {
      throw new Error(`未在 ${htmlPath} 中找到空挂载点 ${rootPlaceholder}`);
    }

    const finalHtml = rawHtml.replace(rootPlaceholder, () => `<div id="root">${renderedHtml}</div>`);
    writeFileSync(htmlPath, finalHtml, 'utf8');
    renderedCount += 1;
  }

  console.log(`SSG pre-render completed: ${renderedCount} pages rendered into dist/.`);
} finally {
  rmSync(tempSsrDir, { recursive: true, force: true });
}
