# 项目概述

> 文档版本：v5.3.4（本轮统一文档版本；版本权威源为 `package.json`，当前 5.3.3）

## 1. 基本信息

| 项目属性 | 值 |
|---------|-----|
| 项目名称 | HanziMaster 汉字大师 |
| 当前版本 | v5.3.3（权威源 `package.json` 的 `version`；本轮文档修订标注 v5.3.4） |
| 项目类型 | 汉字书写练习 Web 应用（纯前端，本地优先） |
| 主要语言 | TypeScript（strict） |
| 应用框架 | Next.js 16 App Router + React 19 |
| Node.js | `24.11.0`（`engines.node` 精确锁定，与 `.nvmrc` 一致） |
| 包管理器 | pnpm `>= 11`（`packageManager: pnpm@11.24.0`，强制） |
| 部署平台 | Vercel / 腾讯云 EdgeOne Pages |
| 规范文档 | `docs/`（入口 [index.md](index.md)） |

### 1.1 背景与问题陈述

汉字书写学习的主要障碍不是「看不到字」，而是**看不到正确的笔顺与结构**，且缺少即时反馈。传统字帖依赖纸质临摹，无法给出笔画顺序提示、方向校验与进度追踪；通用语言学习应用则以词汇/语法为主，缺少田字格书写这一核心动作。

HanziMaster 以「练习写汉字」为产品主线，把「笔顺演示 → 田字格手写 → 拼音测验」压缩为一条无需注册、打开即用的闭环。产品明确**不做**通用聊天、AI 生成后端与账号体系，避免把学习工具变成内容平台。

### 1.2 量化目标与验证口径

| 目标 | 指标 | 当前口径 / 目标 |
|------|------|----------------|
| 零门槛使用 | 注册步骤数 | 0；首屏即进入练习（首页 CTA 直达 `/practice`） |
| 本地优先 | 学习明细上传量 | 0；仅当用户主动使用同步码上传时，备份经 `/api/progress` 写入私有 Blob（Blob 侧存储，不承诺端到端加密） |
| 多语言可达 | 界面语言数 | 11 种（含 `ar` RTL），`pnpm i18n:lint` 校验键集合一致 |
| 内容覆盖 | 可学汉字数 | 12 个基础字，笔顺 SVG 数据约 12 KB |
| 首屏性能 | 首屏 JS / 字体预算 | 首屏/懒加载 JS 按 gzip 传输体积、字体按 woff2 原始体积判定（`MAX_FIRST_LOAD_KB` / `MAX_FONT_KB`，OPT-01/11、CI-02） |
| 代码质量 | 单文件行数 | ≤200 行（`pnpm check:lines`）；`tsc` 0 error、`eslint` 0/0 |
| 测试覆盖 | 单测规模 | `src/` 下 62 个单测文件；用例数以 `pnpm test` 实测输出为准（不维护固定数字，见 [06-testing.md](06-testing.md) §2） |
| 线上可信度 | SEO / i18n 线上判据 | canonical / sitemap 无 `localhost`，`/zh-CN` 首屏 `lang="zh-CN"`（P0-32 待外部复验） |

技术栈选型理由与架构分层见 [02-architecture.md](02-architecture.md)；部署形态与环境变量见 [05-deployment.md](05-deployment.md)。

## 2. 项目简介

HanziMaster 汉字大师通过引导式练习、笔顺展示与结构提示帮助用户掌握汉字书写，提供基础学习、田字格书写练习、拼音测验与学习进度追踪；界面支持深色/浅色模式、11 种语言与移动端适配。进度主存储为浏览器 localStorage；可在设置面板生成同步码，将备份选择性同步到 Vercel Blob 私有 store（`/api/progress`，未配置凭证时返回 503 并降级为纯本地）。无用户账户体系、无 AI 服务依赖。

**使用入口**：访问 `/`（功能介绍）、`/learn`（12 个基础汉字）、`/practice`（书写与测验）；页头齿轮打开设置面板切换主题、语言与进度选项；URL 语言前缀由 `src/proxy.ts` 协商（如 `/zh-CN/learn`）。面向用户的完整操作步骤见 [08-user-guide.md](08-user-guide.md)，开发者 API 见 [openapi.yaml](openapi.yaml)。

