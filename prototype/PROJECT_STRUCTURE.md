# 项目结构说明（归档）

> 文档版本：v5.3.4（本轮文档基准；权威版本见 `package.json`）
>
> **归档说明**：本文保留原型目录的结构说明与历史导航，属于归档层文档。**当前权威**是 [docs/index.md](../docs/index.md)（文档分层与单一职责矩阵）、[docs/01-overview.md](../docs/01-overview.md) §6（完整目录树）与 [docs/coding-standards.md](../docs/coding-standards.md) §4（目录组织规则）。三者与本文冲突时以权威文档为准。v3.0 Apple 风格原型与 v4.0 设计文档仅作历史归档，不代表当前原型或设计权威。

## 当前目录结构

```
HanziMaster/
├── src/                          # 应用源码（228 个 TS/TSX + 6 个 CSS，含 62 个测试文件）
│   ├── app/                      # App Router：page / learn / practice / privacy / terms / api/health / api/progress
│   │   ├── layout.tsx            # 根布局（metadata / hreflang / SSR lang+dir / next/font 三字体）
│   │   ├── error.tsx / loading.tsx / not-found.tsx / global-error.tsx
│   │   ├── sitemap.ts / robots.ts / manifest.ts / twitter-image.tsx / opengraph-image.tsx
│   │   ├── learn/ · practice/    # 路由级 layout.tsx / error.tsx / loading.tsx
│   │   ├── api/health/ · api/progress/ · llms.txt/
│   │   ├── globals.css           # 语义 design token 单一来源（@theme）
│   │   └── styles/               # theme-colors.css / utilities.css / keyframes.css / rtl.css / reduced-motion.css
│   ├── components/               # ui/ learn/ practice/ state/ pages/ + 跨页面组件
│   │   ├── ui/                   # button / badge / dialog / tooltip（4 个原语）+ __tests__/
│   │   ├── state/                # state-views.tsx（EmptyState / ErrorState / LoadingSpinner）
│   │   ├── consent-banner.tsx / google-analytics.tsx / structured-data.tsx
│   │   └── __tests__/            # providers / toast / settings-dialog 等
│   ├── content/                  # privacy.ts / terms.ts（中英双语分段）
│   ├── hooks/                    # use-progress / use-pronunciation / use-haptic /
│   │                             # use-scroll-reveal / use-swipe-close + __tests__/
│   ├── lib/                      # characters* / stroke-order-data / progress-utils /
│   │                             # storage / utils / version / consent / site /
│   │                             # error-reporting + __tests__/
│   │   └── i18n/                 # index.ts / translate.ts / translations/
│   │                             # （11 语言 + extensions/ 11 组文案（含 quiz）+ index 合并入口）
│   └── instrumentation.ts / instrumentation-client.ts / proxy.ts
├── docs/                         # 根目录 23 篇 md + openapi.yaml（见 docs/index.md）
│   ├── 01 ~ 10                   # 概述 / 架构 / 开发 / API / 部署 / 测试 / 设计系统 / 用户指南 / FAQ / 优化路线
│   ├── coding-standards.md       # 编码规范（权威）
│   ├── commit-template.md        # 提交规范（权威）
│   ├── git-workflow.md           # 分支 / PR / 审查 / 发版（权威）
│   ├── index.md · AGENTS.md · project.md
│   ├── alignment-checklist.md · code-review-2026-11-20.md · i18n-review.md
│   ├── seo-geo.md · vercel-deployment-audit.md
│   ├── openapi.yaml · redocly.yaml
│   └── tasks.md · tasks-done.md  # 任务清单与归档
├── prototype/                    # 11 个 HTML + styles/（12 CSS）+ scripts/（13 JS）+ 5 篇文档
│   ├── prototype.html            # 当前高保真交互原型（含设置面板 / 云同步演示）
│   ├── wireframes.html           # 当前组件库规范（含状态可视化与断点指示器）
│   ├── learn.html / practice.html / progress.html / character-detail.html
│   ├── privacy.html / terms.html # 当前法律页原型示意（对应生产 /privacy、/terms）
│   ├── index.html / components.html / design-system.html
│   │                             # 历史归档：v3.0 Apple 风格，仅供参考
│   ├── styles/prototype-settings.css · scripts/prototype-settings{,-ui}.js
│   ├── DESIGN_SPEC.md            # 当前原型交付侧细化规范（§4.1 设置面板交互契约）
│   └── design-spec.md            # 历史归档：v4.0 / Apple HIG / OKLCH，仅供参考
├── scripts/                      # 18 个 .mjs：run-tests / check-line-count / sync-version /
│                                 # i18n-lint / prototype-parity / analyze / check-bundle-size /
│                                 # check-csp-consistency / check-root-clean / clean-temp /
│                                 # extract-changelog / temp-paths / check-runtime / seo-audit /
│                                 # check-deploy-env / prepare-site-url / check-doc-links /
│                                 # measure-web-vitals
├── e2e/                          # a11y.spec.ts（1 个端到端测试，不计入 src/ 单测统计）
├── public/                       # icon.svg（PWA 图标）
├── reports/ · coverage/          # 脚本与覆盖率产物（gitignore，不提交）
├── .github/                      # PR / Issue 模板、SECURITY、SUPPORT、CODE_OF_CONDUCT、
│                                 # dependabot.yml、workflows/（ci / deploy / release）
├── .codebuddy/ · .workbuddy/     # 编辑器协作记忆目录（非原型规范来源）
├── LICENSE / NOTICE              # MIT 许可证与第三方声明
├── package.json                  # 依赖、脚本、版本唯一权威源（engines.node 为精确 24.11.0）
├── pnpm-lock.yaml / pnpm-workspace.yaml / .npmrc / .nvmrc
├── next.config.mjs               # CSP 与安全响应头、版本 / build / Sentry 注入
├── sentry.server.config.ts / sentry.edge.config.ts
├── playwright.config.ts / vitest.config.ts / vitest.setup.ts
├── tsconfig.json / eslint.config.js
├── postcss.config.js / components.json
├── vercel.json / edgeone.json
├── .prettierrc.json / .prettierignore / .env.example / .gitignore
├── README.md / README_EN.md / CONTRIBUTING.md / CONTRIBUTING_EN.md
├── CHANGELOG.md / metadata.json / HanziMaster.code-workspace
└── (无 VERSION、无 .gitmessage)
```

