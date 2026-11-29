# HanziMaster 原型设计规范文档

> 文档版本：v5.3.4（本轮文档基准；权威版本见 `package.json`）· 与 [docs/07-design-prototype.md](../docs/07-design-prototype.md) 互为补充，本文聚焦**原型交付侧**的细化规范（图标、布局网格、交互模式库、反馈/错误/空状态规范）。
> **历史归档边界**：`index.html` / `components.html` / `design-system.html` 是 v3.0 的 Apple 风格历史归档，低版本 [design-spec.md](design-spec.md) 是 v4.0 / Apple HIG / OKLCH 历史文档；两者均仅供参考，不再作为当前设计权威或验收依据。当前设计系统以东方水墨·朱砂红为准，权威定义见 [docs/07-design-prototype.md](../docs/07-design-prototype.md)。
> Design Token 为**单一来源、分层组织**：`src/app/globals.css` 的 `@theme` 定义语义 token（`--color-*`），`src/app/styles/theme-colors.css` 定义扩展色阶/阴影；`tailwind.config.ts` 已删除，不再作为来源。原型 CSS 变量须与语义 token 对齐（映射见 §1.1）；原型 `--dur-*` 与生产 `--duration-*` 一一对应、值相同。
> 本文 §2 描述的是 `wireframes.html` 的**原型组件库演示**，不是生产代码组件清单；生产组件以 [docs/04-api-reference.md](../docs/04-api-reference.md) §6 为准。

---

## 1 · 设计系统规范

### 1.1 色彩规范

- **语义色 token**（`@theme` 权威）：`--color-background / foreground / primary / secondary / muted / card / popover / accent / destructive / border / input / ring / success / warning / info`，详见 `07-design-prototype.md §2.1`。
- **品牌色约束**：朱砂红 `--color-primary #c53d43` 为唯一强调色，用于主操作、选中态、链接；靛蓝 `--color-accent #4f46e5` 为辅助色，用于次要信息（拼音标注、分类指示）。派生色用 `color-mix()` 从 `--color-primary` 生成。
- **深色模式**：通过 `.dark` 类覆盖 CSS 变量，**禁止** Tailwind `dark:` 前缀覆盖语义色。
- **禁止**：组件内联 `style="color:#xxx"`；任意色值硬编码；多主色竞用造成视觉噪点。

**原型变量 → 生产 token 映射**（原型保留简写，生产为单一来源）：

| 原型 CSS 变量 | 生产 token | 说明 |
|---------------|------------|------|
| `--background` / `--foreground` | `--color-background` / `--color-foreground` | 页面背景 / 主文本 |
| `--primary` / `--primary-dark` / `--primary-foreground` | `--color-primary` / `--color-primary-dark` / `--color-primary-foreground` | 朱砂红主色及其派生 |
| `--accent` / `--accent-foreground` | `--color-accent` / `--color-accent-foreground` | 靛蓝辅助色 |
| `--ring` | `--color-ring` | 焦点环，当前为朱砂红，非绿色 |
| `--destructive` / `--success` / `--warning` / `--info` | `--color-destructive` / `--color-success` / `--color-warning` / `--color-info` | 状态色 |
| `--muted` / `--muted-foreground` / `--border` / `--card` | `--color-muted` / `--color-muted-foreground` / `--color-border` / `--color-card` | 中性/容器色 |
| `--dur-fast` / `--dur-normal` / `--dur-slow` / `--dur-lg` | `--duration-fast` / `--duration-normal` / `--duration-slow` / `--duration-lg` | 0.15s / 0.25s / 0.4s / 0.6s |

> `--shadow-ink*` 与 `--radius-*` 在原型中同名使用；生产扩展色阶与阴影见 `src/app/styles/theme-colors.css`。

### 1.2 字体规范