## 3. 目标与范围

**目标**：提供以**练习写汉字**为核心的引导式体验（笔顺演示 → 田字格手写 → 拼音测验）；用东方水墨·朱砂红设计系统打造一致、响应式、可访问的界面；以类型安全与 11 语言一致的多语言支持降低维护成本。

**目标用户**：中文学习者（入门到进阶）、需要练习汉字书写的用户、对汉字笔顺与结构感兴趣的用户。

**包含**：笔顺演示与结构提示、田字格 Canvas 书写练习、拼音测验、汉字字库与进度统计、主题切换、11 语言国际化、响应式设计、安全响应头。

**不包含**：用户账户体系、社交功能、在线课程购买、服务端业务数据库、AI 生成式能力（原型与应用文案中残留的历史键名不代表存在 AI 后端）。可选云端备份使用 Vercel Blob 私有 store，同步码即凭证，无账户体系。

## 4. 核心功能

| 模块 | 说明 | 主要实现 |
|------|------|---------|
| 笔顺与结构反馈 | 笔画顺序指引与结构提示 | `src/lib/stroke-order-data.ts`、`src/components/learn/stroke-order-demo.tsx` |
| 汉字字库与笔顺 | 12 个基础汉字、笔顺演示、词条/例句/发音、键盘切换 | `src/lib/characters*.ts`、`src/components/learn/` |
| 田字格书写 | Canvas 手写，支持鼠标/触控/触控笔，带发音播放 | `src/components/practice/writing-canvas*.tsx` |
| 拼音测验 | 4 选 1，实时正确/错误统计与准确率 | `src/components/practice/quiz-dialog.tsx`、`src/components/learn/quiz-dialog.tsx` |
| 学习进度 | 连胜天数、准确率、周活动，本地持久化 | `src/hooks/use-progress.ts`、`src/lib/progress-utils.ts` |
| 主题 | 深色 / 浅色 / 跟随系统，偏好持久化 | `src/components/theme-provider.tsx`、`src/components/theme-toggle.tsx` |
| 国际化 | 11 语言切换，浏览器语言检测，类型安全键 | `src/lib/i18n/`、`src/components/locale-provider.tsx` |
| 状态视图 | 空 / 错误 / 加载态与路由错误边界 | `src/components/state/state-views.tsx`、`src/app/error.tsx` 等 |

## 5. 技术栈（与 `package.json` 一致）

| 分类 | 技术 | 声明版本 | 用途 |
|------|------|---------|------|
| 框架 | Next.js | `16.4.6` | App Router、构建、安全响应头、字体加载 |
| UI | React / React DOM | `19.3.1` | 组件与 RSC |
| 语言 | TypeScript | `6.0.3` | 类型系统（strict） |
| 样式 | Tailwind CSS | `4.3.4` | 原子化样式 |
| 样式编译 | `@tailwindcss/postcss` / PostCSS | `4.3.4` / `8.5.15` | 构建链 |
| 设计令牌 | `globals.css @theme` + `styles/theme-colors.css` + `styles/utilities.css` | — | 语义 token、扩展色阶与动画工具类（单一来源，分层组织） |
| 组件原语 | `@radix-ui/react-dialog 1.3.1` / `react-slot 1.5.0` / `react-tooltip 1.4.1`；`shadcn 4.23.0`（dev）；`lucide-react 1.76.0` | — | 按需子包（无聚合包）、基础组件、图标 |
| 样式工具 | `clsx 2.1.1` / `tailwind-merge 3.7.1` / `class-variance-authority 0.7.1` / `tw-animate-css 1.4.0` | — | 类名合并与变体 |
| 错误监控 | `@sentry/nextjs 11.11.0` | — | 未配置 DSN 时零开销（见 §7） |
| 国际化 | 自定义 i18n Context | — | 11 语言，`TranslationKey` 联合类型 |
| 测试 | Vitest `5.1.1` + jsdom `30.1.3` + Testing Library `16.3.3` + `@vitest/coverage-v8 5.1.1` | — | 62 个单测文件；用例数以 `pnpm test` 实测为准 |
| E2E | `@playwright/test 1.65.1` + `@axe-core/playwright 4.14.0` | — | `e2e/`，当前仅 `a11y.spec.ts`；CI 的 e2e job 已实跑该门禁 |
| Lint | ESLint `10.15.0` + `@typescript-eslint 8.73.0` + Next 插件 `16.4.6` | — | flat config |
| 格式化 | Prettier `3.10.1`（`.prettierrc.json`） | — | `pnpm format` 可用 |
| API 规范 | `@redocly/cli 2.84.0` | — | `pnpm openapi:lint` 校验 `docs/openapi.yaml`，CI 内置 |
| 字体 | `next/font/google`（Space Grotesk / Playfair Display / JetBrains Mono）+ `globals.css:16` 系统中文衬线栈 | — | 仅 3 款拉丁字体由 next/font 加载；`--font-serif` 非 Noto Serif SC |

