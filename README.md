# liutongxue-web

刘同学（Liutongxue）的个人 AI 作品集网站。前端用 Vite + React 19 + TypeScript + Motion 构建为多页静态站（MPA），并对关键页面做 SSG 预渲染。后端是部署在 Vercel 的 Serverless 函数，提供人物对话、集思录书架对话和邮箱验证码登录。

[正式站 ai.liutongxue.com.cn](https://ai.liutongxue.com.cn/) · [维护指南](docs/maintenance.md) · [视觉与交互规范](DESIGN.md)

## 站点内容

| 页面 | 路径 | 说明 |
| --- | --- | --- |
| 首页 | `/` | 黑胶唱片首屏、项目卡片、数智灵言、数智履痕，以及 `#contact` 联系区（微信 / 飞书二维码）。 |
| 案发现场 | `/scene/` | AI 交付的作品墙：简历网站、「就喝1杯」小程序、本地 AI 群组、YOLO × 跑跑卡丁车（进行中）、AI 工作日志（维护中）。 |
| 本地 AI 群组 | `/scene/local-ai-group/` | 多 Bot 群聊协同的交互演示，数据在前端本地模拟。 |
| 思维现场 | `/figures/` | 人物对话入口，下设 6 个对话页。 |
| 人物对话 | `/figures/<id>/` | `liu-dongsheng`（刘同学数字分身）、`steve-jobs`、`elon-musk`、`zhang-yiming`、`john-von-neumann`、`alan-turing`。 |
| 集思录 | `/meditations/` | 书桌式书架，已点亮 14 本书，可按「思辨 / 产品 / 认知」筛选，选中某本书后与该书的 Skill 对话。 |
| 路演大厅 | `/roadshow/` | 演播厅式场景：巨幕待机时播放 3D 粒子动画，两侧亚克力展架陈列路演 PPT（HTML 版），点击后在巨幕上全屏放映。 |
| AI 工作日志 | `/scene/ai-logs/`、`/scene/<团队>/` | 数字居民、博客运营、站点运维三支团队共 13 篇日志。目前处于整理状态，构建产物为 `noindex` 维护页。 |

顶部导航包含「首页 / 案发现场 / 思维现场」，「关于我的」下拉菜单收录集思录和路演大厅，右侧的「与我链接」按钮跳转到首页联系区。

## 技术栈

- **前端**：React 19、TypeScript 5、Vite 5、[Motion](https://motion.dev/)。项目没有使用 CSS 框架，每个组件配一个独立 CSS 文件，配色等取值统一使用 CSS 变量（规范见 [DESIGN.md](DESIGN.md)，整体为 Apple 风格）。
- **构建**：Vite 多入口，自动收集 `figures/`、`scene/`、`meditations/`、`roadshow/` 下所有 `index.html`。`react` 与 `motion` 单独拆包。
- **SEO / GEO**：[vite.config.ts](vite.config.ts) 在构建时注入 canonical、OG / Twitter 卡片、JSON-LD（主体 / 面包屑 / FAQ）和 robots 标记；[tools/prerender-ssg.mjs](tools/prerender-ssg.mjs) 把 12 个核心路由预渲染进 `dist/`；[public/](public/) 中提供 `sitemap.xml`、`robots.txt`、`llms.txt` 和 `llms-full.txt`。
- **后端**：Vercel Serverless（`api/`），通过 OpenAI 兼容的 `/chat/completions` 接口调用模型。额度与验证码存储在 Upstash / Vercel KV（REST），验证码邮件由 Resend 发送。

## 快速开始

需要 Node.js 24（`smoke-check` 会直接 import `.ts` 文件，依赖 Node 的原生类型剥离）。

```bash
npm ci
npm run dev        # 本地开发
npm run build      # tsc 类型检查 → vite build → SSG 预渲染，输出 dist/
npm run preview    # 本地预览 dist/
npm run check      # 构建 + 全部检查（提交前必跑）
```

本地没有配置模型 Key 时，页面可以正常浏览，对话会自动切换为演示回复。要使用真实对话，需要一个可用的 `/api/chat`（Vercel 部署或 `vercel dev`）。

### 检查脚本

| 命令 | 内容 |
| --- | --- |
| `check:smoke` | 构建产物中的路由入口、canonical、robots、sitemap、SEO 标签及工作日志维护态。 |
| `check:digital-human` | 数字分身资料仓库的拉取、缓存和降级。 |
| `check:remote-skill` | 人物远程 Skill（Fork 仓库）的加载、清洗和回退。 |
| `check:bookshelf-skill` | 集思录书架 Skill 的目录、选书路由和单书作用域。 |
| `check:chat-review` | 聊天接口安全回归：JSON 容错、CORS 白名单、错误信息不外泄、验证码登录防刷等。 |
| `check:guest-quota` / `check:account-quota` | 游客 / 登录账号的每日额度预留、提交与回滚。 |

## 对话服务

所有对话都走 [api/chat.ts](api/chat.ts)，请求体中的 `figureId` 决定提示词的来源：

| 对话对象 | 提示词来源 |
| --- | --- |
| 刘同学数字分身 | 私有仓库 `DosLiu/liudongsheng-skill`（`SKILL.md` + `references/`），会按问题从书架挑书追加到提示词中。 |
| 乔布斯 / 马斯克 / 张一鸣 / 冯·诺依曼 / 图灵 | 远程拉取 `DosLiu/*-skill` Fork 仓库，拉取失败时退回 [figure-chat.js](api/_lib/figure-chat.js) 中的内置提示词。 |
| 集思录（`figureId: bookshelf`） | `DosLiu/shujia-skill` 书架仓库。指定 `bookId` 时只回答这本书的内容，未指定时由路由（关键词 + 可选的 LLM 路由）最多选 3 本书。 |

远程资料约每 5 分钟刷新一次。出现临时故障时，最多沿用 24 小时内上次成功拉取的版本；完全不可达时降级到内置提示词或演示回复。模型请求超时时间为 20 秒，失败时会回滚已预留的额度。

**额度**：游客由签名的 HttpOnly Cookie 识别，所有对话页（含集思录）共享每日 5 次，北京时间 0 点重置；登录账号默认每日 10 次（`AUTH_DAILY_LIMIT`）。额度存储没有配置或出现故障时，服务端不会调用真实模型。

**登录**：已实现邮箱 6 位验证码登录（`/api/auth/send-code`、`verify-code`、`me`、`logout`），带冷却、每日 / 每 IP 限流和防爆破，**默认关闭**（`AUTH_LOGIN_ENABLED=false`）。

## 环境变量

完整示例见 [.env.example](.env.example)。`VITE_` 开头的变量会被打包进前端，任何密钥都不能加这个前缀。

| 用途 | 变量 |
| --- | --- |
| 模型 | `OPENAI_API_KEY`、`OPENAI_MODEL`（默认 `gpt-4.1-mini`）、`OPENAI_BASE_URL` |
| 身份签名 | `AUTH_SESSION_SECRET`（≥ 32 字符，关闭登录时也必须配置，游客 Cookie 依赖它） |
| 额度存储 | `AUTH_KV_ENABLED=true`、`KV_REST_API_URL`、`KV_REST_API_TOKEN` |
| 资料仓库 | `DIGITAL_HUMAN_GITHUB_TOKEN`；可选 `FIGURE_SKILL_GITHUB_TOKEN`、`FIGURE_SKILLS_REMOTE_ENABLED` |
| 书架开关（可选） | `BOOKSHELF_SKILLS_ENABLED`、`BOOKSHELF_LLM_ROUTER_ENABLED`、`BOOKSHELF_ROUTER_MODEL`（默认开启，设为 `false` 关闭） |
| 登录（可选） | `AUTH_LOGIN_ENABLED`、`RESEND_API_KEY`、`RESEND_FROM_EMAIL`、`AUTH_EMAIL_*`、`AUTH_SESSION_*`、`AUTH_DAILY_LIMIT` |
| 跨域 | `ALLOWED_ORIGINS`（逗号分隔，仅在前端与 API 不同域时需要） |
| 构建期 | `VITE_SITE_URL`、`VITE_CANONICAL_SITE_URL`、`VITE_FORCE_NOINDEX=1`（强制整站 noindex） |
| 前端 API 地址 | `VITE_JOBS_CHAT_API_BASE_URL` 或优先级更高的 `VITE_CHAT_API_URL`，默认使用同域 `/api/chat` |

## 目录结构

```text
├─ index.html, figures/, scene/, meditations/, roadshow/   # 各页面 HTML 入口（Vite 自动收集）
├─ src/
│  ├─ *.tsx                 # 各入口的挂载脚本（main / figures / figure-chat / meditations / roadshow / scene…）
│  ├─ site.ts               # 站内路径、导航、「关于我的」菜单、联系锚点
│  ├─ pages/                # 页面：Figures / Meditations / Roadshow / Scene / 日志页
│  ├─ components/           # 共用组件：SiteHeader、首页各区块、项目卡片、roadshow 粒子渲染器
│  ├─ features/
│  │  ├─ figure-chat/       # 人物对话页（6 个人物共用）、前端角色配置、请求与运行时
│  │  ├─ email-auth/        # 邮箱验证码登录弹窗与 useEmailAuth
│  │  └─ local-ai-group/    # 本地 AI 群组交互演示
│  ├─ data/                 # 集思录书目、路演片库、工作日志数据
│  ├─ constants/            # 首页 / 案发现场卡片配置
│  ├─ seo/                  # 页面元数据、结构化数据、静态快照、日志维护页
│  └─ ssg/renderPage.tsx    # SSG 路由表与渲染入口
├─ api/
│  ├─ chat.ts               # 对话接口
│  ├─ auth/                 # 登录接口
│  └─ _lib/                 # 共享服务端逻辑（*.js + 同名 .d.ts）：人物、书架、远程 Skill、额度、认证、HTTP 工具
├─ public/                  # 静态资源、sitemap / robots / llms、路演 HTML PPT
├─ design/og/               # 分享图 SVG 源稿
├─ tools/                   # SSG 预渲染、smoke check 与 node:test 测试
├─ docs/maintenance.md      # 维护指南（新增人物、日志、SEO 与发布细节）
├─ DESIGN.md                # Apple 风格视觉与交互规范
└─ vercel.json              # 安全响应头、缓存策略、/tools → /scene/ 重定向、测试域名 noindex
```

## 常见修改

- **新增人物**：HTML 入口 → `site.ts` → `FiguresPage.tsx` → `features/figure-chat/shared.ts` → `api/_lib/figure-chat.js`（以及 `.d.ts`）→ SEO 定义与 `sitemap.xml`。详细步骤见[维护指南](docs/maintenance.md#新增角色)。
- **集思录加书**：在 [meditationsBooks.ts](src/data/meditationsBooks.ts) 添加书目，封面放到 `src/assets/meditations/`，并在 [bookshelf-skill.js](api/_lib/bookshelf-skill.js) 和 `DosLiu/shujia-skill` 中登记对应的 Skill。
- **路演上架新 PPT**：把 HTML 版 PPT 放到 `public/roadshow/decks/<id>/index.html`，再在 [roadshowDecks.ts](src/data/roadshowDecks.ts) 中登记展位。巨幕待机动画由 `ROADSHOW_STANDBY_MODE` 切换（`tree` / `earth` / `torus`）。
- **恢复工作日志**：把 [routes.ts](src/data/scene/routes.ts) 中的 `SCENE_LOGS_UNDER_MAINTENANCE` 改为 `false`，补回 sitemap 条目后重新部署。

## 分支与发布

- `main`：生产分支，Vercel 从仓库根目录部署页面和 `api/` 函数，正式地址为 https://ai.liutongxue.com.cn/
- `test`：留档与验收分支，对应测试域名 `test.liutongxue.com.cn`（由 `vercel.json` 统一设置为 noindex）。
- 发布流程：`npm run check` → `npm run preview` 本地验收 → 在 `test` 留档 → 合入 `main`。部署后实际发送一条消息，确认接口和模型都可用。
