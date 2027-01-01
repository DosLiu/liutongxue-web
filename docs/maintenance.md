# 维护指南

[README](../README.md) 介绍项目本身和启动方法。本文是改动手册：改某块内容该动哪些文件、哪些地方要同步、发布前要核对什么。

> 约定：下文路径都相对仓库根目录。「同步清单」中漏掉任何一项，`npm run check` 基本都会报错，提交前务必跑一次。

## 1. 先了解的几条约定

- **多页入口**：每个页面对应一个 `index.html` 入口和一个 `src/<入口>.tsx` 挂载脚本。Vite 会自动收集根目录下 `index.html` 以及 `figures/`、`scene/`、`meditations/`、`roadshow/` 中所有 `index.html`，新增页面不需要修改 `vite.config.ts`。
- **SSG 与水合**：`src/ssg/renderPage.tsx` 中的 `SSG_ROUTES` 会在构建时预渲染进 `dist/`，挂载脚本检测到 `#root` 已有内容时用 `hydrateRoot` 水合。因此组件首屏渲染不能依赖 `window`、`localStorage` 等浏览器 API，这类逻辑要放进 `useEffect`。
- **站内预取** 由 [prerender-ssg.mjs](../tools/prerender-ssg.mjs) 根据构建产物生成目标页清单。[navigationPrefetch.ts](../src/navigationPrefetch.ts) 在鼠标停留 100ms、键盘聚焦或触摸按下后，低优先级预取目标 HTML 和未加载的入口 JS、CSS。每页最多预取 3 个不同目标，浏览器报告省流量、离线或 3G 及以下时跳过。
- **前后端共享代码**：`api/_lib/*.js` 是纯 JS 加同名 `.d.ts`，服务端和前端都会引用。例如 `src/features/figure-chat/core.ts` 直接 re-export `api/_lib/figure-chat.js`。修改函数签名时，要同步更新 `.d.ts`。只能在服务端运行的模块（`bookshelf-skill.js`、`remote-skill.js`、`digital-human-skill.js`、`auth.js`）不能被前端引用。
- **视觉规范**：样式改动遵循 [DESIGN.md](../DESIGN.md)。整体为 Apple 风格，颜色只用 CSS 变量，不使用 `transition: all`，移动端用 `100dvh`，输入框字号不小于 16px。

## 2. 内容入口速查

| 要改的内容 | 文件 |
| --- | --- |
| 导航、「关于我的」菜单、联系锚点、站内路径 | [site.ts](../src/site.ts)、[SiteHeader.tsx](../src/components/SiteHeader.tsx)、[SiteFooter.tsx](../src/components/SiteFooter.tsx)、[BrandWordmark.tsx](../src/components/BrandWordmark.tsx) |
| 首页首屏（黑胶唱片） | [HomeHeroVinylSection.tsx](../src/components/HomeHeroVinylSection.tsx) 逐段计算 AI 螺旋路线，文字和拖尾共用路径，由 Web Animations API 播放 |
| 首页项目卡片 | [toolsShowcase.ts](../src/constants/toolsShowcase.ts)，展示组件为 [ToolsSection.tsx](../src/components/ToolsSection.tsx) |
| 首页「数智灵言」语录 | [testimonials.ts](../src/constants/testimonials.ts) 保存原文，[TestimonialsSection.tsx](../src/components/TestimonialsSection.tsx) 控制分行和速度。三行卡片等宽，进入视口后按实际宽度补齐滚动副本 |
| 首页「数智履痕」 | [FeatureCardsSection.tsx](../src/components/FeatureCardsSection.tsx) |
| 首页联系区与二维码 | [StartBuildingSection.tsx](../src/components/StartBuildingSection.tsx)、[src/assets/contact/](../src/assets/contact/) |
| 案发现场作品卡片 | [sceneProjects.ts](../src/constants/sceneProjects.ts)，插图在 [ProjectCardMockup.tsx](../src/components/ProjectCardMockup.tsx) 中按 `id` 匹配。案发现场首卡传入 `priority`，首页按屏幕高度选择预加载或懒加载。修改首页首屏高度时同步核对 `media` 条件 |
| 本地 AI 群组演示 | [LocalAiGroupPage.tsx](../src/features/local-ai-group/LocalAiGroupPage.tsx)、[demoData.ts](../src/features/local-ai-group/demoData.ts) |
| 思维现场列表 | [FiguresPage.tsx](../src/pages/FiguresPage.tsx) |
| 人物对话页 | [FigureChatPage.tsx](../src/features/figure-chat/FigureChatPage.tsx)、[shared.ts](../src/features/figure-chat/shared.ts) |
| 集思录书目与书桌 | [meditationsBooks.ts](../src/data/meditationsBooks.ts)、[MeditationsPage.tsx](../src/pages/MeditationsPage.tsx) |
| 路演大厅 | [roadshowDecks.ts](../src/data/roadshowDecks.ts)、[RoadshowPage.tsx](../src/pages/RoadshowPage.tsx)、[standbyRenderer.ts](../src/components/roadshow/standbyRenderer.ts) |
| 页面 SEO、结构化数据、日志维护页 | [criticalPageContent.ts](../src/seo/criticalPageContent.ts) |

