# 技术架构

> 文档版本：v5.3.4（本轮统一文档版本；版本权威源为 `package.json`，当前 5.3.3）

本文描述**当前代码的实际架构**。组件 API 见 [04-api-reference.md](04-api-reference.md)，设计系统见 [07-design-prototype.md](07-design-prototype.md)，编码约束见 [coding-standards.md](coding-standards.md)。

## 1. 架构分层

```
┌──────────────────────────────────────────────────────────┐
│ 入口层  src/app/                                          │
│   layout.tsx（Server Component：字体、Metadata、Providers） │
│   proxy.ts（Next 16 中间件：URL 级 i18n 前缀协商 / 请求头）  │
│   page.tsx / learn/page.tsx / practice/page.tsx           │
│   （三者为 Server 外壳；交互内核在 components/pages/      │
│    home-page / learn-page / practice-page，'use client'）  │
│   error.tsx / loading.tsx / not-found.tsx                 │
├──────────────────────────────────────────────────────────┤
│ 状态层  React Context                                     │
│   LocaleProvider（locale / t / setLocale）                 │
│   ThemeProvider（theme / setTheme）                        │
│   useProgress（进度、连胜、准确率、周活动）                 │
├──────────────────────────────────────────────────────────┤
│ 组件层  src/components/                                   │
│   ui/（button / dialog / tooltip / badge）                 │
│   learn/ · practice/ · state/ · 导航与卡片                  │
├──────────────────────────────────────────────────────────┤
│ 逻辑层  src/hooks/ + src/lib/                             │
│   characters / stroke-order-data / progress-utils          │
│   i18n（index + translate + 11 语言） / storage / version  │
├──────────────────────────────────────────────────────────┤
│ 基础设施                                                  │
│   next.config.mjs（CSP + 安全头 + 版本/build 注入）         │
│   next/font/google（字体） · localStorage（持久化）         │
│   Vercel / EdgeOne（部署）                                 │
└──────────────────────────────────────────────────────────┘
```

> 当前三个页面**路由根**是 Server Component（只做外壳与组件组合），交互逻辑位于 `src/components/pages/*-page.tsx` 的 Client Component（`'use client'`，依赖 i18n Context 与浏览器 API）；根布局也保持 Server Component。历史版本「三个页面都是 Client Component」的表述已过时。新增纯静态区块应优先留在服务端边界。

## 2. 路由与页面

| 路由 | 文件 | 边界 | 职责 |
|------|------|------|------|
| `/` | `src/app/page.tsx` → `components/pages/home-page.tsx` | Server 外壳 → Client 内核 | Hero、功能特性、永字八法演示 |
| `/learn` | `src/app/learn/page.tsx` → `components/pages/learn-page.tsx` | Server 外壳 → Client 内核 | 字符网格、详情、发音、笔顺、测验、键盘切换 |
| `/practice` | `src/app/practice/page.tsx` → `components/pages/practice-page.tsx` | Server 外壳 → Client 内核 | 书写练习、拼音测验、真实进度统计 |
| `/privacy` · `/terms` | `src/app/privacy/page.tsx` / `terms/page.tsx` | Server | 法律条款静态页（文案在 `src/content/`） |
| `/api/health` | `src/app/api/health/route.ts` | Server | 健康检查，返回版本与 build 编号 |
| `/api/progress` | `src/app/api/progress/route.ts` | Server | 可选云端进度同步（`POST { code, backup? }`，Vercel Blob 私有 store；未配置凭证时 503 降级） |
| SEO / PWA | `manifest.ts` / `robots.ts` / `sitemap.ts` | Server | manifest、robots、sitemap 生成（manifest 按 cookie 语言输出 `lang` / `dir`） |
| 中间件 | `src/proxy.ts` | Edge | Next.js 16 中间件约定文件（非旧 `middleware.ts`）：`/{locale}/` 前缀协商、rewrite 并注入 `x-hanzi-locale` / `x-hanzi-path` 请求头 |
| 路由态 | `error.tsx` / `loading.tsx` / `not-found.tsx` / `global-error.tsx`（含 `learn/`、`practice/` 级 error） | Client | 错误边界、加载、404 |
| 根布局 | `layout.tsx` | Server | 字体、Metadata、Provider 组合、GA、`LayoutClient` |

`src/app/styles/` 存放从 `globals.css` 拆出的 `utilities.css`（动画工具类）、`keyframes.css`、`rtl.css`（RTL 布局规则）、`theme-colors.css`（扩展色阶）与 `reduced-motion.css`，保证单文件 ≤ 200 行。

## 3. 模块职责

