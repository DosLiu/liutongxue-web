# DESIGN.md — `liutongxue-web` Apple 风格视觉与交互规范

> **适用项目**：`DosLiu/liutongxue-web`（`ai.liutongxue.com.cn`）
> **配套 Skills**：`apple-design`（材质 / 排版 / 流体物理）、`emil-design-eng`（微交互与细节克制）、`mobile-native`（移动端原生手感）、`learn-taste`（后续审美规则沉淀）
> **设计北极星**：**Apple.com 中文官网的克制展示美学 × Apple 原生应用的流体交互质感**。用留白、层级、精准排版和物理反馈建立高级感，而非堆砌发光特效。

---

## 1. 视觉总纲与硬性禁令（Hard Bans）

### 整体基调
- **浅色为主，局部深黑反差**：全站默认采用纯白 `#FFFFFF` 与雾灰 `#F5F5F7` 交替分段；仅在核心视觉高潮区（「数智履痕」Bento 数字区、「思维现场」人物肖像页）使用纯黑 `#000000` 营造 Apple Keynote 式剧场反差。
- **克制用色**：黑白灰承担 95% 的界面面积，经典苹果蓝（浅色 `#0071E3` / 暗色 `#2997FF`）仅用于主行动按钮、文字链接、用户聊天气泡与极少数关键强调词。
- **彻底告别旧紫黑赛博风**：移除现有 Three.js 星空、紫白渐变、径向模糊光球和网格底纹。

### 硬性禁令（禁止出现在任何新增或修改的代码中）
1. **禁止旧配色**：严禁使用 `#060010`、`#0d0716`、`#170d27`、`#5227ff`、`#b19eef`、`--gradient-title` 紫白渐变。
2. **禁止重型装饰背景**：禁止使用 Three.js 星空粒子（移除 `AntigravityStarfield`、`MobileStarfield`、`CosmicCardCanvas`）、大范围模糊光球（`ambient-haze`、`ambient--left/right`）、背景网格线（`__grid`）与霓虹外发光阴影。
3. **禁止玻璃叠玻璃**：不得在一个浅色半透明毛玻璃层上再叠另一层半透明毛玻璃（会导致可读性崩塌）。
4. **禁止滥用动画**：禁止 `transition: all`；禁止元素从 `scale(0)` 弹出（使用 `scale(0.96)` 起步）；禁止给高频操作和普通段落阅读加拖泥带水的逐字慢速延迟。
5. **禁止桌面假想移动端**：禁止依赖 `100vh` 撑满移动首屏（改用 `100dvh`）；禁止在触摸设备上保留粘滞 `:hover`（用 `@media (hover: hover)` 隔离）；禁止任何输入框字号小于 `16px`（防止 iOS Safari 聚焦自动缩放）。

---

## 2. Design Tokens（写入 `src/index.css`）

继续沿用现有 **独立 CSS 文件 + 语义化 CSS 变量** 体系，所有页面与组件必须引用以下变量，禁止散落硬编码色值。

