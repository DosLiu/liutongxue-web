<div align="center">

<a href="https://ai.liutongxue.com.cn/">
  <img src="public/favicon.svg" width="68" height="68" alt="liutongxue-web" />
</a>

# liutongxue-web

**刘同学（Liutongxue）的个人 AI 作品集网站**

展示 AI 端到端交付的作品，提供可对话的人物数字分身，并把读过的书整理成可对话的方法论书架。

<p>
  <img src="https://img.shields.io/badge/React-19-1d1d1f?style=flat-square&logo=react&logoColor=2997ff" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-5-1d1d1f?style=flat-square&logo=typescript&logoColor=2997ff" alt="TypeScript 5" />
  <img src="https://img.shields.io/badge/Vite-5-1d1d1f?style=flat-square&logo=vite&logoColor=2997ff" alt="Vite 5" />
  <img src="https://img.shields.io/badge/Node.js-24-1d1d1f?style=flat-square&logo=nodedotjs&logoColor=ffffff" alt="Node.js 24" />
  <a href="https://ai.liutongxue.com.cn/">
    <img src="https://img.shields.io/badge/Live-ai.liutongxue.com.cn-0071e3?style=flat-square&logo=vercel&logoColor=ffffff" alt="Live Site" />
  </a>
</p>

<p>
  <a href="https://ai.liutongxue.com.cn/"><strong>访问正式站</strong></a>
  &nbsp;·&nbsp;
  <a href="docs/maintenance.md">维护指南</a>
  &nbsp;·&nbsp;
  <a href="DESIGN.md">视觉与交互规范</a>
  &nbsp;·&nbsp;
  <a href="#quick-start">快速开始</a>
  &nbsp;·&nbsp;
  <a href="#env-vars">环境变量</a>
</p>

</div>

---

## 🗺️ 站点内容