版本信息的唯一权威源是 `package.json`；本表在依赖变更时同步，勿按记忆填写。运行期版本展示链路见 [03-development.md](03-development.md) §4。

## 6. 仓库目录结构

```
HanziMaster/
├── src/                            # 应用源码
│   ├── app/                        # App Router 路由与全局样式
│   │   ├── page.tsx / learn/ / practice/          # 三个 Server 外壳页面路由
│   │   │                                          #   交互内核在 components/pages/*-page.tsx（Client）
│   │   ├── error.tsx / loading.tsx / not-found.tsx / global-error.tsx
│   │   ├── learn/error.tsx · practice/error.tsx   # 路由级错误边界
│   │   ├── privacy/ · terms/       # 法律条款静态页（内容在 src/content/）
│   │   ├── api/health/route.ts     # 健康检查端点
│   │   ├── api/progress/route.ts   # 可选云端同步（POST {code, backup?}；GET 405）
│   │   ├── manifest.ts / robots.ts / sitemap.ts / llms.txt/route.ts   # PWA 与 SEO/GEO
│   │   ├── globals.css             # 语义 design token（@theme，含 --font-serif 系统中文栈）
│   │   └── styles/                 # utilities.css / keyframes.css / rtl.css / theme-colors.css / reduced-motion.css
│   ├── proxy.ts                    # Next.js 16 中间件：URL 级 i18n 前缀协商与请求头注入
│   ├── components/                 # ui/ learn/ practice/ state/ 与跨页面组件
│   ├── hooks/                      # use-progress / use-pronunciation / use-haptic …
│   ├── content/                    # privacy / terms 法律文案（中英分段）
│   ├── instrumentation.ts / instrumentation-client.ts   # Sentry 初始化钩子
│   └── lib/                        # characters / storage / utils / version / progress-utils
│       ├── i18n/                   # index.ts / translate.ts / translations/（11 语言）+ extensions/
│       └── __tests__/              # 纯逻辑单测
├── e2e/                            # Playwright 端到端测试（仅 a11y.spec.ts）
├── docs/                           # 规范文档 23 篇 md + openapi.yaml（见 [index.md](index.md)）
├── prototype/                      # 11 HTML / 12 CSS / 13 JS / 5 md
├── scripts/                        # 18 个 Node 工具脚本（见 [03-development.md](03-development.md) §3）
├── tmp/                            # 会话级临时文件（gitignore，会话结束清空）
├── cache/                          # 可再生缓存：TS 增量、Vitest/Vite 缓存与覆盖率（gitignore）
├── log/                            # 运行日志：测试输出等（gitignore）
├── reports/                        # 正式核验产物（gitignore，不提交）
├── .github/                        # workflows/（ci.yml quality/coverage/e2e · deploy.yml · release.yml）、dependabot.yml、社区文件
├── .trae/                          # 编辑器协作规则与命令
├── sentry.edge.config.ts / sentry.server.config.ts       # Sentry 构建配置（未配 DSN 时不启用）
├── package.json                    # 依赖、脚本、版本唯一权威源
├── pnpm-workspace.yaml / pnpm-lock.yaml
├── metadata.json                   # 项目展示元数据（版本需同步）
├── next.config.mjs                 # CSP 与安全响应头、版本/build 注入、Sentry 包装、体积分析
├── tsconfig.json / eslint.config.js / vitest.config.ts / vitest.setup.ts
├── playwright.config.ts / postcss.config.js / components.json
├── vercel.json / edgeone.json      # 部署平台配置
├── .env.example / .npmrc / .nvmrc / .prettierrc.json / .prettierignore
├── LICENSE / NOTICE                # MIT 许可与第三方声明
├── README.md / README_EN.md / CONTRIBUTING.md / CONTRIBUTING_EN.md
├── CHANGELOG.md / HanziMaster.code-workspace
└── (无 VERSION 文件、无 .gitmessage)
```

