# HanziMaster 汉字大师 v5.3.8

[English](README_EN.md) | [简体中文](README.md)

[![CI](https://github.com/Tanox/HanziMaster/actions/workflows/ci.yml/badge.svg)](https://github.com/Tanox/HanziMaster/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
![Node](https://img.shields.io/badge/node-24.11.0-339933)
![pnpm](https://img.shields.io/badge/pnpm-%E2%89%A511-F9AD00)
![Next.js](https://img.shields.io/badge/Next.js-16.4.6-black)
![React](https://img.shields.io/badge/React-19.3.1-61DAFB)
![i18n](https://img.shields.io/badge/i18n-11%20%E8%AF%AD%E8%A8%80-8A2BE2)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)

一款以**练习写汉字**为核心的本地优先应用：跟随笔顺演示，在田字格里手写练习，再用拼音测验巩固。进度默认只存在浏览器 localStorage，无需账户；可选通过同步码把备份写入 Vercel Blob 私有 store（未配置凭证时返回 503 并自动降级为纯本地），无 AI 后端。

## 预览

| 首页（浅色 / 深色） | 学习 · 练习 |
| --- | --- |
| ![首页浅色](docs/assets/screenshots/home-light.png) ![首页深色](docs/assets/screenshots/home-dark.png) | ![学习页](docs/assets/screenshots/learn.png) ![练习页](docs/assets/screenshots/practice.png) |

## 主要功能

- **笔顺与结构反馈** — 笔画顺序指引与结构提示
- **多种学习模式** — 基础学习、书写练习、拼音测验、进度追踪
- **田字格书写练习** — Canvas 手写，支持鼠标/触控/触控笔，带发音播放
- **拼音测验** — 4 选 1，实时正确/错误统计与准确率分析
- **个性化进度** — 结果自动持久化，连胜天数、准确率、周活动可视化
- **11 种语言** — 简中、繁中、英、日、韩、西、法、德、葡、阿、俄
- **深色模式** — 跟随系统或手动切换（浅色 / 深色 / 系统）
- **东方水墨·朱砂红设计系统** — ink / vermilion / indigo 色阶，token 单一来源、分层组织（`globals.css @theme` + `styles/theme-colors.css`）
- **移动端适配** — 手机与平板完整支持

## 快速开始

### 环境要求

| 工具 | 要求 | 说明 |
|------|------|------|
| Node.js | `24.11.0` | `package.json` `engines.node` 精确锁定，与 `.nvmrc` 一致 |
| 包管理器 | pnpm `>= 11` | 强制（`preinstall: npx only-allow pnpm`、`.npmrc`） |
| 浏览器 | Chrome / Firefox / Safari / Edge 最新版 | 开发与测试 |

### 安装与启动

```bash
git clone <仓库地址>
cd HanziMaster
pnpm install
pnpm dev
```

访问 `http://localhost:3000`。生产构建：

```bash
pnpm build
pnpm start
```

### 配置

- 核心页面无需环境变量；需要可选项时把 `.env.example` 复制为 `.env.local`（不入库）。
- **生产构建必须显式配置 `NEXT_PUBLIC_SITE_URL=https://<正式域名>`**（无尾斜杠）；显式非法值会 fail-closed 阻断构建，避免 canonical / hreflang / sitemap 指向兜底域名。本地开发可留空，回退 `http://localhost:3000`。
- 可选云端同步：配置 `BLOB_HANZI_READ_WRITE_TOKEN` / `BLOB_HANZI_STORE_ID`（兼容 SDK 默认变量 `BLOB_READ_WRITE_TOKEN` / `BLOB_STORE_ID`）；未配置时 `/api/progress` 返回 503，应用保持纯本地模式。
- GA4 / Sentry / 体积分析等完整变量表见 [.env.example](.env.example) 与 [docs/01-overview.md](docs/01-overview.md) §7。

### 使用入口

- `/` 功能介绍与永字八法演示；`/learn` 12 个基础汉字的发音、笔顺与测验；`/practice` 田字格书写与拼音测验。
- 页头齿轮打开设置面板：主题（浅色 / 深色 / 系统）、语言（11 种）、动效与震动、进度导入导出及可选同步码云备份。
- URL 语言前缀由 `src/proxy.ts` 协商（如 `/zh-CN/learn`）；面向用户的操作步骤见 [docs/08-user-guide.md](docs/08-user-guide.md)。
- 开发者入口：`/api/health` 健康检查、`/api/progress` 云同步（仅 POST）、[docs/openapi.yaml](docs/openapi.yaml) 机器可读规范。

### 常用脚本

| 命令 | 说明 |
|------|------|
| `pnpm dev` | 开发服务器（HMR） |
| `pnpm build` | 生产构建 |
| `pnpm start` | 生产服务器（默认端口 3000） |
| `pnpm typecheck` | 类型检查（先确保 `cache/` 存在，再运行 `tsc --noEmit`） |
| `pnpm lint` | ESLint 检查（`eslint .`） |
| `pnpm lint:fix` | ESLint 自动修复 |
| `pnpm test` | 单元测试（Vitest） |
| `pnpm test:watch` | 监听模式 |
| `pnpm test:run` | 测试包装器（测试日志落 `log/test-out.log`，覆盖率落 `cache/coverage/`，透传 `--coverage`） |
| `pnpm test:e2e` / `pnpm e2e` | Playwright 端到端测试（当前仅 `e2e/a11y.spec.ts`，含 axe 无障碍断言） |
| `pnpm e2e:ui` | E2E 可视化调试模式 |
| `pnpm check:lines` | 源文件行数门禁（≤ 200 行） |
| `pnpm check:root` | 根目录清洁度门禁（临时脚本/产物禁止落仓库根） |
| `pnpm check:csp` | `next.config.mjs` 与 `edgeone.json` 安全响应头一致性门禁 |
| `pnpm bundle:check` | 构建产物体积预算门禁 |
| `pnpm i18n:lint` | 11 语言与扩展文案模块键/占位符一致性校验 |
| `pnpm docs:links` | Markdown 相对链接有效性校验（结果写 `reports/doc-links.txt`，CI 使用） |
| `pnpm openapi:lint` | Redocly 校验 `docs/openapi.yaml`（CI 使用） |
| `pnpm prototype:parity` | 原型与生产页面对齐校验 |
| `pnpm version:sync` / `pnpm version:check` | 同步 / 校验全局版本展示位（`version:check` 由 CI 使用） |
| `pnpm perf:vitals` | Web Vitals 采集 |
| `pnpm analyze` | 构建产物分析 |
| `pnpm format` | Prettier 格式化 |
| `pnpm security:audit` | 生产依赖审计（`pnpm audit --prod --audit-level=high`） |
| `pnpm security:audit:dev` | 全量审计（含 dev 链） |
| `pnpm clean:tmp` / `clean:cache` / `clean:log` / `clean:all` | 按固定目录清理临时文件（脚本支持 `--dry-run`） |

类型检查用 `pnpm exec tsc --noEmit`。本机若遇 `ERR_PNPM_IGNORED_BUILDS`，见 [docs/coding-standards.md](docs/coding-standards.md) §11 的 Node 直跑等价命令。

> 项目强制 pnpm：`npm install` / `yarn` 会被 `preinstall` 钩子拦截；仓库只有 `pnpm-lock.yaml`。

## 项目结构

```
src/
├── app/                     # App Router：page / learn / practice + privacy / terms
│   ├── error.tsx / loading.tsx / not-found.tsx / global-error.tsx
│   ├── api/health/route.ts  # 健康检查端点
│   ├── api/progress/route.ts # 可选云同步（POST {code, backup?}，GET 405）
│   ├── manifest.ts / robots.ts / sitemap.ts / llms.txt/route.ts
│   ├── globals.css          # 语义 design token（@theme）
│   └── styles/              # utilities.css / keyframes.css / rtl.css
├── components/              # ui/ learn/ practice/ state/ 与跨页面组件
│   ├── ui/                  # button / badge / dialog / tooltip
│   ├── learn/ · practice/   # 页面业务子组件
│   └── state/               # EmptyState / ErrorState / LoadingSpinner
├── hooks/                   # use-progress / use-pronunciation / use-haptic …
├── content/                 # 法律条款文案（中英分段）
└── lib/                     # characters / storage / utils / version / progress-utils
    ├── i18n/                # index + translate + 11 语言 translations/ + extensions/
    └── __tests__/           # 纯逻辑单测

e2e/                         # Playwright 端到端测试（仅 a11y.spec.ts）
prototype/                   # 11 HTML / 12 CSS / 13 JS / 5 md（源码均 ≤200 行）
docs/                        # 规范文档 23 篇 md + openapi.yaml（入口 docs/index.md）
scripts/                     # 18 个 Node 工具脚本（见 docs/03-development.md §3）
tmp/                         # 会话临时文件（gitignore，用完即清）
cache/                       # 可再生缓存：TS 增量 / Vitest 缓存与覆盖率 / Playwright 产物（gitignore）
log/                         # 运行日志：测试输出等（gitignore）
reports/                     # 正式核验产物（gitignore，不提交）
.github/workflows/           # ci.yml（quality / coverage / e2e 三 job，含 OpenAPI、文档链接门禁）
                             # deploy.yml（Vercel 部署）/ release.yml（自动发布）
```

三个页面根（`src/app/page.tsx` / `learn/page.tsx` / `practice/page.tsx`）是 Server 外壳，交互内核 `src/components/pages/*-page.tsx` 为 Client Component。CSP 与安全响应头由 `next.config.mjs` 的 `headers()` 统一注入；`src/proxy.ts` 是 Next.js 16 的中间件（URL 级 i18n 前缀协商与请求头注入）。完整目录树见 [docs/01-overview.md](docs/01-overview.md) §6。

## 版本与构建标识

版本号唯一权威源是 `package.json` 的 `version`。`next.config.mjs` 在 dev / build 时读取并注入 `NEXT_PUBLIC_APP_VERSION` 与构建时刻的 `NEXT_PUBLIC_BUILD_ID`（`yymmddhhmm`），`src/lib/version.ts` 统一暴露。页脚 `#site-footer` / `#footer-version` 与移动抽屉 `#drawer-version` 展示 `vX.Y.Z · build yymmddhhmm`；11 语言 `footer.copyright` 使用 `{{versionLabel}}` 插值，发版无需改动翻译文件。详见 [docs/03-development.md](docs/03-development.md) §4。

## 页面介绍

| 页面 | 地址 | 说明 |
|------|------|------|
| 首页 | `/` | 功能介绍、永字八法演示 |
| 学习 | `/learn` | 12 个基础汉字、发音、笔顺、测验、键盘切换 |
| 练习 | `/practice` | 书写练习、拼音测验、真实进度统计 |
| 隐私政策 | `/privacy` | 数据收集与处理说明 |
| 服务条款 | `/terms` | 使用条款与免责声明 |
| 健康检查 | `/api/health` | 返回应用状态、版本与 build 编号 |
| 云端进度 | `/api/progress` | 可选：`POST { code, backup? }` 用同步码在 Vercel Blob 私有 store 读写进度备份（省略 `backup` 为读取，携带为写入）；`GET` 返回 405，未配置 Blob 凭证返回 503 并降级为纯本地 |

## 技术栈

| 分类 | 技术 |
|------|------|
| 框架 | Next.js `16.4.6`（App Router）+ React / React DOM `19.3.1` |
| 语言 | TypeScript `6.0.3`（strict） |
| 样式 | Tailwind CSS `4.3.4` + `@tailwindcss/postcss 4.3.4` |
| 组件 | shadcn `4.23.0` + `@radix-ui` 按需子包（dialog / slot / tooltip）、lucide-react `1.76.0` 图标 |
| 错误监控 | `@sentry/nextjs 11.11.0`（未配置 DSN 时零开销） |
| 字体 | `next/font/google` 仅加载 Space Grotesk / Playfair Display / JetBrains Mono；`--font-serif` 是 `src/app/globals.css` 的系统中文衬线栈，不由 next/font 加载 |
| 国际化 | 自定义 i18n Context，11 语言，`TranslationKey` 类型约束 |
| 测试 | Vitest + `@vitest/coverage-v8` `5.1.1` + jsdom + Testing Library（62 个单测文件，用例数以 `pnpm test` 实测为准）+ Playwright `1.65.1`（E2E 仅 `e2e/a11y.spec.ts`） |
| Lint / 格式 | ESLint `10.15.0`（flat config）+ Prettier `3.10.1` |
| API 规范 | `@redocly/cli 2.84.0` 校验 `docs/openapi.yaml`（CI 内置） |
| 部署 | Vercel / 腾讯云 EdgeOne Pages |

## 开发规范

以下文档是规则的唯一权威，本文不重复定义：

| 主题 | 文档 |
|------|------|
| 文档中心、术语与格式约定 | [docs/index.md](docs/index.md) |
| 编码风格、命名、目录组织、i18n、设计 token、版本同步、质量门禁 | [docs/coding-standards.md](docs/coding-standards.md) |
| 提交信息格式与类型 | [docs/commit-template.md](docs/commit-template.md) |
| 分支管理、PR、代码审查、发版 | [docs/git-workflow.md](docs/git-workflow.md) |
| 开发环境与命令 | [docs/03-development.md](docs/03-development.md) |
| 测试规范 | [docs/06-testing.md](docs/06-testing.md) |
| 贡献入口 | [CONTRIBUTING.md](CONTRIBUTING.md) |
| 任务清单（唯一来源） | [docs/tasks.md](docs/tasks.md) |

提交信息采用 Conventional Commits：`<type>: <description>`，type ∈ `feat` / `fix` / `docs` / `style` / `refactor` / `perf` / `test` / `build` / `ci` / `chore`；每次改动至少 bump 一次 patch 版本。

## 支持的语言

简体中文 · 繁體中文 · English · 日本語 · 한국어 · Español · Français · Deutsch · Português · العربية · Русский

## 部署

核心页面运行**无需环境变量**，但**生产构建必须显式配置 `NEXT_PUBLIC_SITE_URL`**（非法值 fail-closed 阻断构建）；其余可选变量（GA 统计 / Sentry / Vercel Blob / 体积分析）见 [.env.example](.env.example)。`vercel.json` / `edgeone.json` 配置静态资源缓存、安全响应头与 EdgeOne 构建命令：EdgeOne `installCommand` 为 `npm install -g pnpm@11.24.0 && pnpm install`、`buildCommand` 为 `npm run build`（两处 `npm` 均为平台内部命令，开发者侧一律用 `pnpm`），输出目录 `.next`。Vercel 使用默认 Next.js 流程。部署前检查清单见 [docs/05-deployment.md](docs/05-deployment.md) §7。Blob 凭证未配置时云同步端点返回 503，核心页面仍可正常使用。

> `next/font/google` 是唯一联网构建依赖（仅 3 款拉丁字体）；中文衬线使用系统字体栈，离线环境构建可能因字体下载失败，属环境限制。

## 数据准确性与免责声明

汉字数据、拼音、例句、笔顺演示与结构提示为项目自行整理的教学示例，仅供学习参考，可能存在版本差异或表述简化；用于教学、出版或考试准备时，请以权威字典、教材与规范字形为准自行核对。发音依赖浏览器内置语音合成，效果随设备与语言而异。应用按「现状」提供，在法律允许范围内不提供任何明示或默示保证。详见 [服务条款](src/app/terms/page.tsx) 与 [隐私政策](src/app/privacy/page.tsx) 页面（部署后为 `/terms`、`/privacy`）。

## 许可证与第三方声明

本项目按 [MIT 许可证](LICENSE) 发布；第三方依赖许可见 [NOTICE](NOTICE)。贡献与安全报告流程见 [CONTRIBUTING.md](CONTRIBUTING.md)、[CODE_OF_CONDUCT.md](.github/CODE_OF_CONDUCT.md)、[SECURITY.md](.github/SECURITY.md)、[SUPPORT.md](.github/SUPPORT.md) 与 [PR 模板](.github/PULL_REQUEST_TEMPLATE.md)。

© 2026 HanziMaster 汉字大师 v5.3.8
