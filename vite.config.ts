import { readdirSync } from 'node:fs';
import { relative, resolve } from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { isSceneLogPath, SCENE_LOGS_UNDER_MAINTENANCE } from './src/data/scene/routes';
import {
  createCriticalPageBreadcrumbStructuredData,
  createCriticalPageFaqStructuredData,
  createCriticalPagePrimaryStructuredData,
  criticalPageFallbackStyle,
  renderCriticalPageSnapshot,
  renderSceneLogMaintenancePage,
  resolveCriticalPageSeoMetadata
} from './src/seo/criticalPageContent';

const trimTrailingSlash = (value: string) => value.replace(/\/+$/, '');

const toCanonicalPath = (filename?: string, pagePath?: string) => {
  if (filename) {
    const relativeFilename = relative(__dirname, filename).replace(/\\/g, '/');

    if (relativeFilename === 'index.html') {
      return '/';
    }

    if (relativeFilename.endsWith('/index.html')) {
      return `/${relativeFilename.slice(0, -'/index.html'.length)}/`;
    }
  }

  if (!pagePath || pagePath === '/' || pagePath === '/index.html') {
    return '/';
  }

  if (pagePath.endsWith('/index.html')) {
    return pagePath.slice(0, -'index.html'.length);
  }

  if (pagePath.endsWith('.html')) {
    return pagePath;
  }

  return pagePath.endsWith('/') ? pagePath : `${pagePath}/`;
};

const buildAbsoluteUrl = (siteUrl: string, pathname: string) => (pathname === '/' ? `${siteUrl}/` : `${siteUrl}${pathname}`);