| 角色 | Token | 字体 | 用途 |
|------|-------|------|------|
| 展示标题 | `--font-display` | Playfair Display | Hero / 页面大标题 / 统计数字 |
| 组件标题 | `--font-heading` | Playfair Display | 卡片标题、弹窗标题 |
| 汉字展示 | `--font-serif` | 系统栈 `'Songti SC','STSong','Noto Serif CJK SC','Source Han Serif SC','SimSun',Georgia,serif` | 汉字字形、书写练习 |
| 界面正文 | `--font-sans` | Space Grotesk | 所有 UI 文本 |
| 代码/拼音 | `--font-mono` | JetBrains Mono | 拼音标注、键位、技术文本 |

- 生产 `src/app/layout.tsx` 中 `next/font/google` **仅**加载 `Space_Grotesk` / `Playfair_Display` / `JetBrains_Mono`；`--font-serif` 不占用 Google 字体子集。
- 原型 CSS 当前将 `--font-serif` 简写为 `'Noto Serif SC', Georgia, serif`；该简写是原型侧回退方案，权威字体栈以上表生产系统栈为准。
- 工具类：`.display-font` / `.serif-font` / `.mono-font`。
- 汉字字形统一用 `font-weight:500`，保证笔画清晰。
- 排版微调（v5.2.31）：大标题（h1–h3）统一 `-0.01em` 字间距；移动端小字号（`text-xs/sm`）行高 ≥ 1.65，规则见 `src/app/globals.css`。

### 1.3 间距与布局规范

- **8px 网格**：所有间距取自 `4 / 8 / 16 / 24 / 32 / 48 / 64 / 80 / 120px`（Tailwind `1/2/4/6/8/12/16/20/30`）。
- **容器（按当前原型 CSS 实算）**：首页 `.container` `1120px`（移动端内边距 `18px`）；`learn.html` `1200px`；`practice.html` `880px`；`progress.html` 与 `character-detail.html` `1080px`；`wireframes.html` `.wrap` `1180px`。常规左右内边距 `24px`（学习/练习/进度移动端 `16px`）。
- **栅格**：
  - 汉字网格：`prototype.html` 为 6 列 / ≤1024px 4 列 / ≤560px 3 列；`learn.html` 为 `repeat(auto-fill,minmax(150px,1fr))`。`wireframes.html` 中「移动 1 / sm 2 / md 3 / lg 6」是历史规范文案，不代表当前原型实现。
  - 统计卡：自适应 `minmax(200px,1fr)`。
  - 双栏布局断点 `820px`（以下转单列）。
- **阅读宽度**：正文 ≤ 680px；空状态描述 ≤ 280px。
- **触控目标**：最小 `44px`（`.touch-target`）。

### 1.4 圆角规范

| Token | 值 | 用途 |
|-------|-----|------|
| `rounded-sm` | 8px | 小标签、搜索图标按钮 |
| `rounded-md` | 12px | 按钮、输入框 |
| `rounded-lg` | 16px | 卡片、弹窗内容 |
| `rounded-xl` | 20px | 大卡片 |
| `rounded-2xl` | 24px | 下拉/选择菜单 |
| `rounded-3xl` | 28px | 弹窗（Dialog/Sheet） |
| `rounded-4xl` | 32px | Hero 卡片 |

**禁止**任意值 `rounded-[Npx]`。

### 1.5 阴影规范

`shadow-ink`（卡片默认）/ `shadow-ink-lg`（hover）/ `shadow-ink-xl`（弹窗）/ `shadow-vermilion-glow`（选中态；原型 CSS 等价变量名为 `--shadow-glow`）。

### 1.6 图标规范