**卡片状态字段**（`sceneProjects.ts` / `toolsShowcase.ts` 通用）：

| 字段 | 效果 |
| --- | --- |
| `href` | 点击跳转的地址，`toolsShowcase` 中站外链接加 `isExternal` |
| `qr` | 点击后弹窗显示二维码，不跳转 |
| `underMaintenance` | 卡片贴上「检修中」封条，禁止点击 |
| `isPlaceholder` | 作为版式占位卡片 |

## 3. 新增页面 / 路由的同步清单

1. 新建 HTML 入口 `<路径>/index.html`，按页面主题填写 `<title>` 和 `description` 作为兜底，并引用对应的 `src/<入口>.tsx`。
2. 新建挂载脚本，写法参照 [meditations.tsx](../src/meditations.tsx)：`hydrateRoot` / `createRoot` 二选一，外层包 `SiteRuntime`。
3. 在 [site.ts](../src/site.ts) 的 `sitePaths` 中加入路径，站内链接一律引用这里。需要出现在导航中时，更新 `siteNavItems` 或 `siteAboutMenu`。
4. 需要预渲染时，在 [renderPage.tsx](../src/ssg/renderPage.tsx) 的 `SSG_ROUTES` 和 `renderPage` 中登记该路由。
5. 在 [criticalPageContent.ts](../src/seo/criticalPageContent.ts) 中补充页面元数据、FAQ 和结构化数据。
6. 在 [sitemap.xml](../public/sitemap.xml) 中加入正式网址（smoke check 会核对 sitemap 与真实入口是否一一对应）。
7. 关键页面要加进 [smoke-check.mjs](../tools/smoke-check.mjs) 的 `requiredEntries`，并在 [llms.txt](../public/llms.txt) / [llms-full.txt](../public/llms-full.txt) 中写上简介。
8. 深色页面（目前是 `/figures/`、`/roadshow/`）需要在 [vite.config.ts](../vite.config.ts) 中把 `theme-color`、`color-scheme` 和首屏背景的判断条件一并加上。

## 4. 思维现场：人物对话

### 结构

- 6 个人物页共用 [figure-chat.tsx](../src/figure-chat.tsx) 入口，HTML 中的 `body[data-figure-id]` 决定显示哪个人物。
- 前端分两层配置：[shared.ts](../src/features/figure-chat/shared.ts) 存放标题、助手标签、额度存储 key 和演示回复；[FigureChatPage.tsx](../src/features/figure-chat/FigureChatPage.tsx) 中的 `FIGURE_PRESENTATION_META` 存放头像、裁切位置、开场白和推荐问题。
- 服务端：[figure-chat.js](../api/_lib/figure-chat.js) 中的 `FIGURE_CHAT_MODEL_DEFINITIONS` 维护内置提示词、温度、演示回复和直出规则（马斯克、张一鸣有 `resolveDirectReply`），`normalizeFigureChatId` 是人物 ID 白名单。

### 新增人物