```css
:root {
  color-scheme: light;

  /* 字体栈：优先原生 SF Pro + 苹方，跨平台平滑回退 */
  --font-sans: -apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text",
    "PingFang SC", "Hiragino Sans GB", "Noto Sans SC", "Microsoft YaHei", system-ui, sans-serif;
  --font-mono: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace;

  /* 浅色主体系（默认） */
  --bg-canvas: #ffffff;
  --bg-subtle: #f5f5f7;
  --bg-elevated: #ffffff;
  --bg-hover: #ebebef;
  --bg-glass: rgba(255, 255, 255, 0.78);
  --bg-scrim: rgba(0, 0, 0, 0.36);

  --text-primary: #1d1d1f;
  --text-secondary: #6e6e73;
  --text-tertiary: #86868b;
  --text-on-accent: #ffffff;

  --border-hairline: rgba(0, 0, 0, 0.08);
  --border-strong: rgba(0, 0, 0, 0.16);

  --accent: #0071e3;
  --accent-hover: #0077ed;
  --accent-active: #0066cc;
  --accent-soft: rgba(0, 113, 227, 0.1);

  /* 语义状态色 */
  --status-ok: #1d8f4e;
  --status-warn: #b25e09;
  --status-error: #d70015;

  /* 阴影：轻、宽、低对比 */
  --shadow-card: 0 2px 12px rgba(0, 0, 0, 0.04), 0 0 0 1px rgba(0, 0, 0, 0.04);
  --shadow-card-hover: 0 14px 34px rgba(0, 0, 0, 0.08), 0 0 0 1px rgba(0, 0, 0, 0.06);
  --shadow-modal: 0 24px 64px rgba(0, 0, 0, 0.18), 0 0 0 1px rgba(0, 0, 0, 0.06);

  /* 圆角阶梯 */
  --radius-xs: 8px;
  --radius-sm: 12px;
  --radius-md: 18px;
  --radius-lg: 24px;
  --radius-xl: 28px;
  --radius-pill: 9999px;

  /* 布局与节奏 */
  --header-height: 56px;
  --page-content-max: 1080px;
  --chat-content-max: 780px;
  --page-gutter: clamp(1.25rem, 4vw, 3rem);
  --section-space: clamp(5rem, 9vw, 8.5rem);

  /* 动效曲线（对齐 emil-design-eng） */
  --ease-out: cubic-bezier(0.23, 1, 0.32, 1);
  --ease-in-out: cubic-bezier(0.77, 0, 0.175, 1);
  --ease-drawer: cubic-bezier(0.32, 0.72, 0, 1);
}

/* 局部深黑反差区块 / 深色页面（如数智履痕、思维现场页） */
[data-surface="dark"] {
  color-scheme: dark;
  --bg-canvas: #000000;
  --bg-subtle: #161617;
  --bg-elevated: #1d1d1f;
  --bg-hover: #2c2c2e;
  --bg-glass: rgba(22, 22, 23, 0.78);

  --text-primary: #f5f5f7;
  --text-secondary: #a1a1a6;
  --text-tertiary: #86868b;

  --border-hairline: rgba(255, 255, 255, 0.1);
  --border-strong: rgba(255, 255, 255, 0.2);

  --accent: #2997ff;
  --accent-hover: #47a6ff;
  --accent-active: #1a88f5;
  --accent-soft: rgba(41, 151, 255, 0.16);

  --shadow-card: 0 2px 16px rgba(0, 0, 0, 0.32), inset 0 0 0 1px rgba(255, 255, 255, 0.08);
  --shadow-card-hover: 0 18px 42px rgba(0, 0, 0, 0.48), inset 0 0 0 1px rgba(255, 255, 255, 0.14);
}
```

---

## 3. 中英文光学排版规范

遵循 `apple-design` 的光学缩放规律：**字号越大，行高越紧、字距越收；字号越小，行高越舒、字距回正**。

| 层级 | 字号（响应式） | 字重 | 行高 | 字距 | 用途 |
| --- | --- | --- | --- | --- | --- |
| **Hero 巨型命题** | `clamp(2.5rem, 6vw, 4.5rem)` | `600–700` | `1.08` | `-0.025em` | 首页主标题、子页首屏核心标题 |
| **区块标题 (H2)** | `clamp(1.875rem, 3.6vw, 3rem)` | `600` | `1.14` | `-0.02em` | 案发现场、数智灵言、数智履痕、与我链接 |
| **卡片标题 (H3)** | `clamp(1.25rem, 1.8vw, 1.5rem)` | `600` | `1.25` | `-0.012em` | 作品卡片标题、角色姓名、弹窗标题 |
| **导语 / 副标题** | `clamp(1.0625rem, 1.5vw, 1.3125rem)` | `400` | `1.5` | `-0.005em` | Hero 副标题、区块说明 |
| **正文 / 对话** | `1rem`（16px） | `400` | `1.65` | `0` | 卡片正文、聊天气泡、输入框（严格 `>= 16px`） |
| **元信息 / 注释** | `0.8125rem–0.875rem` | `400–500` | `1.45` | `0.01em` | 状态标签、时间、配额提示、页脚版权 |
| **数据大字** | `clamp(2.75rem, 5vw, 4rem)` | `700` | `1.0` | `-0.03em` | 数智履痕（必须加 `font-variant-numeric: tabular-nums;`） |