- **图标来源**：内联 SVG 或 Unicode 符号（原型阶段），生产环境统一接入 `lucide-react` 图标集，线宽 `1.5`，圆角端点。
- **语义映射**：导航/操作类用线性图标；业务特征卡用渐变方形容器（`80px`，`linear-gradient(135deg, primary, accent)`）包裹大号符号。
- **尺寸**：工具图标 `18–20px`；特征卡图标 `34px`；空状态图标 `28px`（圆形容器 `64px`）。
- **颜色**：图标默认继承 `currentColor` 或 `muted-foreground`；选中/激活态转 `primary`。
- **可访问性**：装饰性图标 `aria-hidden="true"`；功能性图标须有 `aria-label` 或关联文本。

### 1.7 动效规范

- **时长**：原型 `--dur-fast 0.15s`（微交互）/ `--dur-normal 0.25s`（状态切换）/ `--dur-slow 0.4s` / `--dur-lg 0.6s`（页面/入场）；生产对应 `globals.css` 的 `--duration-*`，数值一致。
- **缓动**：`--ease-out`（出场）/ `--ease-spring`（弹性回弹，如按钮、开关）/ `--ease-smooth`（通用）。
- **预设动画**：`brush-stroke`（笔触揭示）、`ink-spread`（墨水扩散入场）、`paper-flip`（卡片翻转）、`fade-in-elegant`（页面加载）、`float-gentle`（背景浮动）、`slide-in-right`（Toast）、`accordion-down/up`。
- **无障碍**：`prefers-reduced-motion: reduce` 时所有动画/过渡降至 `0.01ms`。

---

## 2 · 组件库规范

> 完整原型组件演示见 `wireframes.html`：基础/业务组件由 `scripts/wireframes-fragments.js` 注入，复合组件与状态可视化写在 HTML 内。本节是**原型侧的组件契约索引**，不代表生产代码：`src/components/ui/` 当前只有 `button` / `badge` / `dialog` / `tooltip` 4 个原语，生产清单与 API 见 [docs/04-api-reference.md](../docs/04-api-reference.md) §6。Select / DropdownMenu / Accordion / Separator / Skeleton 不属于当前生产原语，也没有对应的原型交互演示。

### 2.1 原型基础组件演示（`wireframes.html`）

| 组件 | 关键契约 |
|------|---------|
| Button | 6 变体（default/outline/secondary/ghost/destructive/link）；3 尺寸（sm/default/lg）+ 禁用态；hover 上移 2px + 光环；active 下移 1px |
| Input | 默认 / 聚焦 / 错误态；2px 边框；focus 朱砂红 + 4px 光环；错误态 `destructive` 边 + 文案 |
| Badge | 8 语义变体；`rounded-full`；用于学习状态（已掌握/复习中/新词） |

> 上述三项是 `wireframes-fragments.js` 实际注入的基础组件演示；Tooltip / Separator / Skeleton 在 `wireframes.html` 中无独立演示，不能按已交付组件验收。

### 2.2 复合组件

`wireframes.html` 实际演示：Card（默认 / 可交互 / 玻璃态）、Form（纵向排布 + 实时校验）、Switch（checked 朱砂红，未选水墨灰；`role="switch"` + `aria-checked`）、Tabs（激活态朱砂红下划线）、Dialog / Sheet（静态样式示意）。状态可视化区另含按钮悬停/按压/禁用、加载/空/错误状态与笔顺关键帧。生产侧 Dialog 为真实原语；Sheet 仅作原型演示，Select / DropdownMenu / Accordion / Separator / Skeleton 不在生产 `ui/` 清单内。

### 2.3 原型业务组件演示

`wireframes.html` 实际业务演示：FeatureCard（80px 渐变图标 + 标题 hover 上移 8px）、StatsCard（ vermilion/indigo/success 三色，顶部装饰条）、EmptyState（64px 圆形图标 + 描述 + CTA）、Toast（4 类型，右上 `top-20 right-4`，`slide-in-right`）、NavLink（active 淡朱砂 + 底部圆点）。MobileNav（右侧抽屉）与 LayoutClient（玻璃态 header + skip-link）属于 `prototype.html` 的页面壳实现，不在 wireframes 业务演示区。