| # | 文件 | 改动 |
| --- | --- | --- |
| 1 | `figures/<id>/index.html` | 复制 [alan-turing/index.html](../figures/alan-turing/index.html)，修改 `data-figure-id` |
| 2 | [site.ts](../src/site.ts) | 新增 `sitePaths.figures<Name>` |
| 3 | `src/assets/figures/<id>.webp` | 头像（webp），裁切位置通过 `avatarObjectPosition` / `avatarPosition` 调整 |
| 4 | [FiguresPage.tsx](../src/pages/FiguresPage.tsx) | 加入 `figureEntries`（商业人物）或 `pioneerFigureEntries`（先驱） |
| 5 | [shared.ts](../src/features/figure-chat/shared.ts) | 在 `figureChatConfigs` 中加一项，`storageKey` 使用共享 key |
| 6 | [FigureChatPage.tsx](../src/features/figure-chat/FigureChatPage.tsx) | 在 `FIGURE_PRESENTATION_META` 中加一项，并 import 头像 |
| 7 | [figure-chat.js](../api/_lib/figure-chat.js) | 编写提示词和演示回复，登记到 `FIGURE_CHAT_MODEL_DEFINITIONS` 与 `normalizeFigureChatId` |
| 8 | [figure-chat.d.ts](../api/_lib/figure-chat.d.ts) | 在 `FigureChatId` 联合类型中加入新 ID，同时导出新的 mock 函数类型 |
| 9 | [criticalPageContent.ts](../src/seo/criticalPageContent.ts) | 在 `FigureId` 类型和 `figureSeoDefinitions` 中各加一项 |
| 10 | [renderPage.tsx](../src/ssg/renderPage.tsx)、[smoke-check.mjs](../tools/smoke-check.mjs) | 在 `SSG_ROUTES` 和 `requiredEntries` 中加入新路由 |
| 11 | [sitemap.xml](../public/sitemap.xml)、[llms.txt](../public/llms.txt)、[llms-full.txt](../public/llms-full.txt) | 加入正式网址和简介 |
| 12 | （可选）[remote-skill.js](../api/_lib/remote-skill.js) | 有对应的 Fork Skill 仓库时登记 `repository` / `branch` / `files`，并补充 [test-remote-figure-skill.mjs](../tools/test-remote-figure-skill.mjs) |

完成后运行 `npm run check`，打开新页面核对头像、开场白、演示回复，以及请求体中的 `figureId`。

### 远程人物 Skill（Fork 热加载）

[remote-skill.js](../api/_lib/remote-skill.js) 按人物 ID 从 `DosLiu/*` 的 Fork 仓库拉取 `SKILL.md`（以及可选的 `references/*`）：

| 人物 | 仓库 | 分支 |
| --- | --- | --- |
| 乔布斯 | `DosLiu/steve-jobs-skill` | `main` |
| 马斯克 | `DosLiu/elon-musk-skill` | `main` |
| 张一鸣 | `DosLiu/zhang-yiming-skill` | `master` |
| 冯·诺依曼 | `DosLiu/vonneumann-skill` | `master` |
| 图灵 | `DosLiu/turing-skill` | `master` |

- 每 5 分钟检查一次更新。临时异常时，最多沿用 24 小时内上次成功的缓存；远端完全不可达时，退回 `figure-chat.js` 中的内置提示词。
- 读取时会剥离 frontmatter、`## 关于作者`、`## 版本检查` 等本地 CLI 段落，再叠加网页端安全护栏。
- 令牌优先级：`FIGURE_SKILL_GITHUB_TOKEN` → `DIGITAL_HUMAN_GITHUB_TOKEN`。细粒度令牌无权访问公开 Fork 时，会自动改走 `raw.githubusercontent.com`。设置 `FIGURE_SKILLS_REMOTE_ENABLED=false` 可强制只用内置提示词。
- 远程 Skill 生效期间，马斯克和张一鸣的直出规则会跳过，全部交给模型回答。
- 上游有更新时，在对应 Fork 仓库点击 **Sync fork**，线上最多 5 分钟后生效。

### 刘同学数字分身

[digital-human-skill.js](../api/_lib/digital-human-skill.js) 使用 `DIGITAL_HUMAN_GITHUB_TOKEN` 读取私有仓库 `DosLiu/liudongsheng-skill`（`main`）中的 `SKILL.md`、`references/profile.md`、`references/evidence.md`，同一次刷新固定读取同一个提交。刷新和缓存策略与远程 Skill 相同；令牌失效时不再使用缓存。

每次对话还会通过书架路由挑书（见下一节），把选中书的方法论作为附录追加到提示词中。这一步失败时只用核心资料，对话不受影响。

页面显示「资料已连接」，说明健康检查通过（`GET /api/chat?figureId=liu-dongsheng`）。要确认模型可用，需要实际发送一条消息。资料会交给模型服务，发布前确认其中内容适合对外。