> `.env.local` 若存在属于本地可选文件且被忽略；可选环境变量及占位说明见 `.env.example` 与本文 §7。原型与归档文档目录说明见 `prototype/PROJECT_STRUCTURE.md`（归档性质，以本文与 [index.md](index.md) 为准）。

## 7. 环境变量

运行核心页面**不需要任何变量**；但**生产构建必须显式注入 `NEXT_PUBLIC_SITE_URL`**（`next.config.mjs` 对非法值 fail-closed 阻断构建；未注入时 `scripts/prepare-site-url.mjs` 写入兜底域名，见 [05-deployment.md](05-deployment.md) §3 / §7）。占位说明见 `.env.example`：

| 变量 | 说明 | 必填 |
|------|------|------|
| `NEXT_PUBLIC_SITE_URL` | 站点绝对地址（无尾斜杠/query/hash），用于 `metadataBase` / canonical / hreflang / sitemap；本地留空回退 `http://localhost:3000` | **生产构建必填**（非法值阻断构建） |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | GA4 衡量 ID；未设置完全不加载统计脚本，设置后仍需用户在同意横幅中选择「接受」 | 否 |
| `SENTRY_DSN` / `NEXT_PUBLIC_SENTRY_DSN` / `SENTRY_ORG` / `SENTRY_PROJECT` / `SENTRY_AUTH_TOKEN` | Sentry 错误监控与 source maps 上传；未设置 DSN 时不启用、零开销 | 否（CI 构建需 AUTH_TOKEN 上传） |
| `BLOB_HANZI_READ_WRITE_TOKEN` / `BLOB_HANZI_STORE_ID` | 可选云端进度同步：Vercel Blob 私有 store 的读写凭证与 store 标识（应用自有变量名，优先于 SDK 默认的 `BLOB_READ_WRITE_TOKEN` / `BLOB_STORE_ID`，后者仍兼容）；未配置时 `/api/progress` 返回 503，应用保持纯本地模式 | 否 |
| `ANALYZE` | `ANALYZE=1 pnpm build` 生成 bundle 分析报告（写入框架构建目录 `.next/analyze/`，由 Next/Vercel 预设接管） | 否 |
| `MAX_BUNDLE_KB` | 构建后产物体积门禁阈值（KB），由 `check-bundle-size.mjs` 读取 | 否 |
| `NEXT_DIST_DIR` | 自定义构建输出目录，供并行预览/检查脚本隔离 `.next` 使用 | 否 |
| `VERCEL_TOKEN` / `VERCEL_ORG_ID` / `VERCEL_PROJECT_ID` | 仅 `deploy.yml`（GitHub Actions）使用，配置在仓库 Secrets | CI 部署时 |

版本与 build 编号由 `next.config.mjs` 构建时注入 `NEXT_PUBLIC_APP_VERSION` / `NEXT_PUBLIC_BUILD_ID`，无需手工配置。

## 8. 相关文档

- [文档中心与术语约定](index.md)
- [技术架构](02-architecture.md)
- [开发指南](03-development.md)
- [API 参考](04-api-reference.md)
- [编码规范](coding-standards.md)
- [用户操作指南](08-user-guide.md)
- [部署指南](05-deployment.md)