生产侧对照：`EmptyState` / `ErrorState` / `LoadingSpinner` 位于 `src/components/state/state-views.tsx`（不存在 `empty-state.tsx`）；NavLink 活跃态为朱砂红文字 + 下划线指示器；两个测验弹窗 id 分别为 `learn-quiz-dialog` 与 `practice-quiz-dialog`。

### 2.4 组件使用规则

1. **间距**：卡片内边距 24px；元素间距遵循 8px 网格。
2. **状态**：默认 → hover（上移+阴影）→ focus（朱砂光环）→ 选中（淡朱砂底）→ 禁用（opacity 0.5）→ 加载（Skeleton pulse）→ 错误（destructive 边 + 文案）。
3. **无障碍**：`focus-visible` 2px `ring` 轮廓 + 2px offset；交互元素带 ARIA 角色与状态属性；Skip-link 至 `#main-content`。
4. **正反例**：✓ 用 token 类与 token 圆角；✗ 内联色值 / `dark:` 前缀 / 任意圆角。

---

## 3 · 交互标准

### 3.1 交互模式库

| 模式 | 触发 | 视觉表现 |
|------|------|---------|
| 页面切换 | 路由/视图切换 | `fade-in-elegant` 0.6s + `scroll-behavior:smooth` |
| 滚动揭示 | 元素进入视口 | 原型 `.reveal` + `.is-visible`，由 `scripts/prototype-part3.js` 的 Intersection Observer 添加（见 `styles/prototype-part2.css`） |
| 错峰入场 | 列表/网格加载 | 当前原型未实现 `.stagger-children` 六阶延迟；该项仅见于生产规范描述，不得列为原型既有能力 |
| Hero 入场 | 首页加载 | eyebrow → title → subtitle → CTA → visual 顺序 |
| 模态弹窗 | 打开 Dialog | 背景模糊遮罩 + 内容缩放入场 |
| 抽屉 | 打开 Sheet/MobileNav | 右侧滑入 + 遮罩 + Escape 关闭 |
| 汉字详情 | 点击汉字卡 | 弹窗展示笔顺/词语/字义，Tab 切换 |
| 即时校验 | 输入/失焦 | 实时边框变色 + 错误文案，无需提交 |

### 3.2 交互反馈规范

| 场景 | 反馈 |
|------|------|
| 按钮点击 | active 下移 1px |
| 卡片悬停 | 上移 8px + `shadow-ink-lg` |
| 表单聚焦 | 朱砂红边框 + `ring-primary/20` 光环 |
| 操作成功 | Toast success（绿，默认 3s 自动消失） |
| 操作失败 | Toast error（红，默认 3s 自动消失） |
| 加载中 | Skeleton `animate-pulse`（原型状态可视化示意） |
| 书写完成 | 笔顺步骤逐格变朱砂红（`step.done`） |
| 测验作答 | 正确选项绿底、错误选项红底 + 显示正确答案 |

> 原型 `toast(msg, type='info', ms=3000)` 对 success/error/warning/info 四类统一默认 `3000ms`；欢迎提示显式传入 `2600ms` 是特例。不存在「error 固定 5s」的原型契约。

### 3.3 错误处理规范

| 场景 | 处理 |
|------|------|
| 表单验证 | 实时校验，错误边框 + 错误文案，阻止提交 |
| 网络错误 | Toast error + 重试按钮（如空状态「加载失败」） |
| 权限不足 | Toast warning + 引导文案 |
| 测验错误 | 即时红框 + 正确答案揭示，不阻断流程 |
| 无搜索结果 | EmptyState「未找到结果」+ 清除筛选按钮 |

### 3.4 空状态设计规范

所有空状态使用 `EmptyState` 组件，结构：**64px 圆形图标 + 标题 + 描述（≤280px）+ CTA 按钮**。常见场景：