## 5. 集思录（书架）

### 数据流

```mermaid
flowchart LR
  A["MeditationsPage"] -->|"figureId: bookshelf, bookId"| B["/api/chat"]
  B --> C{"指定了 bookId?"}
  C -->|是| D["只加载该书 Skill"]
  C -->|"否 (all)"| E["关键词打分 + 可选 LLM 路由，最多 3 本"]
  D --> F["DosLiu/shujia-skill"]
  E --> F
  F -->|"失败"| G["单书兜底提示词 / BOOKSHELF_FALLBACK_SYSTEM_PROMPT"]
```

- [meditationsBooks.ts](../src/data/meditationsBooks.ts) 保存书目、封面、书桌坐标和详情加载函数。打开书籍后再加载 [对应详情](../src/data/meditations/)。服务端书目注册表（路由关键词、Skill 文件路径）是 [bookshelf-skill.js](../api/_lib/bookshelf-skill.js) 中的 `BOOKSHELF_SKILL_BOOKS`。
- 远端目录取自 `DosLiu/shujia-skill` 的 `index.json`。内置注册表中已有、但远端 `index.json` 尚未登记的书会被自动并入目录。
- `BOOKSHELF_SKILLS_ENABLED=false` 关闭远程书架，`BOOKSHELF_LLM_ROUTER_ENABLED=false` 只用关键词路由，`BOOKSHELF_ROUTER_MODEL` 指定选书模型（默认与对话模型相同）。智能选书等待模型返回结果，失败时沿用本地策略。

### 上架一本书

1. 把原图放在 `src/assets/meditations/<id>-cover.webp`。在装有 FFmpeg 的本机执行 `node tools/book-thumbnails.mjs <id>`，一并提交生成的 `thumbs/<id>-thumb.webp`。部署无需安装 FFmpeg。
2. 在 [meditationsBooks.ts](../src/data/meditationsBooks.ts) 中添加书目和坐标。书桌尺寸为 2760 × 1980。点亮时设置 `isLit: true`，导入 `thumbnailSrc` 和 `coverSrc`，填写 `thesis` 和 `loadDetails: () => import('./meditations/<id>')`。在 `src/data/meditations/<id>.ts` 中按 `MeditationBookDetails` 类型默认导出 `coreIdea`、`principles`、`scenarios`、`starterPrompts`。
3. [bookshelf-skill.js](../api/_lib/bookshelf-skill.js)：在 `BOOKSHELF_SKILL_BOOKS` 中加入同 `id` 的条目（`files`、`brief`、`aliases`、`strongTerms`、`sceneTerms`、`nonTriggers`）。
4. `DosLiu/shujia-skill` 仓库：提交 `<id>/SKILL.md`（以及可选的 `references/`），并更新 `index.json`。
5. （可选）[meditationsPreview.ts](../src/data/meditationsPreview.ts) 的 `buildLocalPreviewFallback` 中加入本地预览用的兜底回复。
6. 在 [test-bookshelf-skill.mjs](../tools/test-bookshelf-skill.mjs) 中补充路由用例，运行 `npm run check`。

## 6. 路演大厅

- **上架 PPT**：把单文件 HTML 版 PPT 放到 `public/roadshow/decks/<id>/index.html`，再在 [roadshowDecks.ts](../src/data/roadshowDecks.ts) 的 `ROADSHOW_DECKS` 中登记（`slot`、盒面标题、`totalSlides`、主色）。`/roadshow/decks/*` 由 `vercel.json` 设为 `noindex`，缓存 1 小时。
- **展位**：`ROADSHOW_WALL_SLOTS` 共有 4 个展位，右下角目前留空，写着「下一站 — 杭州」。上架第 4 盘时，要去掉该展位的 `emptyLabel`。
- **iframe 通信协议**：PPT 在巨幕 iframe 中放映，必须实现以下 `postMessage` 协议，可直接参照 [grok-bot-team](../public/roadshow/decks/grok-bot-team/index.html)：

| 方向 | 消息 | 内容 |
| --- | --- | --- |
| 宿主 → PPT | `ROADSHOW_HOST_CMD` | `cmd`：`next`、`prev`、`home`、`end`、`overview`、`fit` |
| PPT → 宿主 | `ROADSHOW_DECK_STATE` | `index`、`total`、`theme`（`dark` / `mist` / `light`）、`label`、`overview` |
| PPT → 宿主 | `ROADSHOW_DECK_CMD` | `cmd: 'toggleFocus' \| 'escape'` |

