# liutongxue-web

刘同学（Liutongxue）的个人 AI 作品集网站：展示 AI 端到端交付的作品，提供可以对话的人物数字分身，并把读过的书整理成可以对话的方法论书架。

**[ai.liutongxue.com.cn](https://ai.liutongxue.com.cn/)** · [维护指南](docs/maintenance.md) · [视觉与交互规范](DESIGN.md)

## 站点内容

| 页面 | 路径 | 内容 |
| --- | --- | --- |
| 首页 | `/` | 黑胶唱片首屏、项目卡片、数智灵言、数智履痕，以及 `#contact` 联系区 |
| 案发现场 | `/scene/` | 作品墙：简历网站、「就喝1杯」小程序、本地 AI 群组、YOLO × 跑跑卡丁车（进行中）、AI 工作日志（整理中） |
| 本地 AI 群组 | `/scene/local-ai-group/` | 多 Bot 群聊协同的只读交互演示 |
| 思维现场 | `/figures/` | 人物对话入口 |
| 人物对话 | `/figures/<id>/` | 刘同学数字分身，以及乔布斯、马斯克、张一鸣、冯·诺依曼、图灵 |
| 集思录 | `/meditations/` | 书桌式书架，14 本书已点亮，可以和单本书或整个书架对话 |
| 路演大厅 | `/roadshow/` | 演播厅场景：巨幕待机时播放 3D 粒子动画，点击展架上的 PPT 盒在巨幕全屏放映 |

导航：首页 · 案发现场 · 思维现场 · 「关于我的」（集思录 / 路演大厅）· 与我链接。

## 架构

```mermaid
flowchart LR
  subgraph Browser["浏览器"]
    P["多页静态站<br/>React 19 + Motion"]
  end
  subgraph Vercel
    S["dist/<br/>SSG 预渲染"]
    C["/api/chat"]
    A["/api/auth/*"]
  end
  P --> S
  P --> C
  P --> A
  C --> M["OpenAI 兼容模型"]
  C --> K["Upstash / Vercel KV<br/>额度"]
  A --> K
  A --> R["Resend<br/>验证码邮件"]
  C --> G["GitHub Skill 仓库<br/>人物 / 数字分身 / 书架"]
```

- **前端**：Vite 5 多入口 + React 19 + TypeScript + [Motion](https://motion.dev/)。不使用 CSS 框架，每个组件配一个独立 CSS 文件，颜色统一用 CSS 变量，整体为 Apple 风格（见 [DESIGN.md](DESIGN.md)）。
- **构建**：`tsc` → `vite build` → [prerender-ssg.mjs](tools/prerender-ssg.mjs) 预渲染 12 个核心路由，客户端随后水合。
- **SEO / GEO**：构建时注入 canonical、OG / Twitter 卡片、JSON-LD（主体 / 面包屑 / FAQ）和 robots，提供 `sitemap.xml`、`llms.txt`、`llms-full.txt`。
- **后端**：Vercel Serverless。人物提示词从 GitHub 上的 Skill 仓库热加载（约每 5 分钟刷新），拉取失败时依次降级为缓存、内置提示词、演示回复，访客端不会报错。

## 快速开始

需要 **Node.js 24**（见 `.nvmrc`；smoke check 会直接 import `.ts` 文件，依赖 Node 的原生类型剥离）。

```bash
npm ci
npm run dev       # 本地开发
npm run build     # 类型检查 + 构建 + SSG，输出 dist/
npm run preview   # 预览 dist/
npm run check     # 构建 + 全部检查，提交前必跑
```

本地不配置模型 Key 也可以浏览全站，对话会自动使用演示回复。要使用真实对话，需要一个可用的 `/api/chat`（Vercel 部署或 `vercel dev`）。

| 检查 | 覆盖内容 |
| --- | --- |
| `check:smoke` | 构建产物的入口、canonical、robots、SEO 标签，以及 sitemap 与真实路由是否一致 |
| `check:digital-human` / `check:remote-skill` / `check:bookshelf-skill` | 数字分身、人物 Skill、书架 Skill 的拉取、缓存、降级和选书路由 |
| `check:chat-review` | 接口安全回归：JSON 容错、CORS 白名单、错误信息不外泄、登录防刷 |
| `check:guest-quota` / `check:account-quota` | 每日额度的预留、提交和回滚 |

## 对话与额度

| 对话对象 | 提示词来源 |
| --- | --- |
| 刘同学数字分身 | 私有仓库 `DosLiu/liudongsheng-skill`，并按问题从书架挑书追加到提示词中 |
| 五位人物 | Fork 仓库 `DosLiu/*-skill`，拉取失败时使用内置提示词 |
| 集思录 | `DosLiu/shujia-skill`：指定书时只回答这本书的内容，未指定时最多选 3 本 |

- **游客**：通过签名 Cookie 识别，所有对话共享每日 **5 次**，北京时间 0 点重置。
- **登录账号**：每日 10 次。邮箱 6 位验证码登录已实现，**默认关闭**（`AUTH_LOGIN_ENABLED=false`）。
- 额度存储没有配置或出现故障时，服务端不会调用真实模型。模型调用失败时，会自动归还已预留的次数。

## 环境变量

完整注释见 [.env.example](.env.example)。`VITE_` 开头的变量会被打包进前端，**任何密钥都不能加这个前缀**。

| 用途 | 变量 |
| --- | --- |
| 模型 | `OPENAI_API_KEY`、`OPENAI_MODEL`、`OPENAI_BASE_URL` |
| 身份与额度 | `AUTH_SESSION_SECRET`（≥ 32 字符）、`AUTH_KV_ENABLED`、`KV_REST_API_URL`、`KV_REST_API_TOKEN` |
| Skill 仓库 | `DIGITAL_HUMAN_GITHUB_TOKEN`，可选 `FIGURE_SKILL_GITHUB_TOKEN`、`FIGURE_SKILLS_REMOTE_ENABLED`、`BOOKSHELF_*` |
| 登录（可选） | `AUTH_LOGIN_ENABLED`、`RESEND_API_KEY`、`RESEND_FROM_EMAIL`、`AUTH_EMAIL_*`、`AUTH_DAILY_LIMIT` |
| 跨域 / 分域 | `ALLOWED_ORIGINS`，前端 `VITE_JOBS_CHAT_API_BASE_URL` / `VITE_CHAT_API_URL` |
| 构建期 | `VITE_SITE_URL`、`VITE_CANONICAL_SITE_URL`、`VITE_FORCE_NOINDEX` |

## 目录结构

```text
├─ index.html · figures/ · scene/ · meditations/ · roadshow/   页面 HTML 入口（Vite 自动收集）
├─ src/
│  ├─ *.tsx                各入口的挂载脚本
│  ├─ site.ts              站内路径与导航
│  ├─ pages/               页面
│  ├─ components/          共用组件、首页区块、路演粒子渲染器
│  ├─ features/            figure-chat · email-auth · local-ai-group
│  ├─ data/                集思录书目、路演片库、工作日志
│  ├─ constants/           首页 / 案发现场卡片
│  ├─ seo/                 元数据、结构化数据、维护页
│  └─ ssg/                 SSG 路由表与渲染入口
├─ api/
│  ├─ chat.ts              对话接口
│  ├─ auth/                登录接口
│  └─ _lib/                服务端共享逻辑（.js + .d.ts，部分由前端复用）
├─ public/                 sitemap · robots · llms · 分享图 · 路演 HTML PPT
├─ tools/                  SSG、smoke check、node:test
├─ docs/maintenance.md     维护指南
├─ DESIGN.md               视觉与交互规范
└─ vercel.json             安全头、缓存、重定向、测试域名 noindex
```

## 常见修改

改动前先读[维护指南](docs/maintenance.md)，每项都附有完整的同步清单：

- [新增页面 / 路由](docs/maintenance.md#3-新增页面--路由的同步清单)
- [新增人物](docs/maintenance.md#新增人物)
- [集思录上架一本书](docs/maintenance.md#上架一本书)
- [路演上架 PPT、切换待机动画](docs/maintenance.md#6-路演大厅)
- [恢复 / 新增 AI 工作日志](docs/maintenance.md#7-ai-工作日志)
- [开启邮箱登录](docs/maintenance.md#邮箱验证码登录默认关闭)
- [故障排查](docs/maintenance.md#11-故障排查)

## 分支与发布

| 分支 | 用途 |
| --- | --- |
| `main` | 生产分支，Vercel 部署到 https://ai.liutongxue.com.cn/ |
| `test` | 留档与验收，测试域名 `test.liutongxue.com.cn` 统一设为 noindex |

流程：`npm run check` → `npm run preview` 验收 → 在 `test` 留档 → 合入 `main` → 线上实际发送一条消息，确认对话正常。