const extractTagContent = (html: string, pattern: RegExp) => html.match(pattern)?.[1]?.trim() || '';
const escapeHtml = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const applyHeadMetadata = (html: string, title: string, description: string) => {
  const safeTitle = escapeHtml(title);
  const safeDescription = escapeHtml(description);

  let nextHtml = html.replace(/<title>[\s\S]*?<\/title>/i, () => `<title>${safeTitle}</title>`);

  if (/<meta\s+name=["']viewport["']/i.test(nextHtml)) {
    nextHtml = nextHtml.replace(
      /<meta\s+name=["']viewport["']\s+content=["'][\s\S]*?["']\s*\/?>/i,
      () => '<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover, interactive-widget=resizes-content" />'
    );
  }

  if (/<meta\s+name=["']description["']/i.test(nextHtml)) {
    nextHtml = nextHtml.replace(
      /<meta\s+name=["']description["']\s+content=["'][\s\S]*?["']\s*\/?>/i,
      () => `<meta name="description" content="${safeDescription}" />`
    );
  } else {
    nextHtml = nextHtml.replace('</head>', () => `    <meta name="description" content="${safeDescription}" />\n  </head>`);
  }

  return nextHtml;
};

const injectRootSnapshot = (html: string, pathname: string, baseUrl: string) => {
  const snapshotHtml = renderCriticalPageSnapshot(pathname, baseUrl);

  if (!snapshotHtml) {
    return html;
  }

  return html.replace('<div id="root"></div>', () => `<div id="root">${snapshotHtml}</div>`);
};

// 正式口径：ai.liutongxue.com.cn（Vercel 托管；原 jianli.liutongxue.com.cn 已归简历网站使用，GitHub Pages 为不收录镜像）
const canonicalSiteUrl = trimTrailingSlash(process.env.VITE_CANONICAL_SITE_URL || 'https://ai.liutongxue.com.cn');
const siteUrl = trimTrailingSlash(process.env.VITE_SITE_URL || canonicalSiteUrl);
// 可选开关：VITE_FORCE_NOINDEX=1 可强制整站 noindex（当前部署未启用）
const isNonCanonicalBuild = siteUrl !== canonicalSiteUrl || process.env.VITE_FORCE_NOINDEX === '1';
const nonCanonicalRobotsContent = 'noindex, nofollow, noarchive, nosnippet, noimageindex';
const defaultSocialImagePath = '/og/liutongxue-share.png';

const collectHtmlFiles = (directory: string): string[] =>
  readdirSync(directory, { withFileTypes: true })
    .flatMap((entry) => {
      const entryPath = resolve(directory, entry.name);
      if (entry.isDirectory()) {
        return collectHtmlFiles(entryPath);
      }
      return entry.isFile() && entry.name.endsWith('.html') ? [entryPath] : [];
    })
    .sort();

const htmlInputs = [
  resolve(__dirname, 'index.html'),
  ...['figures', 'scene', 'meditations', 'roadshow'].flatMap((directory) => collectHtmlFiles(resolve(__dirname, directory)))
];

let buildBaseUrl = '/';

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'scene-log-maintenance',
      transformIndexHtml: {
        order: 'pre',
        handler(html, ctx) {
          const pathname = toCanonicalPath(ctx.filename, ctx.path);
          if (!SCENE_LOGS_UNDER_MAINTENANCE || !isSceneLogPath(pathname)) return html;

          // Replace the entry before Vite discovers its scripts and log data.
          return renderSceneLogMaintenancePage(
            buildAbsoluteUrl(canonicalSiteUrl, pathname),
            `${buildBaseUrl}scene/`,
            isNonCanonicalBuild ? nonCanonicalRobotsContent : 'noindex, follow'
          );
        }
      }
    },
    {
      name: 'inject-seo-tags',
      configResolved(config) {
        buildBaseUrl = config.base;
      },
      transformIndexHtml(html, ctx) {
        const pathname = toCanonicalPath(ctx.filename, ctx.path);
        if (SCENE_LOGS_UNDER_MAINTENANCE && isSceneLogPath(pathname)) return html;

        const canonicalPath = pathname;
        const absoluteUrl = buildAbsoluteUrl(canonicalSiteUrl, canonicalPath);
        const rawTitle = extractTagContent(html, /<title>([\s\S]*?)<\/title>/i) || 'Liutongxue';
        const rawDescription = extractTagContent(html, /<meta\s+name=["']description["']\s+content=["']([\s\S]*?)["']\s*\/?>/i);
        const seoMeta = resolveCriticalPageSeoMetadata(canonicalPath, rawTitle, rawDescription);
        const socialImageUrl = buildAbsoluteUrl(canonicalSiteUrl, defaultSocialImagePath);
        const socialImageAlt = `刘同学（Liutongxue）分享图：${seoMeta.socialTitle}`;
        const htmlWithSnapshot = isSceneLogPath(pathname) ? injectRootSnapshot(html, pathname, buildBaseUrl) : html;
        const htmlWithMetadata = applyHeadMetadata(htmlWithSnapshot, seoMeta.title, seoMeta.description);
        const hasCriticalSnapshot = htmlWithSnapshot !== html;
        const primaryStructuredData = createCriticalPagePrimaryStructuredData(canonicalPath, absoluteUrl, canonicalSiteUrl);
        const breadcrumbStructuredData = createCriticalPageBreadcrumbStructuredData(canonicalPath, absoluteUrl, canonicalSiteUrl);
        const criticalPageFaqStructuredData = createCriticalPageFaqStructuredData(canonicalPath, absoluteUrl);

        return {
          html: htmlWithMetadata,
          tags: [
            ...(hasCriticalSnapshot
              ? [
                  {
                    tag: 'style',
                    children: criticalPageFallbackStyle,
                    injectTo: 'head-prepend' as const
                  }
                ]
              : [
                  {
                    tag: 'style',
                    children:
                      pathname === '/figures/' || pathname === '/roadshow/'
                        ? 'html,body{margin:0;background:#000000;color:#f5f5f7;}'
                        : 'html,body{margin:0;background:#ffffff;color:#1d1d1f;}',
                    injectTo: 'head-prepend' as const
                  },
                  ...(pathname === '/'
                    ? [
                        {
                          tag: 'noscript',
                          children:
                            '<style>.tools-showcase-section *,.testimonials-section *,.features-section *,.contact-section *{opacity:1!important;transform:none!important;}</style>',
                          injectTo: 'head' as const
                        }
                      ]
                    : [])
                ]),
            // 零外链纯原生字体栈（SF Pro / 苹方 / HarmonyOS Sans / MiSans / Segoe UI / 微软雅黑），避免第三方字体镜像拖慢加载与触发 FOUT
            {
              tag: 'link',
              attrs: {
                rel: 'icon',
                type: 'image/svg+xml',
                href: '/favicon.svg'
              },
              injectTo: 'head'
            },
            {
              tag: 'link',
              attrs: {
                rel: 'apple-touch-icon',
                sizes: '180x180',
                href: '/apple-touch-icon.png'
              },
              injectTo: 'head'
            },
            {
              tag: 'meta',
              attrs: {
                name: 'theme-color',
                content: pathname === '/figures/' || pathname === '/roadshow/' ? '#000000' : '#ffffff'
              },
              injectTo: 'head'
            },
            {
              tag: 'meta',
              attrs: {
                name: 'color-scheme',
                content: pathname === '/figures/' || pathname === '/roadshow/' ? 'dark' : 'light'
              },
              injectTo: 'head'
            },
            {
              tag: 'meta',
              attrs: {
                name: 'author',
                content: '刘同学（Liutongxue）'
              },
              injectTo: 'head'
            },
            ...(seoMeta.keywords
              ? [
                  {
                    tag: 'meta',
                    attrs: {
                      name: 'keywords',
                      content: seoMeta.keywords
                    },
                    injectTo: 'head' as const
                  }
                ]
              : []),
            {
              tag: 'link',
              attrs: {
                rel: 'canonical',
                href: absoluteUrl
              },
              injectTo: 'head'
            },
            {
              tag: 'link',
              attrs: {
                rel: 'alternate',
                hreflang: 'zh-CN',
                href: absoluteUrl
              },
              injectTo: 'head'
            },
            {
              tag: 'link',
              attrs: {
                rel: 'alternate',
                hreflang: 'x-default',
                href: absoluteUrl
              },
              injectTo: 'head'
            },
            {
              tag: 'link',
              attrs: {
                rel: 'alternate',
                type: 'text/plain',
                href: buildAbsoluteUrl(canonicalSiteUrl, '/llms.txt'),
                title: 'LLMs.txt'
              },
              injectTo: 'head'
            },
            {
              tag: 'meta',
              attrs: {
                property: 'og:site_name',
                content: '刘同学'
              },
              injectTo: 'head'
            },
            {
              tag: 'meta',
              attrs: {
                property: 'og:type',
                content: seoMeta.ogType
              },
              injectTo: 'head'
            },
            {
              tag: 'meta',
              attrs: {
                property: 'og:locale',
                content: 'zh_CN'
              },
              injectTo: 'head'
            },
            {
              tag: 'meta',
              attrs: {
                property: 'og:title',
                content: seoMeta.title
              },
              injectTo: 'head'
            },
            {
              tag: 'meta',
              attrs: {
                property: 'og:description',
                content: seoMeta.description
              },
              injectTo: 'head'
            },
            {
              tag: 'meta',
              attrs: {
                property: 'og:url',
                content: absoluteUrl
              },
              injectTo: 'head'
            },
            {
              tag: 'meta',
              attrs: {
                property: 'og:image',
                content: socialImageUrl
              },
              injectTo: 'head'
            },
            {
              tag: 'meta',
              attrs: {
                property: 'og:image:secure_url',
                content: socialImageUrl
              },
              injectTo: 'head'
            },
            {
              tag: 'meta',
              attrs: {
                property: 'og:image:type',
                content: 'image/png'
              },
              injectTo: 'head'
            },
            {
              tag: 'meta',
              attrs: {
                property: 'og:image:width',
                content: '1200'
              },
              injectTo: 'head'
            },
            {
              tag: 'meta',
              attrs: {
                property: 'og:image:height',
                content: '630'
              },
              injectTo: 'head'
            },
            {
              tag: 'meta',
              attrs: {
                property: 'og:image:alt',
                content: socialImageAlt
              },
              injectTo: 'head'
            },
            {
              tag: 'meta',
              attrs: {
                name: 'twitter:card',
                content: 'summary_large_image'
              },
              injectTo: 'head'
            },
            {
              tag: 'meta',
              attrs: {
                name: 'twitter:title',
                content: seoMeta.title
              },
              injectTo: 'head'
            },
            {
              tag: 'meta',
              attrs: {
                name: 'twitter:description',
                content: seoMeta.description
              },
              injectTo: 'head'
            },
            {
              tag: 'meta',
              attrs: {
                name: 'twitter:image',
                content: socialImageUrl
              },
              injectTo: 'head'
            },
            {
              tag: 'meta',
              attrs: {
                name: 'twitter:image:alt',
                content: socialImageAlt
              },
              injectTo: 'head'
            },
            ...(seoMeta.ogType === 'article'
              ? [
                  {
                    tag: 'meta',
                    attrs: {
                      property: 'article:published_time',
                      content: seoMeta.publishedTime
                    },
                    injectTo: 'head' as const
                  },
                  {
                    tag: 'meta',
                    attrs: {
                      property: 'article:modified_time',
                      content: seoMeta.modifiedTime
                    },
                    injectTo: 'head' as const
                  },
                  {
                    tag: 'meta',
                    attrs: {
                      property: 'article:section',
                      content: seoMeta.articleSection
                    },
                    injectTo: 'head' as const
                  }
                ]
              : []),
            ...(!isNonCanonicalBuild
              ? [
                  {
                    tag: 'meta',
                    attrs: {
                      name: 'robots',
                      content: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
                    },
                    injectTo: 'head' as const
                  }
                ]
              : []),
            ...(isNonCanonicalBuild
              ? [
                  {
                    tag: 'meta',
                    attrs: {
                      name: 'robots',
                      content: nonCanonicalRobotsContent
                    },
                    injectTo: 'head' as const
                  },
                  {
                    tag: 'meta',
                    attrs: {
                      name: 'googlebot',
                      content: nonCanonicalRobotsContent
                    },
                    injectTo: 'head' as const
                  },
                  {
                    tag: 'meta',
                    attrs: {
                      name: 'bingbot',
                      content: nonCanonicalRobotsContent
                    },
                    injectTo: 'head' as const
                  }
                ]
              : []),
            ...(primaryStructuredData
              ? [
                  {
                    tag: 'script',
                    attrs: {
                      type: 'application/ld+json'
                    },
                    children: JSON.stringify(primaryStructuredData),
                    injectTo: 'head' as const
                  }
                ]
              : []),
            ...(breadcrumbStructuredData
              ? [
                  {
                    tag: 'script',
                    attrs: {
                      type: 'application/ld+json'
                    },
                    children: JSON.stringify(breadcrumbStructuredData),
                    injectTo: 'head' as const
                  }
                ]
              : []),
            ...(criticalPageFaqStructuredData
              ? [
                  {
                    tag: 'script',
                    attrs: {
                      type: 'application/ld+json'
                    },
                    children: JSON.stringify(criticalPageFaqStructuredData),
                    injectTo: 'head' as const
                  }
                ]
              : [])
          ]
        };
      }
    }
  ],
  base: '/',
  build: {
    rollupOptions: {
      input: htmlInputs,
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return undefined;
          if (/[\\/]node_modules[\\/](react|react-dom|scheduler)[\\/]/.test(id)) {
            return 'vendor-react';
          }
          if (/[\\/]node_modules[\\/](motion|framer-motion)[\\/]/.test(id)) {
            return 'vendor-motion';
          }
          return undefined;
        }
      }
    }
  }
});