- 开启 `font-optical-sizing: auto;`、`-webkit-font-smoothing: antialiased;`、`text-wrap: balance;`（用于大标题避免孤字断行）。
- 信息过密时先精简文案或调整留白，**缩字是最后手段**。

---

## 4. 交互、材质与 `motion` 动效规范

项目允许引入轻量级 **`motion`**（`motion/react`），统一由公共动效配置模块管理弹簧参数，严格对齐 `apple-design`：

### 弹簧预设（Spring Presets）
```ts
// 默认 UI 过渡：临界阻尼，干净落定，无多余弹跳
export const APPLE_SPRING_DEFAULT = { type: 'spring', bounce: 0, duration: 0.38 } as const;

// 抽屉 / 弹窗 / 浮层：利落克制
export const APPLE_SPRING_SHEET = { type: 'spring', bounce: 0, duration: 0.32 } as const;

// 物理手势松手 / 轻微触感回弹：仅在有惯性交互时使用
export const APPLE_SPRING_MOMENTUM = { type: 'spring', bounce: 0.18, duration: 0.4 } as const;
```

### 交互细节清单
- **零延迟按压反馈**：所有主按钮、卡片链接、发送按钮必须有即时按压态（`:active` 或 `whileTap={{ scale: 0.97 }}`，`100ms var(--ease-out)`）。
- **进出路径对称**：移动端导航抽屉、二维码弹窗从哪来就回哪去；弹窗用 `opacity: 0, scale: 0.96 -> opacity: 1, scale: 1` 配合遮罩渐显。
- **材质规范**：顶部导航栏与聊天页底部输入区使用 `backdrop-filter: saturate(180%) blur(20px)` + `var(--bg-glass)`，下方内容自然滚过其底面；仅在滚动离开顶部后显现 `1px solid var(--border-hairline)`，初始态无生硬横线。
- **无障碍兜底（必填）**：
  - `@media (prefers-reduced-motion: reduce)`：关闭位移、缩放与跑马灯自动滚动，改为 `180ms` 纯透明度淡入淡出。
  - `@media (prefers-reduced-transparency: reduce)`：毛玻璃区域退回纯色 `var(--bg-canvas)`，关闭 `backdrop-filter`。

---

## 5. `liutongxue-web` 全站逐页改造蓝图

### 5.1 全局顶栏与页脚（`SiteHeader.tsx` / `SiteFooter.tsx`）
- **顶栏（`SiteHeader`）**：
  - 高度从 `148px` 收紧为 **`56px`**，告别悬浮黑胶囊；改为 Apple 官网式通栏半透明毛玻璃顶栏，内嵌 `max-width: var(--page-content-max)` 容器。
  - 左：简洁文字品牌标（`Liutongxue`，`-0.015em`，`600`）；中/右：轻量文字导航项（当前页深黑加粗，未选中 `#6E6E73`）；最右：「与我链接」紧凑苹果蓝实心胶囊按钮（`min-height: 32px`、`padding: 0 14px`、`font-size: 0.875rem`）。
  - 深色页面（如 `FiguresPage`）给 `<SiteHeader surface="dark" />` 自动切换深色毛玻璃顶栏。
  - 移动端：精简双线菜单按钮，展开为从顶部平滑下落的毛玻璃面板（`APPLE_SPRING_SHEET`），支持 `Escape` 与点击外部关闭。
- **页脚（`SiteFooter`）**：
  - 浅色雾灰 `#F5F5F7`（深色页用 `#161617`）+ 顶部 `1px` 细线 + 极简单行/双栏信息与版权，克制留白。