- **待机动画**：修改 `ROADSHOW_STANDBY_MODE`，可选 `tree`（粒子圣诞树，默认）、`earth`（粒子地球）、`torus`（蓝色光环）。只能在代码里切换，页面上不提供按钮。
- [standbyQuality.ts](../src/components/roadshow/standbyQuality.ts) 按 60、30、20 帧三个上限调整粒子采样和画布分辨率。小屏、触屏或硬件资源较少的设备最高使用 30 帧档。每 1.2 秒检查绘制耗时和实际帧间隔，连续四次有余量才升一档。调试时可查看待机画布的 `data-quality`。巨幕离屏、标签页隐藏或放映时停止粒子绘制。

## 7. AI 工作日志

[routes.ts](../src/data/scene/routes.ts) 中的 `SCENE_LOGS_UNDER_MAINTENANCE` 控制所有日志入口。启用维护时，构建会为汇总页、团队页和详情页生成「AI 工作日志正在整理」页面（`noindex, follow`），案发现场的日志卡片会贴上检修封条，sitemap 也需要移除对应条目。恢复时将开关设为 `false`，补回 sitemap 条目并部署。

| 团队 | 路径 | 列表数据 | 详情正文 |
| --- | --- | --- | --- |
| 数字居民 | `/scene/digital-resident/` | [digital-resident.ts](../src/data/scene/digital-resident.ts) | [digital-resident.detail.ts](../src/data/scene/digital-resident.detail.ts) |
| 博客运营 | `/scene/blog-ops/` | [blog-ops.ts](../src/data/scene/blog-ops.ts) | [blog-ops.detail.ts](../src/data/scene/blog-ops.detail.ts) |
| 站点运维 | `/scene/site-ops/` | [site-ops.ts](../src/data/scene/site-ops.ts) | [site-ops.detail.ts](../src/data/scene/site-ops.detail.ts) |

**新增一篇日志**：

1. 在该团队列表的 `logs` 中添加条目：`id`、`publishedAt`、`title`、`preview`、`summary`、`seoTitle`、`seoDescription`，可选 `detailTitle`。
2. 在对应的 `*.detail.ts` 中，按同一日期补充 `detailContent` 段落数组，可选 `detailImageAlt`、`detailImageCaption`、`sourceHref`、`sourceLabel`。
3. 复制[现有详情入口](../scene/blog-ops/2026-04-01/index.html)为 `scene/<团队>/<YYYY-MM-DD>/index.html`。
4. 封面放到 `src/assets/scene/<团队>/<YYYY-MM-DD>/cover.webp`，[assets.ts](../src/data/scene/assets.ts) 会自动匹配。
5. 日志开放时再加入 sitemap；如果篇数有变化，同步修改 `sceneProjects.ts` 中卡片上的「13 篇」。

**新增团队**：在 [types.ts](../src/data/scene/types.ts)、[routes.ts](../src/data/scene/routes.ts)、[catalog.ts](../src/data/scene/catalog.ts)、[runtime.ts](../src/data/scene/runtime.ts)、[assets.ts](../src/data/scene/assets.ts) 中注册，再补充集合页 HTML、`criticalPageContent.ts` 中的 `sceneSeoDefinitions`，以及 smoke check 的 `requiredEntries`。

## 8. 接口、额度与登录

### `/api/chat`

| 方法 | 作用 |
| --- | --- |
| `GET ?figureId=` | 健康检查，返回服务状态和当前额度，不扣次数 |
| `POST` | `{ figureId, bookId?, messages, stream? }`，保留最近 `FIGURE_CHAT_HISTORY_LIMIT`（12）条消息 |

人物与书架页面发送 `stream: true`。后端校验请求、预留额度、组装提示词后，以 `text/event-stream` 发送 `{ delta }` 正文片段，过滤上游 `reasoning_content`。最后一条 `{ result }` 包含校正后的完整回复、服务状态和结算后的额度。中途出错会尝试回滚并在结果里返回 `error`。缺少最终结果时，前端移除未完成的回复并恢复问题。未请求流式输出、直出、健康检查和流开始前的错误仍使用 JSON。