## 目录整理原则

1. 按职责分层：`src/` 源码、`docs/` 规范、`prototype/` 原型、`scripts/` 工具、`e2e/` 端到端测试、`reports/` 与 `coverage/` 产物、根目录配置与入口文档。
2. 避免冗余：一类规则只在一个权威文档定义；任务只在 `docs/tasks.md` 维护、完成记录只在 `docs/tasks-done.md` 维护；不在仓库根放一次性脚本或产物。
3. 源码单文件 ≤ 200 行，超限按职责拆分；**文档不拆分**。
4. 命名约定以 [docs/coding-standards.md](../docs/coding-standards.md) §5 为准。

## 核心文档导航

| 目的 | 文档 |
|------|------|
| 文档分层与术语约定 | [docs/index.md](../docs/index.md) |
| 项目概述与完整目录树 | [docs/01-overview.md](../docs/01-overview.md) |
| 开发环境与命令 | [docs/03-development.md](../docs/03-development.md) |
| 编码规范 / 提交规范 / Git 流程 | [coding-standards.md](../docs/coding-standards.md) · [commit-template.md](../docs/commit-template.md) · [git-workflow.md](../docs/git-workflow.md) |
| 组件 API | [docs/04-api-reference.md](../docs/04-api-reference.md) |
| 测试与覆盖率 | [docs/06-testing.md](../docs/06-testing.md) |
| 部署与 CI 门禁 | [docs/05-deployment.md](../docs/05-deployment.md) |
| 设计系统与原型 | [docs/07-design-prototype.md](../docs/07-design-prototype.md) · [DESIGN_SPEC.md](DESIGN_SPEC.md) · [prototype.html](prototype.html) |
| 对齐现状 | [docs/alignment-checklist.md](../docs/alignment-checklist.md) |
| 任务清单与归档 | [docs/tasks.md](../docs/tasks.md) · [docs/tasks-done.md](../docs/tasks-done.md) |
| 法律与社区 | [LICENSE](../LICENSE) · [NOTICE](../NOTICE) · [.github/SUPPORT.md](../.github/SUPPORT.md) |
| 历史归档 | [UI_UX_REVIEW.md](UI_UX_REVIEW.md) · [OPTIMIZATION_SUMMARY.md](OPTIMIZATION_SUMMARY.md) · [design-spec.md](design-spec.md) · [index.html](index.html) · [components.html](components.html) · [design-system.html](design-system.html) · [CHANGELOG.md](../CHANGELOG.md) |

## 文档统计（v5.3.4 实算）

| 类别 | 数量 |
|------|------|
| `docs/` 根目录 md 文档 | 23 篇（另含 `openapi.yaml` / `redocly.yaml`） |
| `prototype/` 说明文档 | 5 篇（其中 `design-spec.md` 为历史归档） |
| `src/` TS / TSX / CSS 文件 | 228 + 6 个 |
| `src/` 测试文件 | 62 个（用例数以 `pnpm test` 输出为准） |
| `e2e/` 端到端测试文件 | 1 个 |
| 原型 HTML / CSS / JS | 11 / 12 / 13 个（其中 3 个 HTML 为历史归档） |
| 翻译语言 / 扩展文案模块 | 11 种语言 / 11 组（含 quiz；另有 index 合并入口） |
| `scripts/` 工具脚本 | 18 个 `.mjs` |
| `.github/workflows/` | 3 个（ci / deploy / release） |

> 数字型统计随开发变化，引用前请实算；不要凭历史快照填写。

## 维护指南

- 结构或规范变更时先改 `docs/` 权威文档，再同步本文；本文只保留结构说明与导航。
- 版本戳、术语与格式约定见 [docs/index.md](../docs/index.md) §4 / §5；版本同步清单见 [docs/coding-standards.md](../docs/coding-standards.md) §3。
- 历史记录（`CHANGELOG.md` 旧条目、`openspec/` 路径、旧版本号）按「历史记录不篡改」保留，不批量替换；历史归档不得升格为当前规范。

---

**最后更新：** 2026-11-29（v5.3.4）
**维护者：** HanziMaster 开发团队