### 5.2 首页（`HomePage.tsx`）—— 明暗节奏设计
彻底移除 Three.js 星空和复杂 `visualViewport` 偏移脚本，按以下 5 段明暗交替排布：

| 区块 | 对应组件 | 表面主题 | 视觉与布局要点 |
| --- | --- | --- | --- |
| **1. 首屏 Hero** | `HomePage.tsx` | **纯白 `#FFFFFF`** | 极简高留白居中排版（`min-height: min(82dvh, 760px)`）；主标题「一个持续进化中的 AI」（「AI」使用 `#0071E3` 或纯黑高对比）；副标题整体轻柔浮现（取消 0.3s/字慢动画）；下方增加清晰双 CTA：主按钮「探索案发现场」（蓝实心胶囊）+ 次入口「进入思维现场」（线框胶囊按钮）。 |
| **2. 案发现场** | `ToolsSection.tsx` | **雾灰 `#F5F5F7`** | 大圆角白底卡片（`#FFFFFF`、`--radius-lg`、`--shadow-card`）；卡片内 `ProjectCardMockup` 重绘为 Apple 硬件/macOS 窗口式明亮预览；悬停仅微抬 `translateY(-2px)` 与加深轻阴影；维护中项目用克制浅灰磨砂遮罩 + 简洁「整理中」胶囊徽章。 |
| **3. 数智灵言** | `TestimonialsSection.tsx` | **纯白 `#FFFFFF`** | 雾灰 `#F5F5F7` 轻盈引言卡，取消边框发光；左右边缘使用纯白渐变蒙版平滑淡出；桌面 hover 柔和暂停，`prefers-reduced-motion` 下改为可横向滚动静态列表。 |
| **4. 数智履痕** | `FeatureCardsSection.tsx` | **纯黑 `#000000`（高潮反差区）** | `data-surface="dark"`：纯黑通栏底色 + `#161617` Bento 网格卡片 + 超大 `tabular-nums` 白字数字（`3+` / `10000+` / `50+` / `2+`）+ 辅助灰短说明，形成整页最具 Apple Keynote 质感的视觉锚点。 |
| **5. 与我链接** | `StartBuildingSection.tsx` | **雾灰 `#F5F5F7`** | 彻底移除 `CosmicCardCanvas`；改为纯白圆角大卡居中收束，呈现一句克制邀请语 + 并排微信/飞书白底二维码卡（细腻圆角边框与清晰扫码留白）。 |

### 5.3 案发现场页与弹窗（`ScenePage.tsx` / `SceneQrModal.tsx`）
- **页面结构**：纯白首屏标题区（去掉光晕与背景网格）+ 雾灰卡片展示区（或白底配雾灰大卡，与首页卡片语言保持一致），右侧箭头用轻快水平位移 `translateX(3px)` 反馈。
- **二维码弹窗（`SceneQrModal`）**：居中白底大圆角卡片（`--radius-xl`、`--shadow-modal`）+ 柔和暗色背景蒙版（`--bg-scrim` + `blur(8px)`）+ `motion` 缩放淡入 + 右上角 `32px` 雾灰圆形关闭按钮；保留现有的焦点陷阱与滚动锁定逻辑。

### 5.4 思维现场列表页（`FiguresPage.tsx`）
- **整页采用深黑剧场反差（`data-surface="dark"`，纯黑 `#000000`）**：
  - 乔布斯、马斯克、张一鸣、刘同学的肖像照片在纯黑画布上最具 Apple 发布会致敬质感。
  - 移除紫色 `figures-ambient-haze`；人物卡片采用 `#161617` 炭灰大圆角容器、高质量肖像裁切、底部干净姓名与一句话角色定位、右侧克制箭头，悬停仅做极轻微缩放与边框提亮。
  - 下方「一个持续进化中的我 · 刘同学数字分身」做成居中宽幅主推卡，突出个人核心入口。