服务端变量 `OPENAI_REASONING_EFFORT` 只用于 DeepSeek V4 系列主回复。未配置时默认 `high`，可选 `low`、`high`、`max` 或 `none`（关闭思考）。设为 `auto`、留空或填写其他值时省略该字段，由服务商决定。变更 Vercel 变量后需要重新部署。选书路由保持独立。

服务端变量 `MODEL_CONNECT_TIMEOUT_MS` 控制选书和主回复每次建立连接的时限。默认值为 `30000` 毫秒，显式设为 `0` 可关闭 Undici 的建连计时器。只有主回复在建连超时、域名解析失败或连接被拒绝时，服务端才会等 300 毫秒后重试一次，两次共用一次额度预留。两次均超时，连接阶段可能耗时约 60 秒。若收到 HTTP 错误、开始读取回复或用户已断开，服务端不会重发。失败时按原流程退回额度。

连接建立后，应用不另设选书、思考或生成时限。选书期间也会续期游客额度预留，流每 15 秒发送一次心跳。平台仍有[函数运行时长上限](https://vercel.com/docs/functions/configuring-functions/duration)，上游服务也可能中断。健康检查、资料同步和 Redis 的独立超时保持不变。

排查时在 Vercel 函数日志搜索 `model_request_failed`。用 `stage` 区分选书（`router`）、建连（`connect`）、其他请求异常（`fetch`）、HTTP 错误（`http`）、读取中断（`read`）和空回复（`empty`）。`attempt` 表示当前尝试次数，`retry` 表示是否准备重试。日志只记录阶段、尝试次数、耗时、时限、状态码和已知错误码，省略请求内容、凭据与上游原始报错。

| 状态码 | 含义 |
| --- | --- |
| 200 | 正常回复；`mode: 'mock'` 表示演示回复，`reason` 说明原因 |
| 428 | 首次访问的游客还没有 Cookie，前端会自动重试 |
| 429 | 今日次数已用完 |
| 503 | 额度存储没有配置或出现故障，此时不会调用模型 |

前端默认请求同域的 `/api/chat`（见 [runtime.ts](../src/features/figure-chat/runtime.ts)）。分域部署时设置 `VITE_JOBS_CHAT_API_BASE_URL`，或优先级更高的 `VITE_CHAT_API_URL`，并在服务端 `ALLOWED_ORIGINS` 中加入前端来源。未配置时使用 [figure-chat.js](../api/_lib/figure-chat.js) 中的 `DEFAULT_ALLOWED_ORIGINS`。在 `localhost` 预览且接口不可用时，页面自动改用本地演示回复。

### 额度

- **游客**使用签名的 HttpOnly Cookie `liutongxue_guest`，有效期 1 年。所有人物和集思录共享每日 5 次额度，北京时间 0 点重置。Redis Hash 中的预留记录用 Lua 脚本原子提交或回滚。请求模型期间每 20 秒续期一次，异常退出后未续期的预留最多 55 秒失效。实现见 [guest-quota.js](../api/_lib/guest-quota.js)。
- **登录账号**：按 `subject` 计数，每日 `AUTH_DAILY_LIMIT` 次（默认 10），实现见 [quota.js](../api/_lib/quota.js)。
- 两种额度都依赖 `AUTH_SESSION_SECRET`、`AUTH_KV_ENABLED=true`、`KV_REST_API_URL` 和 `KV_REST_API_TOKEN`，缺一项都不会调用真实模型。

### 邮箱验证码登录（默认关闭）

列表、人物对话和集思录通过 [DeferredEmailLogin.tsx](../src/features/email-auth/DeferredEmailLogin.tsx) 在首次打开时加载表单及其 CSS。保留挂载的表单实例可延续验证码倒计时。新增登录入口时沿用这个组件，直接静态导入 `EmailLoginModal` 会让表单重新进入首屏。

1. 在 Resend 中验证 `mail.liutongxue.com.cn`。
2. 配置 `RESEND_API_KEY`、`RESEND_FROM_EMAIL`、`AUTH_SESSION_SECRET` 和 KV 变量。
3. 设置 `AUTH_LOGIN_ENABLED=true` 并重新部署。

首次用验证码确认邮箱后，用户可以填写会员名或留空。完成注册后，会员资料保存在现有 Redis 中，后续登录按同一 `subject` 读取资料和额度。已有的邮箱登录会话可以继续使用，下次验证邮箱时会完成首次会员注册。

邮箱登录由 `/api/auth/send-code`、`/api/auth/verify-code`、`/api/auth/complete-registration`、`/api/auth/me` 和 `/api/auth/logout` 提供。防刷参数包括 `AUTH_EMAIL_CODE_TTL_SECONDS`、`AUTH_EMAIL_COOLDOWN_SECONDS`、`AUTH_EMAIL_DAILY_SEND_LIMIT` 和 `AUTH_EMAIL_IP_HOURLY_SEND_LIMIT`。思维现场列表、人物页和集思录共用 [邮箱登录界面](../src/features/email-auth/) 和 [认证逻辑](../api/_lib/auth.js)。

## 9. SEO / GEO

- [vite.config.ts](../vite.config.ts) 在构建时为每个入口注入 title、description、canonical、hreflang、OG / Twitter、JSON-LD（主体、面包屑、FAQ）和 robots。内容来自 [criticalPageContent.ts](../src/seo/criticalPageContent.ts)，HTML 中的 `<title>` 和 `description` 只作兜底。
- `VITE_SITE_URL` 与 `VITE_CANONICAL_SITE_URL` 不一致，或设置了 `VITE_FORCE_NOINDEX=1` 时，整站输出 `noindex`（用于预览 / 测试构建）。测试域名 `test.liutongxue.com.cn` 另由 [vercel.json](../vercel.json) 下发 `X-Robots-Tag`。
- 分享图：发布用的 PNG 放在 [public/og/](../public/og/)（1200 × 630），可编辑的源稿是 [design/og/liutongxue-share.svg](../design/og/liutongxue-share.svg)。
- `/tools/*` 是历史地址，由 `vercel.json` 301 重定向到 `/scene/`。
- **IndexNow 主动推送**：密钥文件位于 [public/5d8c303b6057864762400271d03dc704.txt](../public/5d8c303b6057864762400271d03dc704.txt)，每次上线新页面或更新内容后，可运行 `npm run indexnow` 将 `sitemap.xml` 中的全部 URL 推送至 IndexNow（同步通知 Bing、Yandex、Naver 等），也可运行 `npm run indexnow -- / /scene/` 只推送指定路径，或加 `--dry-run` 预览请求体。

**更换正式域名**时，需要同步修改：`VITE_SITE_URL`、`VITE_CANONICAL_SITE_URL`、`ALLOWED_ORIGINS`、`vite.config.ts`、`smoke-check.mjs` 与 `submit-indexnow.mjs` 的默认值、`DEFAULT_ALLOWED_ORIGINS`、`vercel.json` 中的测试域名，以及 `robots.txt`、`sitemap.xml`、`llms.txt`、`llms-full.txt` 中的站点地址。

## 10. 发布流程

1. `npm run check` 全部通过。
2. `npm run preview`，桌面端和移动端各检查一遍本次改动的页面，确认视觉、交互和减弱动态效果模式下的表现。
3. 涉及对话时，核对人物、演示回复和额度显示。
4. 推送至 `main`，Vercel 自动部署到正式站；涉及新页面或核心内容更新时执行 `npm run indexnow`。
5. 部署后实际发送一条消息，确认接口、模型和额度扣减都正常。

## 11. 故障排查

| 现象 | 可能原因 |
| --- | --- |
| 所有人物都返回演示回复 | 没有配置 `OPENAI_API_KEY`；模型接口超时或报错（看 `reason`） |
| 提示「次数校验暂时不可用」/ 返回 503 | `AUTH_SESSION_SECRET`、`AUTH_KV_ENABLED` 或 KV REST 变量缺失，或 Redis 故障 |
| 数字分身显示「资料暂时无法连接」 | `DIGITAL_HUMAN_GITHUB_TOKEN` 缺失、过期或无权访问私有仓库 |
| 人物回答风格变回旧版 | 远程 Skill 拉取失败，已退回内置提示词。检查令牌和 Fork 仓库是否存在 |
| 返回 403 `forbidden_origin` / 跨域时不带 Cookie | 前端来源不在 `ALLOWED_ORIGINS`（或默认白名单）中 |
| 返回 415 | 请求没有带 `Content-Type: application/json` |
| smoke check 报 sitemap 不一致 | 新增或删除了入口，但 `sitemap.xml` 没有同步 |
| 页面闪烁或出现 hydration 警告 | 组件首屏渲染时读取了浏览器 API，挪到 `useEffect` 中 |