| 页面 | 路径 | 亮点与内容 |
| :--- | :--- | :--- |
| **首页** | [`/`](https://ai.liutongxue.com.cn/) | 黑胶唱片首屏、项目卡片、数智灵言、数智履痕，以及 `#contact` 联系区 |
| **案发现场** | [`/scene/`](https://ai.liutongxue.com.cn/scene/) | 作品墙：简历网站、「就喝1杯」小程序、本地 AI 群组、PPO 强化学习 × 跑跑卡丁车（含进化宣传片）、AI 工作日志（早期实践） |
| **本地 AI 群组** | [`/scene/local-ai-group/`](https://ai.liutongxue.com.cn/scene/local-ai-group/) | 多 Bot 群聊协同的只读交互演示 |
| **思维现场** | [`/figures/`](https://ai.liutongxue.com.cn/figures/) | 人物对话总入口 |
| **人物对话** | `/figures/<id>/` | 刘同学数字分身，以及乔布斯、马斯克、张一鸣、冯·诺依曼、图灵 |
| **集思录** | [`/meditations/`](https://ai.liutongxue.com.cn/meditations/) | 书桌式书架，**29 本书**已点亮，可与单本书或整个书架对话 |
| **路演大厅** | [`/roadshow/`](https://ai.liutongxue.com.cn/roadshow/) | 演播厅场景：巨幕待机播放 3D 粒子动画，点击展架上的 PPT 盒即可巨幕全屏放映 |

> **顶部导航**：首页 · 案发现场 · 思维现场 ·「关于我的」（集思录 / 路演大厅）· 与我链接

---

## 🏛️ 架构概览

```mermaid
flowchart LR
  subgraph Browser["浏览器"]
    P["多页静态站<br/>React 19 + Vite"]
  end

  subgraph Vercel["Vercel"]
    S["dist/<br/>SSG 预渲染"]
    C["/api/chat"]
    A["/api/auth/*"]
  end

  P --> S
  P --> C
  P --> A

  C --> M["OpenAI 兼容模型"]
  C --> K["Upstash / Vercel KV<br/>额度存储"]
  C --> G["GitHub Skill 仓库<br/>人物 / 数字分身 / 书架"]
  A --> K
  A --> R["Resend<br/>验证码邮件"]

  style C fill:#0071e3,stroke:#0071e3,color:#ffffff
  style S fill:#1d1d1f,stroke:#1d1d1f,color:#ffffff
```

- **前端** — Vite 5 多入口 + React 19 + TypeScript，动效采用 CSS 和 Web Animations API。不使用 CSS 框架，每个组件配独立 CSS 文件，颜色统一走 CSS 变量，整体遵循 Apple 风格（见 [DESIGN.md](DESIGN.md)）。
- **构建** — `tsc` → `vite build` → [prerender-ssg.mjs](tools/prerender-ssg.mjs) 预渲染 **12 个核心路由**，客户端随后水合。
- **SEO / GEO** — 构建期自动注入 canonical、OG / Twitter 卡片、JSON-LD（主体 / 面包屑 / FAQ / VideoObject）与 robots，同时提供 `sitemap.xml`、`llms.txt`、`llms-full.txt` 与 IndexNow 主动推送（`npm run indexnow`）。
- **后端** — Vercel Serverless。人物与书架提示词从 GitHub Skill 仓库热加载（约每 5 分钟刷新），拉取失败时依次降级为缓存 → 内置提示词 → 演示回复，访客端不报错。

---

## 💬 对话与额度

| 对话对象 | 提示词来源 |
| :--- | :--- |
| **刘同学数字分身** | 私有仓库 `DosLiu/liudongsheng-skill`，并按问题从书架挑书追加到提示词中 |
| **五位人物** | Fork 仓库 `DosLiu/*-skill`，拉取失败时自动回退内置提示词 |
| **集思录** | `DosLiu/shujia-skill`：指定单书时只回答该书内容，未指定时最多选 3 本 |

> [!NOTE]
> **额度与登录规则**
> - **游客**：通过签名 Cookie 识别，全站所有对话共享每日 **5 次**，北京时间 0 点重置。
> - **登录账号**：每日 **10 次**。邮箱 6 位验证码登录已实现，**默认关闭**（`AUTH_LOGIN_ENABLED=false`）。
> - **安全兜底**：额度存储未配置或出现故障时，服务端不会调用真实模型；模型调用失败时自动归还已预留次数。

---

<a id="quick-start"></a>

## ⚡ 快速开始

环境要求：**Node.js 24**（见 [`.nvmrc`](.nvmrc)；`smoke-check` 会直接 import `.ts` 文件，依赖 Node 原生类型剥离）。

```bash
npm ci
npm run dev       # 本地开发
npm run build     # 类型检查 + 构建 + SSG，输出 dist/
npm run preview   # 本地预览 dist/
npm run check     # 构建 + 全部检查（提交前必跑）
npm run indexnow  # 主动向 IndexNow 推送 sitemap 中的上线 URL
```

> [!TIP]
> 本地不配置模型 Key 也可以完整浏览全站，对话会自动切到演示回复。如需体验真实对话，需要一个可用的 `/api/chat`（Vercel 部署或 `vercel dev`）。

<details>
<summary><strong>查看 <code>npm run check</code> 包含的全部检查项</strong></summary>
<br />

| 命令 | 覆盖内容 |
| :--- | :--- |
| `check:smoke` | 构建产物的入口、canonical、robots、SEO 标签，以及 sitemap 与真实路由是否一致 |
| `check:loading` | 导航预取、慢速网络保护、书籍与登录弹窗分包、灵言卡片、首图优先级和路演动画自适应 |
| `check:digital-human` | 数字分身资料仓库的拉取、缓存与降级 |
| `check:remote-skill` | 人物远程 Skill（Fork 仓库）的加载、清洗与回退 |
| `check:bookshelf-skill` | 集思录书架 Skill 的目录、选书路由与单书作用域 |
| `check:chat-review` | 接口安全、思考等级、流式分片、断流处理和旧版 JSON 兼容性 |
| `check:guest-quota` / `check:account-quota` | 每日额度的预留、提交与回滚 |

</details>

---

<a id="env-vars"></a>

## 🔐 环境变量

完整注释与示例见 [`.env.example`](.env.example)。

> [!IMPORTANT]
> `VITE_` 开头的变量会被直接打包进前端产物，**任何密钥都绝对不能加这个前缀**。

| 分类 | 变量 |
| :--- | :--- |
| **模型服务** | `OPENAI_API_KEY` · `OPENAI_MODEL` · `OPENAI_BASE_URL` · `OPENAI_REASONING_EFFORT` · `MODEL_CONNECT_TIMEOUT_MS` |
| **身份与额度** | `AUTH_SESSION_SECRET`（≥ 32 字符）· `AUTH_KV_ENABLED` · `KV_REST_API_URL` · `KV_REST_API_TOKEN` |
| **Skill 仓库** | `DIGITAL_HUMAN_GITHUB_TOKEN`，可选 `FIGURE_SKILL_GITHUB_TOKEN` · `FIGURE_SKILLS_REMOTE_ENABLED` · `BOOKSHELF_*` |
| **登录（可选）** | `AUTH_LOGIN_ENABLED` · `RESEND_API_KEY` · `RESEND_FROM_EMAIL` · `AUTH_EMAIL_*` · `AUTH_DAILY_LIMIT` |
| **跨域 / 分域** | `ALLOWED_ORIGINS`，前端 `VITE_JOBS_CHAT_API_BASE_URL` / `VITE_CHAT_API_URL` |
| **构建期** | `VITE_SITE_URL` · `VITE_CANONICAL_SITE_URL` · `VITE_FORCE_NOINDEX` |

---

## 📁 目录结构

```text
liutongxue-web
├─ index.html · figures/ · scene/ · meditations/ · roadshow/   # 页面 HTML 入口（Vite 自动收集）
├─ src/
│  ├─ *.tsx                # 各入口的挂载脚本
│  ├─ site.ts              # 站内路径与导航
│  ├─ pages/               # 页面视图
│  ├─ components/          # 共用组件、首页区块、路演粒子渲染器
│  ├─ features/            # figure-chat · email-auth · local-ai-group
│  ├─ data/                # 集思录书目、路演片库、工作日志
│  ├─ constants/           # 首页 / 案发现场卡片
│  ├─ seo/                 # 元数据、结构化数据、维护页
│  └─ ssg/                 # SSG 路由表与渲染入口
├─ api/
│  ├─ chat.ts              # 对话接口
│  ├─ auth/                # 邮箱验证码登录接口
│  └─ _lib/                # 服务端共享逻辑（.js + .d.ts，部分由前端复用）
├─ public/                 # sitemap · robots · llms · IndexNow 密钥 · 分享图 · 宣传片媒体 · 路演 HTML PPT
├─ tools/                  # SSG、smoke check、IndexNow 推送、node:test
├─ docs/maintenance.md     # 维护指南
├─ DESIGN.md               # 视觉与交互规范
└─ vercel.json             # 安全头、缓存、重定向、测试域名 noindex
```

---

## 🛠️ 常见修改

改动前建议先查阅 [维护指南](docs/maintenance.md)，每项均附有完整的同步清单：

| 场景 | 文档直达 |
| :--- | :--- |
| 页面与路由 | [新增页面 / 路由](docs/maintenance.md#3-新增页面--路由的同步清单) · [恢复 / 新增 AI 工作日志](docs/maintenance.md#7-ai-工作日志) |
| 人物与书架 | [新增人物](docs/maintenance.md#新增人物) · [集思录上架一本书](docs/maintenance.md#上架一本书) |
| 路演与配置 | [路演上架 PPT、切换待机动画](docs/maintenance.md#6-路演大厅) · [开启邮箱登录](docs/maintenance.md#邮箱验证码登录默认关闭) |
| 线上排障 | [常见问题与故障排查](docs/maintenance.md#11-故障排查) |

---

## 🚀 分支与发布

| 分支 | 用途 |
| :--- | :--- |
| `main` | 主分支与生产分支，Vercel 自动部署至 [ai.liutongxue.com.cn](https://ai.liutongxue.com.cn/) |

**发布流程**

```text
npm run check  ──▶  npm run preview 验收  ──▶  推送 main 自动部署  ──▶  npm run indexnow  ──▶  线上实测
```

---

<div align="center">
  <sub>Built with React, Vite & TypeScript · <a href="https://ai.liutongxue.com.cn/">ai.liutongxue.com.cn</a></sub>
</div>