### 5.5 4 个角色对话页（`FigureChatPage.tsx`）
- **Apple 原生应用风（浅色清透，类 iMessage / macOS）**：
  - **独立紧凑毛玻璃顶栏**：左侧 `‹ 思维现场` 蓝色返回链；中间角色圆形小头像 + 姓名 + 在线状态小绿点（离线显示柔和灰/琥珀点）；右侧极简配额胶囊（如 `今日剩余 5/5`）与「清空」轻量按钮。
  - **消息流区**：纯白 `#FFFFFF` 画布，最大宽 `780px` 居中；初始空状态展示角色头像、一句精炼开场白和 2–3 个雾灰胶囊推荐提问（点击即填/即发）。
  - **消息气泡**：
    - 用户消息：右对齐，苹果蓝 `#0071E3` 底 + 纯白文字，圆角 `20px`（右下角微收 `6px`）。
    - 角色回复：左对齐，雾灰 `#F5F5F7` 底 + `#1D1D1F` 文字，圆角 `20px`（左下角微收 `6px`），舒适行高 `1.65`。
    - 生成中状态：雾灰气泡内三点轻柔呼吸动效。
  - **底部浮动胶囊输入栏**：底部固定半透明毛玻璃容器 + `padding-bottom: max(1rem, env(safe-area-inset-bottom))`；居中 `780px` 胶囊输入框（纯白底 + `1px solid var(--border-strong)` + 聚焦苹果蓝外环 `0 0 0 3px var(--accent-soft)` + `16px` 字号）；右侧 `36px` 圆形苹果蓝向上箭头发送按钮（不可发送时呈浅灰禁用态，按压 `scale(0.94)`）。

---

## 6. 工程红线与迁移验收清单

执行重构时，AI Agent 必须严格遵守以下工程边界：

0. **严守 Git 分支红线（只在 `test` 分支改动）**：
   - 开始任何代码修改前，必须先执行 `git branch --show-current` 确认当前处于 **`test`** 分支；若不在 `test` 分支，先切换至 `test` 分支再动手。
   - **禁止直接修改、提交或推送到 `main` 分支**，全部重构与本地验收均在 `test` 分支完成，由你验收通过后再合入 `main`。
1. **同步更新首屏 SEO 快照样式（防闪烁）**：
   - 修改 `src/seo/criticalPageContent.ts` 中的 `criticalPageFallbackStyle`，将 `#060010` 深紫底和暗色卡片同步更新为 `#FFFFFF` 白底、`#1D1D1F` 主字、`#F5F5F7` 卡片和 `#0071E3` 链接。
2. **严守多页路由与 SEO 结构**：
   - 不改动 `index.html`、`figures/**/index.html`、`scene/**/index.html`、`src/site.ts` 和 `public/sitemap.xml` 的路径结构。
3. **保留业务与接口层，只重做表现层**：
   - `api/` 与 `src/features/figure-chat/` 下的请求、配额、健康检查、AbortController、降级逻辑保持原样；仅改造 `FigureChatPage.tsx` 的 JSX 结构与 `FigureChatPage.css`。
4. **依赖清理与新增**：
   - 安装 `motion`；在确认全站不再引用 `AntigravityStarfield`、`MobileStarfield`、`CosmicCardCanvas` 后，清理这些无用文件并移除 `package.json` 中的 `three` 与 `@types/three`（显著缩减打包体积）。
5. **每次阶段改动后必跑验证**：
   - 运行 `npm run check`（确保 TypeScript、Vite 构建、`smoke-check`、数字分身、对话审查、访客与账号额度测试全部通过）。
   - 运行 `npm run preview`，在桌面浏览器及真实手机浏览器核对首屏、滚动、弹窗、键盘弹出与暗黑/浅色交界过渡。

---

## 7. 迭代审美纠偏（由 `learn-taste` 维护）

> 本节留空，用于记录你在后续多轮视觉与交互打磨中提出的具体审美偏好与纠偏规则。每轮修改结束后，可调用 `learn-taste` 自动提炼并追加到此处，防止后续会话重犯同类细节问题。

- *(待后续迭代补充)*