| 模块 | 路径 | 职责 |
|------|------|------|
| 布局与导航 | `layout-client.tsx` / `nav-link.tsx` / `mobile-nav.tsx` | 站点头尾、桌面导航、移动抽屉、版本展示 |
| 设置 | `settings-dialog.tsx`、`lib/settings.ts` | 头部齿轮按钮 + 全局设置弹窗（主题/语言/震动/减少动效/重置进度），偏好版本化持久化于 `hanzi-master-settings` |
| 主题 | `theme-provider.tsx` / `theme-toggle.tsx` | dark / light / system 三态，`.dark` 类切换与持久化 |
| 国际化 | `components/locale-provider.tsx`、`lib/i18n/` | 语言状态、`t()` 插值、`TranslationKey` 类型、11 语言包 |
| 学习 | `components/learn/` | 字符网格/详情、笔顺演示、测验弹窗 |
| 练习 | `components/practice/` | 书写弹窗与 Canvas（`writing-canvas.tsx` + 拆分的 input/animation/scoring/utils/keyboard 模块）、练习选项、周进度、测验 |
| 状态视图 | `components/state/state-views.tsx` | `EmptyState` / `ErrorState` / `LoadingSpinner` |
| 基础原语 | `components/ui/` | `button` / `dialog` / `tooltip` / `badge`（shadcn 风格，radix-nova preset） |
| 数据与逻辑 | `lib/characters*.ts`、`stroke-order-data.ts`、`progress-utils.ts` | 12 个汉字数据、笔顺数据、进度计算 |
| 存储 | `lib/storage.ts` | `safeGetItem` / `safeSetItem`（静默降级）、`trySetItem`（返回布尔供调用方判断写入失败），版本化 + schema 校验，统一 `window.localStorage` |
| 版本 | `lib/version.ts` | `APP_VERSION` / `BUILD_ID` / `VERSION_LABEL`（读取注入值） |
| hooks | `hooks/use-*.ts` | 进度、发音、滚动 reveal、右滑关闭、震动反馈 |
| 通用 | `lib/utils.ts`、`feature-card.tsx`、`stats-card.tsx`、`toast.tsx` | 类名合并、卡片与提示 |

## 4. 数据流

```
用户交互
  ├─ 主题切换 → ThemeProvider → document.documentElement.classList(.dark)
  │            → safeSetItem('hanzi-master-theme')
  ├─ 语言切换 → LocaleProvider → document.documentElement.lang / dir
  │            → history.replaceState(/{locale}/...) + cookie + localStorage
  │            → 同步 head 的 canonical / hreflang / og:locale → 所有 t() 消费组件重渲染
  └─ 书写/测验 → useProgress → progress-utils 计算
               → safeSetItem('hanzi-master-progress') → 周活动/准确率/连胜视图
```

本地持久化统一走 `src/lib/storage.ts`（带 `STORAGE_VERSION` 与 schema 校验，过滤 NaN 与非法日期）；唯一例外是 `pwa-install-prompt.tsx` 为兼容旧版 `'1'` 标记而用 `try/catch` 包裹的一次性原始读取。可选云端同步：设置面板生成 128 bit 同步码（凭证），经 `/api/progress` 用 `@vercel/blob` 私有 store 读写进度备份；token 缺失时端点返回 503，前端保持纯 localStorage 运行。无用户账户体系。

## 5. 版本与构建标识

`package.json` 的 `version` 是唯一权威源。`next.config.mjs` 在 dev / build 时读取它，注入 `NEXT_PUBLIC_APP_VERSION` 与构建时刻的 `NEXT_PUBLIC_BUILD_ID`（`yymmddhhmm`，10 位）；`src/lib/version.ts` 暴露 `VERSION_LABEL`；`layout-client.tsx` 通过 `t('footer.copyright', { versionLabel })` 插值到 `#footer-version`，移动抽屉读 `#drawer-version`。因此 11 个语言文件不含字面版本号。完整链路见 [03-development.md](03-development.md) §4。

## 6. 安全与配置