| 场景 | 图标 | 文案 | CTA |
|------|------|------|-----|
| 无学习记录 | 📭 | 开始你的第一个汉字吧 | 开始学习 |
| 无搜索结果 | 🔍 | 试试其它关键词 | 清除筛选 |
| 加载失败 | ⚠️ | 网络似乎开了小差 | 重试 |
| 无收藏 | ⭐ | 还没有收藏的汉字 | 去浏览 |

---

## 4 · 原型文件索引

当前原型目录实算为 **11 HTML / 12 CSS / 13 JS / 5 md**：

| 文件 | 用途 |
|------|------|
| `prototype.html` | 当前首页高保真交互原型（Hero / 功能 / 汉字展示 / 设置面板 / 云同步演示） |
| `wireframes.html` | 当前组件库规范（基础/复合/业务组件 + 状态可视化 + 使用规则） |
| `learn.html` | 当前学习页（自适应汉字网格、筛选、详情弹窗） |
| `practice.html` | 当前练习页（选择题、书写练习、进度条） |
| `progress.html` | 当前进度页（统计卡、热力图、掌握度、活动流） |
| `character-detail.html` | 当前汉字学习卡变体探索（设计探索，非最终） |
| `privacy.html` / `terms.html` | 当前法律页原型示意（对应生产 `/privacy`、`/terms`，双语并列；完整正文以生产为准） |
| `index.html` | **历史归档**：v3.0 Apple 风格首页原型，仅供参考 |
| `components.html` | **历史归档**：v3.0 Apple 风格组件库，仅供参考 |
| `design-system.html` | **历史归档**：v3.0 Apple HIG / OKLCH 设计系统，仅供参考 |
| `design-spec.md` | **历史归档**：v4.0 / Apple HIG / OKLCH 文档，仅供参考，不再作为当前规范 |
| `styles/prototype-settings.css` | 设置面板 / 云同步 / 法律页样式 |
| `scripts/prototype-settings.js` | 设置面板文案补丁（4 语言演示，覆盖过时特性与测验提示） |
| `scripts/prototype-settings-ui.js` | 设置面板交互（主题三态 / 语言 / 开关 / 同步码 / 导出 / 重置） |

### 4.1 设置面板交互契约（v5.3.4 复核）

与生产 `SettingsDialog` / `CloudSyncControls` 对齐，语义化 id 保持一致：

| 元素 | id | 行为 |
|------|----|------|
| 入口 | `#settings-open` / `#drawer-settings` | 打开面板，焦点移到关闭按钮 |
| 面板 / 遮罩 | `#settings-dialog` / `#settings-scrim` | `role="dialog"` + `aria-modal`；Escape / 遮罩 / 关闭按钮均可关闭，焦点返回入口 |
| 主题 | `#theme-radio` | 三态 radiogroup（light / dark / system），持久化 `hm-theme` |
| 语言 | `#settings-language` | 原型演示 4 语言（生产 11），与头部菜单双向同步 |
| 偏好 | `#settings-haptics` / `#settings-reduce-motion` | 持久化开关；减少动效给 `<html>` 加 `.reduce-motion` |
| 云同步 | `#cloud-sync-controls` | 生成 `HM-XXXX-XXXX` 同步码、复制、上传/下载（演示 toast，无后端） |
| 导出 | `#settings-export` | 演示导出 toast，无后端；id 与生产设置面板一致 |
| 进度 | `#settings-reset` / `#settings-reset-confirm` / `#settings-reset-yes` / `#settings-reset-no` | 二次确认：`#settings-reset-yes` 清除本地偏好与进度并关闭面板；`#settings-reset-no` 仅取消确认，不清除数据 |

> 原型文案仅演示 en / zh-CN / ja / es 四种语言；生产版本的 11 语言文案以 `src/lib/i18n/translations/` 为准。

---

*本文档为原型交付规范，权威设计系统定义见 `docs/07-design-prototype.md`。两者冲突时以 `07` 为准。*