- CSP 与 `X-Content-Type-Options` / `X-Frame-Options` / `Referrer-Policy` / `Permissions-Policy` / `Cross-Origin-Opener-Policy` 由 `next.config.mjs` 的 `headers()` 对 `/:path*` 统一注入；生产 CSP 放行 Google Fonts 与 Analytics 域名，`script-src` 因 App Router 内联脚本需要 `'unsafe-inline'`。已废弃的 `X-XSS-Protection` **不再发送**。
- **中间件**：`src/proxy.ts` 是 Next.js 16 的中间件约定文件（`middleware.ts` 已弃用），负责 `/{locale}/` URL 前缀协商、rewrite 到既有页面，并注入 `x-hanzi-locale` / `x-hanzi-path` 请求头供 RSC 首屏读取；`Accept-Language` 采用精确匹配优先于主干匹配的策略。历史版本本文曾写「无 proxy.ts」，已纠正。
- `next/font/google` 是唯一联网构建依赖，仅加载 Space Grotesk / Playfair Display / JetBrains Mono 三款拉丁字体；`--font-serif` 由 `globals.css:16` 的系统中文衬线栈提供，不走 next/font。离线构建失败属环境限制。
- `components.json` 记录 shadcn 配置（style `radix-nova`、`rsc: true`、别名 `@/components` 等）。
- 设计令牌单一来源：`globals.css @theme`（语义 token）+ `styles/theme-colors.css`（扩展色阶/阴影）+ `styles/utilities.css`（动画工具类），见 [coding-standards.md](coding-standards.md) §8。

## 7. 测试与质量

Vitest `5.1.1` + jsdom，测试就近放在各模块 `__tests__/`，当前 `src/` 下 **62 个单测文件**（用例数以 `pnpm test` 实测输出为准，不写死数字）；`i18n.test.ts` 校验 11 语言叶子键一致。Playwright `1.65.1` 与 `@axe-core/playwright` 已接入 `playwright.config.ts`、`e2e/` 与 `test:e2e` 脚本，当前 E2E 仅 `e2e/a11y.spec.ts`；覆盖率阈值门禁已配置（`@vitest/coverage-v8 5.1.1`，80/70/80/80）。E2E、OpenAPI lint 与文档链接门禁均已在 CI 的 `quality` / `e2e` job 中生效（[ci.yml](../.github/workflows/ci.yml)）。质量门禁（类型检查 / lint / 单测 / 行数 / 审计 / 构建 / 体积 / i18n / 版本展示位）见 [coding-standards.md](coding-standards.md) §11，测试细节见 [06-testing.md](06-testing.md)；CI 工作流见 [05-deployment.md](05-deployment.md) §6。

## 8. 技术选型理由

| 选择 | 理由 |
|------|------|
| Next.js 16 App Router | 文件系统路由、RSC 边界、内置构建与安全头注入 |
| React Context | 状态规模小，无需额外状态库；Provider 组合清晰 |
| Tailwind CSS 4 + `@theme` | 语义 token 与原子类结合，深色模式与响应式统一 |
| 自定义 i18n | 11 语言静态包 + `TranslationKey` 编译期约束，无运行时依赖 |
| localStorage | 本地优先、离线可用、无账户与后端成本 |
| Vitest + Testing Library | 与 Vite 生态一致，jsdom 覆盖组件与交互路径 |

## 8.1 部署拓扑与运行时边界

```mermaid
flowchart LR
    U[浏览器] -->|静态资源 / RSC| P[Vercel 或 EdgeOne OpenNext]
    U -->|POST code+backup| A[/api/progress]
    P --> M[src/proxy.ts 中间件<br/>语言协商 + rewrite]
    P --> R[App Router 页面<br/>RSC + Client 组件]
    A --> B[(Vercel Blob 私有 store<br/>未配置则 503 → 本地降级)]
    U -.localStorage / storage 事件.-> L[(本机进度 / 设置 / 主题)]
    P --> O[Sentry / GA4<br/>需显式配置 + 同意]
```

运行时边界：

- **边缘/服务端**：`src/proxy.ts`（纯 `@/lib/site` 常量，无 `node:` 依赖）与 `/api/progress`（同步码校验、限流、Blob 读写）是主要服务端业务逻辑；另有 `/api/health` 健康检查与 `llms.txt` 静态事实摘要 Route Handler。
- **客户端**：Theme → Locale → Tooltip → LayoutClient → Toast 五层 Provider；状态以 React Context + localStorage 为主（拆分建议见 [10-optimization-roadmap.md](10-optimization-roadmap.md) OPT-06/08）。
- **静态资源**：字体经 `next/font/google` 在构建期下载；PWA `public/sw.js` + `offline.html` 提供离线兜底。
- **外部依赖**：仅 Google Fonts（构建期）、可选 GA4 / Sentry / Vercel Blob；无 AI 后端、无数据库、无用户账户体系。

部署平台必须按 Next.js 应用（而非纯静态站点）托管，否则中间件与 API 路由失效；详见 [05-deployment.md](05-deployment.md) §4。

## 9. 相关文档

- [项目概述](01-overview.md)
- [开发指南](03-development.md)
- [API 参考](04-api-reference.md)
- [编码规范](coding-standards.md)
- [设计系统规范](07-design-prototype.md)
- [部署指南](05-deployment.md)
