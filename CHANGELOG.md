# Changelog

## [5.3.9] - CI 全绿并归档 OPT-09

### Changed

- 推送 `f4f0a4a` 后的 GitHub Actions CI run `50461904098` 三个 job 全部成功；e2e job 日志 `10 passed (8.2s)`，`playwright-report` artifact 从 `cache/playwright/report/` 上传；E2E / a11y 门禁 CI 实跑任务 `OPT-09` 验收通过并归档到 `docs/tasks-done.md`。

### Docs

- `docs/tasks.md` 移除已完成的 `OPT-09`（剩余未完成 3 项）；`docs/STATE.md`、`docs/tasks-done.md` 回填 CI run 证据；`CHANGELOG.md [5.3.8]` 验证段更新为新 CI run 全绿。

## [5.3.8] - 修复 CI 基线三项失败

### Fixed

- **生产依赖安全审计**：CI run `50454947576` 的 `pnpm security:audit` 报 `cross-spawn@7.0.6`、`vite@7.3.7`、`minimatch@11.0.5` 高危/严重漏洞；`pnpm-workspace.yaml` overrides 升级 `vite` 至 `^7.3.8`，新增 `cross-spawn: ^7.1.1` 与 `'minimatch@11': ^11.0.7`，`pnpm-lock.yaml` 解析为 cross-spawn 7.1.2 / minimatch 11.0.18 / vite 7.3.8。
- **coverage job 阈值失败**：函数覆盖率 79.7%（216/271）低于 80% 阈值；新增 `src/lib/__tests__/error-reporting.test.ts` 与 `src/lib/__tests__/stroke-order-loader.test.ts`，覆盖错误上报与笔顺懒加载模块的函数。
- **e2e job 无法启动**：`pnpm start` 以生产模式启动时缺少 `NEXT_PUBLIC_SITE_URL`，被 `next.config.mjs` 拒绝；`.github/workflows/ci.yml` 的 Run accessibility E2E 步骤补入与构建步骤一致的 `NEXT_PUBLIC_SITE_URL` 环境变量。

### Docs

- 新增 `docs/STATE.md` 轮次交接状态文件并同步 `PROMPT.md` 约定；`docs/tasks.md` 更新当前状态，`docs/tasks-done.md` 归档 INFRA-CI-01。

### Verification

- 本地实跑：`node scripts/check-root-clean.mjs`（`root clean`）、`check-line-count`（`all <= 200`）、`sync-version --check`（`v5.3.8 in sync`）、`check-doc-links`（27 文件 / 322 链接 / 0 断链）、`check-csp-consistency`、`i18n-lint`、OpenAPI lint 通过。
- 本地实跑：`eslint .` 退出码 0、`tsc --noEmit` 退出码 0；`pnpm audit --prod --audit-level=high` 退出码 0（仅余 2 moderate）；新增 2 个测试文件 5/5 通过，完整覆盖率 64 文件 / 303 用例通过（lines 88.7% / statements 84.61% / functions 81.18% / branches 75.93%）。
- 推送后的 GitHub Actions CI run `50461904098`（`f4f0a4a`）三个 job 全部成功；e2e `10 passed (8.2s)`、coverage 阈值通过、quality 全流程通过。

## [5.3.7] - 新增项目接力执行指令 PROMPT.md

### Added

- 根目录新增 `PROMPT.md`：以通用接力执行指令为底稿，适配本项目规则——`docs/tasks.md` 单一任务源 + 完成后移入 `docs/tasks-done.md`（不保留已完成项/进度日志，不新建 `docs/STATE.md`）、版本全链路同步、四类受管临时目录与根目录清洁度门禁、源码 ≤200 行、i18n 11 语言、决策弹窗等待与写操作确认、本机 Vitest/Next 代理注意事项，以及分级验收命令。

### Changed

- `scripts/check-root-clean.mjs` 白名单纳入 `PROMPT.md`；`package.json` / `metadata.json` / `README*` 版本同步至 v5.3.7。

### Verification

- `node scripts/check-root-clean.mjs`、`node scripts/check-line-count.mjs`、`node scripts/sync-version.mjs --check`、`node scripts/check-doc-links.mjs` 实跑通过（详见本轮输出）。

## [5.3.6] - 临时文件管理规范收口

### Changed

- **临时文件路径单一来源**：`scripts/temp-paths.mjs` 新增 `PLAYWRIGHT_RESULTS_DIR`（`cache/playwright/results/`）、`PLAYWRIGHT_REPORT_DIR`（`cache/playwright/report/`）与 `MANAGED_DIR_NAMES` / `MANAGED_DIR_GLOBS` / `toRootRelative`，`ensureManagedDirs()` 自动创建受管目录及其 Playwright 子目录；ESLint、Vitest、Playwright 配置统一从该模块导入目录路径，不再各自硬编码。
- **Playwright 产物迁入受管目录**：`playwright.config.ts` 的 `outputDir` 改为 `cache/playwright/results/`、CI HTML 报告输出改为 `cache/playwright/report/`；`.github/workflows/ci.yml` 上传路径同步；`pnpm dev` / `build` / `test` / `typecheck` / `test:e2e` / `e2e` 启动前自动创建受管目录。
- **根目录门禁收紧**：`scripts/check-root-clean.mjs` 白名单不再放行 `test-results/`、`playwright-report/`、`.playwright-cli/`，目录名改为引用 `temp-paths.mjs`。
- **旧产物迁移**：根目录 `.playwright-cli/` 与 `test-results/` 的遗留临时文件迁至 `tmp/playwright-cli/`、`tmp/playwright-test-results/`，仓库根保持仅含白名单条目。

### Docs

- `docs/coding-standards.md`、`docs/03-development.md`、`docs/06-testing.md`、`docs/AGENTS.md`、README / README_EN 同步临时目录规范与 Playwright 产物位置说明；`docs/tasks-done.md` 归档本批次（INFRA-TMP-01）。

### Verification

- 实跑通过：`node scripts/temp-paths.mjs`（自动创建受管目录及 Playwright 子目录）、`node scripts/check-root-clean.mjs`（`root clean`）、`node scripts/check-line-count.mjs`（`all <= 200`）、`node scripts/check-doc-links.mjs`（26 文件 / 319 链接 / 0 断链）、`node scripts/sync-version.mjs --check`（`v5.3.6 in sync`）、`node scripts/clean-temp.mjs --dry-run`。
- 本机 `node_modules` 未安装，TypeScript（`pnpm typecheck`）与 ESLint（`pnpm lint`）待在安装依赖环境或 CI 复核。

## [5.3.5] - 修正本机 Vitest 验证口径

### Fixed

- 定位本机 Vitest 5.1.1 收集阶段 `TypeError: Cannot read properties of undefined (reading 'config')` 的根因：Git Bash 工作目录盘符为小写 `e:`，Vite/Vitest 规范化为大写 `E:`，造成 Vitest 模块重复加载、runner 状态丢失。改用 PowerShell 直跑后，项目锁定版本实跑 62 文件 / 298 用例全绿；未修改测试断言或测试配置。

### Docs

- `docs/tasks.md` 更新质量基线与本机工具链说明；CI coverage job 仍以新 run 为最终依据。

## [5.3.4] - 全面同步文档与发布层版本

### Changed

- 项目版本由 `5.3.3` 升级至 `5.3.4`；`metadata.json`、README 标题/页脚、OpenAPI 示例与任务台账同步到新版本。

### Docs

- 核对并修订入口、架构、开发、测试、部署、API、用户指南、FAQ、SEO/GEO、设计原型与协作文档：修正技术栈版本、目录/测试文件数量、页面 Server 外壳 + Client 内核、设计 token 单一来源、字体栈、API 状态码与缓存口径、CI 门禁与命令表。
- 补齐安装/配置/使用与接口说明，统一术语、链接、版本戳和任务状态口径；`docs/alignment-checklist.md` 只记录当前差异，待办仍集中在 `docs/tasks.md`。

### Verification

- 文档链接 26 文件 / 319 条 / 0 断链；版本展示 `v5.3.4 in sync`；Redocly `0 error / 0 warning`；`check-root-clean`、`check-line-count`、`i18n-lint` 与 `git diff --check` 全部通过。

## [5.3.3] - 清理构建自动写入的临时 tsconfig 路径

### Fixed

- 隔离生产构建时 Next.js 自动把 `tmp/next-ci-check5/types/**/*.ts` 与 `tmp/next-ci-check5/dev/types/**/*.ts` 写入 `tsconfig.json`；该临时产物目录已删除，现移除两条失效 include，避免后续类型检查引用不存在的临时路径。

## [5.3.2] - 修正体积门禁口径并复核任务台账

### Fixed

- **CI 体积门禁误报**：`scripts/check-bundle-size.mjs` 原先用未压缩 JS 字节数对照按 gzip 设计的预算，导致 GitHub run `46224764092` 的 quality 与 E2E production build 连锁失败；JS 改为 gzip 传输体积、字体维持 woff2 原始体积，字体预算调整为 250 KB（CI-02）。
- **E2E 脚本文档偏差**：补 `pnpm e2e` / `pnpm e2e:ui` 别名，修正测试文档中的测试文件、baseURL 与 webServer 描述。

### Docs

- `docs/tasks.md` / `docs/tasks-done.md` 按 2026-11-29 20:16（UTC+8）复核并归档 CI-02；未完成任务仍为 4 项，CI 重跑需外部确认。

## [5.3.1] - 修复 CI 阻断与无障碍缺陷并补齐性能基线

### Fixed

- **CI 构建阻断**：`.gitignore` 的 `*.txt` 通配规则误吞 `src/app/llms.txt/route.ts`，导致 CI 的 TypeScript、coverage 与 E2E 构建连锁失败；新增精确白名单并把路由文件纳入仓库（CI-01）。
- **浅色模式对比度**：`ink-300/400/500/600` 在浅色背景下低于 WCAG AA；通过 `:root:not(.dark)` 覆盖仅调整浅色模式，深色模式色阶不变；选中导航改用 `vermilion-600`（A11Y-01）。
- **设置弹窗焦点归还**：受控 `Dialog` 没有 `DialogTrigger`，Esc 关闭后焦点不回到触发按钮；`DialogContent.onCloseAutoFocus` 显式聚焦对应触发按钮（A11Y-01）。

### Added

- **性能基线工具**：新增 `scripts/measure-web-vitals.mjs` 与 `perf:vitals` 脚本，采集桌面/移动端首页 LCP / CLS / LCP 元素各两次（OPT-15）。

### Docs

- `docs/tasks.md` / `docs/tasks-done.md` 复核并迁移已完成项；`docs/seo-geo.md` 写入实测基线与未达标口径。

## [5.3.0] - 完成可本地闭环的优化与文档任务并迁移任务台账

### Added

- **i18n 按需加载**：新增 `src/lib/i18n/translations/extensions/by-locale/` 11 个按语言入口，`loadTranslations()` 仅请求当前 locale 的扩展词典，类型来源不变（OPT-02）。
- **存储迁移与跨标签同步**：新增 `src/lib/migrations.ts`（`from/to/transform` 链、环检测、失败保留原值）与 `src/hooks/useSyncedStorage.ts`（设置/主题/语言/同步码统一订阅）；设置面板与数据分区已接入（OPT-07/08）。
- **书写性能缓存**：新增 `writing-canvas-animation-cache.ts`（Path2D/颜色/尺寸缓存与主题失效）与 `writing-canvas-projection.ts`（一次扫描同时得到距离与弧长）；评分复用单例离屏 canvas，指针输入加最小间距抽稀（OPT-04/05）。
- **异步资源与重试**：新增 `useAsyncResource()` 统一 `{data, loading, error, retry}`；书写弹窗加载中显示骨架、失败复用 `ErrorState` 并可重试（OPT-14）。
- **云同步健壮性**：新增 `RateLimiter` 接口与 `InMemoryRateLimiter`（TTL sweep / 上限淘汰 / 并发语义）及 `setRateLimiter()` 注入点；新增 `api-errors.ts` 单一错误码源；`copyWithFallback()` 在剪贴板失败时选中文本并提示，确认弹窗由 Radix Dialog 受控实现（OPT-03/10/12）。
- **质量门禁**：新增 `playwright.config.ts`、`e2e/a11y.spec.ts`、`test:e2e`、CI e2e job；新增 `docs:links` 与 `openapi:lint` 脚本及 CI 步骤；体积门禁新增 `MAX_FIRST_LOAD_KB` / `MAX_FONT_KB` 与无产物 SKIP 分支（OPT-09/11、DOC-01/03）。
- **文档**：新增 `docs/redocly.yaml`；刷新 `docs/assets/screenshots/` 4 张 1280×720 截图（DOC-02）。

### Changed

- **Provider 拆分**：`locale-provider.tsx` 拆为 `LocaleStateContext` + `TranslationContext`，`t` 经 `useStableEvent` 保持引用恒定；公开 API 不变（OPT-06）。
- **RTL 一致性**：Toast 退场动画按元素 `direction` 切方向；设置面板与学习页方向键按 `getComputedStyle(el).direction` 换算步进（OPT-13）。
- **首页首帧**：`home-page.tsx` 改为内联笔顺数据的静态首帧 SVG，动画组件仅在点击播放后动态加载（OPT-15）。
- **字体策略**：移除 `Noto_Serif_SC` 的 latin 四字重预载，中文衬线改用系统栈，消除汉字回退与首屏无效字体下载（OPT-01）。
- **文档台账**：`docs/tasks.md` 只保留 5 项未完成任务；18 项完成项与旧历史快照完整迁移至 `docs/tasks-done.md`，两文档格式与计数统一。

### Fixed

- `/zh-CN` 等语言前缀 rewrite 再次命中 proxy 时 302 自环：已注入请求头时直接放行。
- 合法空字符串译文被 `|| key` 误判为缺键，页面渲染 `home.heroSuffix`：改为直接使用 `getNestedValue()` 的返回值。
- GA4 同意撤回新增单测断言撤回后无新增 `dataLayer` event；测验重进改为显式 reducer 并清理定时器（OPT-16/17/18 重复登记补齐）。

### Docs

- `docs/tasks.md` / `docs/tasks-done.md` 同步至 v5.3.0，新增 2026-11-27 复核记录与历史迁移附录。
- `docs/10-optimization-roadmap.md`、`docs/01-overview.md`、`docs/04-api-reference.md`、`docs/09-faq-troubleshooting.md`、`docs/openapi.yaml` 中已完成项的状态与指向同步更新。

## [5.2.61] - 修复 Vercel Node 版本自动升级警告
### Fix
- `package.json` `engines.node` 由 `>=24.11.0` 改为精确 `24.11.0`，消除 Vercel 构建警告「will automatically upgrade when a new major Node.js Version is released」；与 `.nvmrc`、`ci.yml` / `deploy.yml` 的 `node-version: 24.11.0`、`edgeone.json` 的 `nodeVersion: 24.11.0` 全链路一致。
- README / README_EN 的 Node 版本徽章由 `node-≥24.11.0` 改为 `node-24.11.0`；CONTRIBUTING / CONTRIBUTING_EN、`01-overview.md`、`03-development.md`、`05-deployment.md`、`project.md` 中的 Node 要求同步为精确 `24.11.0`。
- 带审计基线的历史文档（`docs/vercel-deployment-audit.md` §6、`prototype/OPTIMIZATION_SUMMARY.md`）保留审计当时的记录，不改写历史快照。
### Chore
- 同步全局展示位至 v5.2.61（`package.json` / `metadata.json` / 双 README）。
### Fix（文档体系批次）
- **部署构建兜底**：新增 `scripts/prepare-site-url.mjs`，在 `pnpm build` 前置步骤中为未注入 `NEXT_PUBLIC_SITE_URL` 的构建环境写入 `.env.production.local` 兜底（`https://hanzi.ewuse.com`，显式环境变量与已有配置均优先，文件被 `.gitignore` 忽略）。解决平台构建链路漏配变量即 fail-closed 中断的问题；`docs/05-deployment.md` §3 已同步。
- **API 文档矛盾**：`04-api-reference.md` §10 原示例同时出现 `GET ?code=`、`PUT`、`POST` 三种写法，与 `src/app/api/progress/route.ts` 仅支持 POST 的实现冲突；现统一为 POST，并补错误码对照表与调用示例。
### Docs（文档体系批次）
- 新增 `docs/openapi.yaml`（OpenAPI 3.1，3 端点全参数/响应/错误码/示例，作为 HTTP API 机器可读权威源）。
- 新增 `docs/08-user-guide.md`（事实角色权限、mermaid 使用流程图、学习/书写/同步分步骤）。
- 新增 `docs/09-faq-troubleshooting.md`（症状速查表 + 用户/开发/部署分栏 FAQ）。
- 新增 `docs/10-optimization-roadmap.md`（代码实现/架构/性能/UX 四维评估，每条含背景、实施方案、量化指标与优先级）。

## [5.2.60] - 产品定位对齐「练习写汉字」
### Changed
- **首页文案（11 语言）**：`home.heroTitle` 从「精通中文 / Master Chinese」改为「练习写汉字 / Practice Writing Chinese」；`home.aiBadge` 改为「田字格书写练习」；`home.heroDescription` 改为笔顺演示 → 田字格手写 → 拼音测验的练字主线；`home.aiInsightsTitle/Desc` 改为「笔顺演示」，`home.featuresTitle/Subtitle` 改为练字功能描述；`common.startLearning` 改为「开始练字 / Start Writing Practice」。文案长度均受 160 字符门禁约束。
- **首页 CTA**：主按钮跳转从 `/learn` 改为 `/practice`（直达书写练习），文案沿用 `common.startLearning`；次按钮从通用 `common.practice` 改为 `common.exploreLibrary`（浏览字库）并指向 `/learn`。
- **文档定位**：`README.md` / `README_EN.md` / `docs/01-overview.md` / `docs/project.md` 的产品描述统一为以「练习写汉字」为核心、笔顺演示 → 田字格手写 → 拼音测验的本地优先应用。

### Test
- `translate.test.ts` 的 `home.heroTitle` 断言更新为 `Practice Writing Chinese`；11 语言键完整性与 i18n 门禁保持通过。

## [5.2.59] - 云同步 Blob 凭证改用应用自有环境变量名
### Changed
- **Blob 凭证映射**：新增 `src/lib/blob-credentials.ts`，把应用自有变量名 `BLOB_HANZI_STORE_ID` / `BLOB_HANZI_READ_WRITE_TOKEN` 显式传给 `@vercel/blob`（`token` / `storeId` 选项）。SDK 默认只读 `BLOB_READ_WRITE_TOKEN` / `BLOB_STORE_ID`，不显式传入时自定义变量名不会生效；空值一律不传，避免被静默回退。SDK 默认名保留为回退，旧部署不受影响。
- **可用性判定**：`syncConfigured()` 改为基于上述映射——有读写令牌直接可用；仅配置 Store ID 时依赖 Vercel OIDC（平台运行时自动注入 OIDC token，本地 / CI 需显式 `VERCEL_OIDC_TOKEN`），否则 `/api/progress` 保持 503 降级。
- `scripts/check-deploy-env.mjs`：Blob 预检改查新变量名（兼容旧名），缺失提示文案同步。
- `.env.example` 与 `docs/01-overview.md` §7、`docs/04-api-reference.md`、`docs/project.md`、`docs/02-architecture.md`、`docs/05-deployment.md`、`docs/vercel-deployment-audit.md` 同步新变量名；`/api/progress` 文档一并纠正为 `POST { code, backup? }`（此前仍写已下线的 `GET ?code=` / `PUT`）。
### Added
- `src/lib/__tests__/blob-credentials.test.ts`：变量优先级、空值剔除与配置判定单测；`cloud-sync-server` 用例补凭证传递断言（read-write token 优先、OIDC 模式只传 storeId）。

## [5.2.58] - 临时文件规范收口：移除历史 .tmp 与最后一处脚本硬编码
### Fixed（全量代码审查批次）
- **服务端 / SEO**：根 `error.tsx` 补齐 Sentry 上报（与其余三个错误边界一致）；`global-error.tsx` 初始语言由写死 `zh-CN` 改为 `DEFAULT_LOCALE=en` 并优先读取 `html lang`；`getPageSeo` 与根布局同构读取 locale cookie，避免标题语言与 `html lang` 分叉；`syncMetadataLocale` 客户端切语言同步 `og:url`；进度 API GET 在读取 blob 前按 `content-length` 拒绝超大对象、PUT 写入前校验最终序列化体积；`createProgressBackup` 改紧凑 JSON、解析端 O(1) 快速拒绝，三处共用 `MAX_BACKUP_BYTES`。
- **组件 / hooks**：修复发音回调竞态（旧 utterance 回调失效、canceled 不算故障）；进度写入失败改 `trySetItem` + `persistError` 暴露并记日志；导出前校验备份体积、同步码写入失败提示；桌面/移动设置按钮使用唯一 id；learn 键盘监听补依赖数组；character-grid 弃用无键盘导航的 listbox 语义改 `aria-pressed`；writing-canvas 消除悬空 `aria-describedby`；practice-options 的 button 内容模型改为合法的短语内容并保留标题语义。
- **测试**：新增备份紧凑/超大输入、og:url 同步、发音竞态回归用例；settings-dialog 测试组超时放宽至 20s，消除全量并行运行时的 5s 假失败。

### Changed
- 根目录清洁度门禁 `scripts/check-root-clean.mjs` 白名单移除历史临时目录 `.tmp/`；四类受管目录 `tmp/`（会话临时）/ `cache/`（可再生缓存）/ `log/`（运行日志）/ `reports/`（正式产物）之外的临时目录不再被放行，规范由门禁强制。
- `scripts/seo-audit.mjs` 最后一处 `reports/` 路径硬编码改为从 `scripts/temp-paths.mjs` 导入 `REPORTS_DIR` + `ensureDir()`；全部脚本的产物路径现均来自单一来源，无散落硬编码。
- 修正 `docs/06-testing.md` / `docs/03-development.md` 中过时的 `reports/test-out.txt` 描述，统一为实际产物 `log/test-out.log`。
### Chore
- 删除历史残留 `.tmp/find-budget-msg.mjs` 及其目录；`reports/` 中 11 个运行日志按规范迁入 `log/`，`reports/` 仅保留正式核验产物。
- 同步版本展示位与本次改动文件头戳至 v5.2.58（`package.json` / `metadata.json` / `README.md` / `README_EN.md` / CHANGELOG）。

## [5.2.57] - SEO / GEO 代码层收口与量化验证（与部署审计批次同版本）
### Changed
- **规范文档对齐**：`coding-standards.md` 目录树补 `src/proxy.ts` / `theme-colors.css` / `settings.ts` / `extensions/` 与 `load-translations.ts`，§7 补设置读写约定，§9 补 URL 级 i18n（`/{locale}/` 前缀、语言来源优先级）、词典按需加载与扩展模块机制；`index.md` §2 矩阵补 `seo-geo.md` / `vercel-deployment-audit.md`；`alignment-checklist.md` 文档计数 18 → 20。
- **语义化层级**：`/learn`、`/practice` 补页面级 `h1`（原 h2），其下区块标题统一 `h2`（原 h3），消除「无 h1 + h2→h3 跳级」；`/privacy`、`/terms` 去掉重复的 `<main>`，保留全局唯一地标。
- **内链与面包屑**：新增 `Breadcrumbs` 组件（语义 `nav/ol` + `aria-current`），覆盖 learn / practice / privacy / terms，首页不渲染；文案与 JSON-LD 共用 `pageTitle` 映射。
- **结构化数据按路由生成**：`StructuredData` 接收 path，`WebPage` 的 `@id`/`url` 随语言与路由变化；FAQPage 只在首页（与可见正文一致），内页改用 BreadcrumbList；逻辑抽为 `buildStructuredDataGraph` 纯函数，服务端与客户端共用。
- **客户端切语言元数据同步**：原仅同步 canonical/hreflang/og:locale；现同时同步 title / description / OG / Twitter 文案与 JSON-LD，映射来自 `clientMetadataPatch` + `buildStructuredDataGraph`，避免第二套规则。
### Added
- `src/app/llms.txt/route.ts`：`llms.txt` 从静态 `public/` 文件改为 Route Handler，域名从 `SITE_URL` 派生，复用 geo 词条输出英中双语事实、FAQ 与 11 语言页面链接；实测 `/llms.txt` 返回 200 `text/plain` 且含双语内容。
- `scripts/seo-audit.mjs`：桌面 / 移动两种 UA 抓取 en + zh-CN × 5 页，检查单 h1、单一 main、标题层级、canonical、hreflang、og:image 与 JSON-LD 节点，报告写 `reports/seo-audit.txt`。
- `docs/seo-geo.md`：量化目标与验证方式单一来源（h1/层级/main、canonical/hreflang 覆盖、JSON-LD、llms.txt、LCP ≤2.5s / CLS ≤0.1 / INP ≤200ms、Lighthouse SEO ≥95，桌面 + 移动），不写入未实测分数。
- 新增 `llms.test.ts`、`seo-page.test.ts`、`semantic-structure.test.ts`，并扩展 `seo.test.tsx`：覆盖按路由 JSON-LD、FAQ 仅首页、llms 动态域名与双语、语义层级门禁。

## [5.2.57] - 修复 Vercel 部署审计发现的全部代码/配置问题
### Fixed
- **Sentry 构建路径实测失败**：`next.config.mjs` 从 `@sentry/nextjs` 根导入 `withSentryConfig`，但 v11 已将该导出移至 `@sentry/nextjs/config`；平台一旦设置 `SENTRY_DSN` 即报 `withSentryConfig is not a function`。已改为从 `/config` 具名导入（Node 直接导入验证函数可用），并加静态回归单测；完整带 DSN 构建仍需平台 Preview 验证。
- **proxy 拦截社交分享图**：`/opengraph-image` / `/twitter-image` / `icon` / `manifest` / `favicon` 被语言协商 302。新增 `src/lib/proxy-matcher.ts` 统一绕过规则（matcher 静态字面量 + 运行时守卫），并加单测锁定两处同步。
- **Next 16 matcher 静态约束**：`config.matcher` 不能引用导入常量，首次修复曾导致构建失败，已改为字面量并保留同步校验。
- **备份上限超平台限制**：`MAX_BACKUP_BYTES` 5 MB → 4 MB，避免 Vercel Serverless 4.5 MB 请求体上限提前返回 413。
- **根目录门禁**：`.playwright-cli/` 与历史 `.tmp/` 纳入 gitignore/白名单，恢复 `check:root` 全绿。
### Added
- `scripts/check-deploy-env.mjs`：部署环境变量预检（站点 URL 形状/正式域名、GA ID、Sentry DSN 与配套变量、Blob 形状），支持 `--strict --env-file` 读取 `vercel pull` 产物；不打印任何值，报告写 `reports/deploy-env.txt`。
- `scripts/check-runtime.mjs` + `prebuild`：构建最早期的 Node ≥24.11 门禁，报告写 `reports/runtime-check.txt`。
- `deploy.yml`：正式仓库缺三项 Vercel Secrets 直接失败（fork 才跳过）；`vercel pull` 后执行严格环境变量预检；Vercel CLI 钉版本 `66.5.0`；部署加 `--yes`。
- `release.yml`：Deploy 必须真正 `success`，`skipped` 不再视为可发布。
- `vercel.json`：显式 `installCommand` / `buildCommand`；immutable 缓存收窄至 `/_next/static/(.*)`；`/sw.js` 改 `must-revalidate`。
- `check:csp` 扩展校验 Vercel 配置不重复安全头、SW 缓存规则存在。
- `.npmrc` 补 `engine-strict` / `package-manager-strict`；`@vercel/blob` 钉为 `2.9.0`；`.env.example` 补 `BLOB_STORE_ID`。
### Docs
- `docs/vercel-deployment-audit.md` 增修复状态表与剩余平台动作清单；`docs/05-deployment.md` 同步 Vercel 配置、Node 项目设置、部署/发布门禁与缓存策略。

## [5.2.56] - 原型补齐设置面板、云同步与法律页
### Added
- `prototype.html` 新增设置面板（`#settings-dialog`）与头部/抽屉设置入口，语义化 id 与生产 `SettingsDialog` / `CloudSyncControls` 对齐：主题三态 radiogroup、语言选择（原型演示 4 语言）、触觉/减少动效开关、进度导出/导入与二次确认重置。
- `prototype/scripts/prototype-settings.js`（文案补丁，覆盖过时特性与测验提示为“选择汉字”）与 `prototype-settings-ui.js`（交互：面板开关、焦点管理、主题/语言同步、同步码生成与复制、重置确认）。
- `prototype/styles/prototype-settings.css`（面板、遮罩、开关、云同步样式，全部复用原型 token）。
- `prototype/privacy.html` / `prototype/terms.html`：法律页原型示意，对应生产 `/privacy`、`/terms`，基于真实文案要点，标注“完整正文以生产为准”。
### Changed
- 首页特性卡由过时的 “Etymology & Culture” / “Adaptive Learning” 改为生产的 “12 Essential Characters” / “Private by Default”；4 语言测验提示统一为“选择正确汉字”。
- 页脚新增 `/privacy` `/terms` 链接与 `v5.2.56 · build prototype` 版本标识。
- `prototype/DESIGN_SPEC.md` 术语统一为 token 双重来源，新增 §4.1 设置面板交互契约；`prototype/PROJECT_STRUCTURE.md` 统计按实算刷新（HTML 11 / CSS 12 / JS 13、src 164+6、测试 36、scripts 12、workflows 3，移除已删除的 e2e）。
### Chore
- 全局展示位同步至 v5.2.56；`prototype-parity`（138/98/20 shared）、行数门禁、i18n lint（11 语言 / 10 扩展模块 / 175 键）全部通过。

## [5.2.55] - 统一临时文件目录与清理策略
### Added
- `scripts/temp-paths.mjs`：临时文件目录单一来源，统一定义 `tmp/`（会话临时）、`cache/`（可再生缓存）、`log/`（运行日志）、`reports/`（正式产物）的绝对路径与目录创建逻辑；`.next/` 仅作为 Next/Vercel 框架自有构建目录例外。
- `scripts/clean-temp.mjs`：受管目录清理器，仅清理四类固定目录及其子路径，支持 `--dry-run` / `--cache` / `--log` / `--reports` / `--all`；新增 `pnpm clean:tmp` / `clean:cache` / `clean:log` / `clean:all`。
### Changed
- 脚本产物路径统一：`run-tests.mjs` 测试日志改投 `log/test-out.log`；`check-line-count` / `check-csp-consistency` / `check-bundle-size` / `prototype-parity` / `extract-changelog` / `check-root-clean` 统一引用 `REPORTS_DIR`；体积门禁沿 `NEXT_DIST_DIR` 常量读取构建产物。
- 构建配置：`tsconfig.json` 的 `tsBuildInfoFile` 改投 `cache/tsconfig.tsbuildinfo` 并排除四类目录；`vitest.config.ts` 设 `cacheDir: ./cache/vite`、覆盖率改投 `cache/coverage/`；CI `coverage` artifact 上传路径同步。
- 根目录门禁：仅放行四类受管子目录 + `.next/` 框架例外，移除根 `tsconfig.tsbuildinfo` 白名单；`check-root-clean.mjs` 改为基于 `ROOT` 绝对路径扫描，并自动创建受管目录。忽略规则（`.gitignore` / `.prettierignore`）与 README 中英版、开发指南、总览、测试规范、Git 工作流、任务清单同步新约定。
### Fixed
- 删除历史残留的根目录 `tsconfig.tsbuildinfo`，避免旧缓存绕开新门禁。
### Docs
- `docs/coding-standards.md` §4 增补四类目录的适用范围、创建与清理策略表，并明确 `.next/` 唯一例外与清理命令。

## [5.2.54] - 修复 Release 门禁的 job 名称匹配
### Fixed
- `.github/workflows/release.yml`「校验 CI / Deploy 门禁全绿」原先以 job id（`quality` / `coverage`）精确匹配 GitHub Jobs API 返回的 `name`，而该字段实际是显示名（`Lint / Types / Tests / Build` / `Coverage thresholds`），导致 v5.2.53 Tag 的真实 Release 校验恒失败。改为按显示名关键字匹配并重跑 Tag 验证（P1-40）。
### Docs
- P1-40 完成并归档至 `docs/tasks-done.md`；`docs/tasks.md` 最终仅剩 P0-32（生产部署复验）与 P2-21（母语者审校）2 项外部任务。
- P0-32 根因取证：Deploy run `44727890228` 注解明确为 `Vercel secrets 未配置，跳过部署`，故工作流 success 但线上仍为旧构建；需平台配置 `VERCEL_TOKEN` / `VERCEL_ORG_ID` / `VERCEL_PROJECT_ID` 与 `NEXT_PUBLIC_SITE_URL` 后重新部署。

## [5.2.53] - 修复 CI 跨 Node 版本 storage 测试假失败
### Fixed
- `vitest.setup.ts`：原先仅在 `globalThis.localStorage` 缺失时注入内存 Storage；Node 24+ 实验性 localStorage 存在时，`window.localStorage` 仍可能是 jsdom 的 getter，`storage.test.ts` 对实例 `setItem` 的 mock 命中不到真实调用对象，CI 上 `trySetItem` 返回 `true` 导致断言失败（本地 Node 26 不复现）。现始终用**同一份内存 Storage** 以 `Object.defineProperty` 覆盖 `globalThis` 与 `window`，跨 Node 版本稳定。
### Changed
- 生产推送后 CI 实测发现该失败（run 44721767667），修复后重跑全量门禁；任务清单版本戳同步 v5.2.53。

## [5.2.52] - 任务状态复核、首页重构、CSP 一致性门禁与同意撤回
### Docs
- 复核 `docs/tasks.md` 20 项未完成任务，归档 6 项至 `docs/tasks-done.md`（P1-39 线上安全头核验通过；P0-30/31、P1-38/43/44 代码侧完成、线上验收拆出 P0-32），新增 P0-32（生产部署后 SEO/i18n 全链路复验，P0 事故），并更新 P1-41/P2-24/P1-46/P2-26/P2-27 为「部分完成」；记录时间戳 **2026-11-20 18:18 UTC+8**。
- 线上实测：生产域六类安全头齐全；但仍是旧构建（canonical/hreflang/sitemap 指向 localhost、`lang="en"`、无 og:image、链接无前缀），证据见 `reports/online-audit.txt`，已回填 `docs/05-deployment.md` §3.1。
### Added
- `scripts/check-csp-consistency.mjs` + `pnpm check:csp`：断言 `edgeone.json` 与 `next.config.mjs` 生产 CSP 逐字一致，纳入 CI `quality` job。
- `src/components/data-controls.tsx`、`src/components/privacy-controls.tsx`：设置面板数据/隐私分区拆分，支持随时撤回或重新开启统计同意。
- `src/app/styles/reduced-motion.css`：减少动效规则独立成文件。
- `src/lib/i18n/translations/extensions/privacy.ts`：11 语言隐私文案独立模块；`i18n-lint` 扩展为 10 模块并支持同一行多个键的校验。
- 首页新增 11 语言 `home.featureLibrary*`、`home.featureLocal*`、`home.heroTrust` 文案。
### Changed
- 首页重构（P1-42/23/24/25）：删除模糊光球、玻璃卡、静态「永」字与虚构 72% 统计；首屏改为左文右田字格笔顺演示（可播放）两栏，`min-h-[90vh]` → `70vh`；标题改中文衬线字体、去掉 uppercase 大字距，层级修正为 H1→H2→H3；CTA 与落地页一致，补「无需注册 · 进度仅存本机」；复用 `useScrollReveal`。
- CSP 收紧（P2-20）：移除 `fonts.googleapis.com` / `fonts.gstatic.com` 冗余条目（字体已构建期自托管），两平台同步。
- 主题首屏预设脚本（P1-45）：`layout.tsx` head 注入静态脚本设置 `.dark`/`.js`，消除主题闪烁并为 `.reveal` 提供无 JS 兜底；`.reveal` 仅在 `html.js` 下隐藏。
- 减少动效（P2-22）：系统与设置面板两条路径均清零 `animation-delay`/`transition-delay` 并保证首屏可见。
- 学习页测验（P2-27）：每次打开/关闭重置答案与结果，作答后禁用输入与提交按钮，Enter 不再重复触发；补禁用态与焦点测试。
- 设置面板（P2-26）：二次确认取消/完成后焦点回到 `#settings-reset`，补测试。
- Cookie 同意（P1-41/P1-46）：横幅标题由 `h2` 降级为 `p`；新增 `updateAnalyticsConsent` 与 GA4 `consent default/update`，撤回后停止统计。
### Fixed
- 行数门禁：新文案以独立模块与同行多键形式落盘，11 语言包均 200 行、`settings.ts` 198 行、`globals.css` 176 行。

## [5.2.51] - 第二轮全面审查：CI/Release、SEO fail-closed 与门禁假阳性修复
### Fixed（阻断与安全）
- `.github/workflows/ci.yml`：删除仍引用已清理 `e2e/` 目录的 job（曾导致 CI 必失败）；`release.yml` 的 `workflow_dispatch` tag 改由 env 传参，消除命令注入；门禁按 checkout 后的实际 commit（而非 `context.sha`）查询 CI/Deploy；job 清单去掉已删除的 e2e。
- `next.config.mjs`：生产构建对 `NEXT_PUBLIC_SITE_URL` 缺失/非法（含 query、hash、重复尾斜杠）fail-closed 直接阻断，防止线上 canonical / sitemap / robots 再次全指向 localhost；`site.ts` 同步拒绝畸形 URL。
- `practice/quiz-dialog.tsx`：roving tabindex 条件由 `selectedAnswer === null` 修正为 `''`（初值为空字符串），键盘用户可 Tab 到选项。

### Fixed（逻辑与边界）
- `consent.ts` / `settings.ts`：存储写入失败不再广播/显示假成功，返回真实结果并在设置面板提示；`use-pronunciation.ts` 补 WebView 缺构造器的检测与异常捕获。
- `request-locale.ts` / `proxy.ts` / `manifest.ts`：Accept-Language 按 q 权重协商语言，PWA manifest 首访同步浏览器语言。
- `toast.tsx` 退出计时器纳入卸载清理；`use-progress.ts` 空进度不再把默认快照写回存储键；`use-swipe-close.ts` 处理空触摸列表；`learn-page.tsx` 方向键快捷键排除输入框；`global-error.tsx` 错误页 `lang` / `dir` 跟随用户语言。
- `settings-dialog.tsx` 主题 radiogroup 补方向键导航；因超 200 行拆出 `settings-dialog-parts.tsx`。

### Test / Chore
- 修复 3 处测试假阳性：DST 用例固定 UTC 时刻、`storage.test.ts` mock 实例方法、`i18n.test.ts` 直接检查扩展模块键（不再被英文回退掩盖）；`i18n-lint.mjs` 占位符改按键与扩展 locale 块检查。
- `check-line-count.mjs` 剔除末尾空行避免 200 行误判；`check-bundle-size.mjs` 支持 `NEXT_DIST_DIR`；`edgeone.json` 固定 pnpm 11.24.0；`fr/ja` 文案拼写修正。
- `docs/code-review-2026-11-20.md` 更新为两轮 45 项缺陷清单；SITE_URL 文档语义同步为生产 fail-closed。全量门禁与 36 文件 / 197 用例通过。

## [5.2.50] - 全面代码审查：18 项缺陷修复与健壮性加固
### Fixed（核心逻辑与边界）
- `use-progress`：新增跨标签页 `storage` 同步，避免旧标签页整块覆写导致进度丢失；首帧统一默认进度、挂载后再读取，消除 hydration 不一致且防止默认值覆盖已有数据；答题记录上限 1000 条。
- `progress-utils`：严格校验字符 id（正整数/安全整数）与时间戳（非负/安全整数）；连胜计算过滤未来日期脏数据；准确率非满分钳制到 99，避免 199/200 误报 100%。
- `storage`：envelope 缺 `_d` 字段时回退默认值，消除返回类型与运行时不一致；`translate`：改单次正则替换，避免替换值中的 `{{...}}` 被二次解析。
- `stroke-order-loader`：chunk 加载失败后清空 pending 允许重试并消费 rejection；书写弹窗、笔顺演示、语言词典三处补 `.catch()`，避免 unhandled rejection 与界面空白。
- `site`：生产环境变量 `NEXT_PUBLIC_SITE_URL` 只接受绝对 http(s) URL，非法值告警并回退，杜绝 metadata 构建期异常；`progress-transfer`：导出文件 Object URL 延迟释放，兼容 Firefox 下载。

### Fixed（配置与 SEO）
- `proxy` matcher 排除 `/monitoring`（Sentry tunnel），避免上报请求被语言前缀 302 打断；`robots` 为所有 AI 爬虫 UA 组显式声明 `/api/`、`/monitoring` 禁入，防止更具体 UA 组覆盖通配规则。

### Fixed（RTL / 可访问性 / 性能）
- 对话框与主题提示改用物理 `left-1/2` 居中，修复 RTL 偏位；抽屉关闭手势按 `dir` 判定方向（LTR 右滑、RTL 左滑）；主题/语言切换按钮增加 `id`/`idPrefix` prop 消除桌面与移动端重复 DOM id；主题按钮 aria-label 走 i18n 并补 `type=button`。
- 移除 `<main key={pathname}>`，避免每次路由切换强制重挂子树；学习/练习测验结果补 `role=status/aria-live` 与 `aria-invalid/describedby`，练习选项组补 roving tabindex 与方向键导航。

### Chore
- `check-root-clean` 白名单补 `.nvmdrc`（nvm-windows 项目级 Node 版本配置，v5.2.49 已入库但门禁漏放行），消除根目录假红。

### Docs
- 新增 `docs/code-review-2026-11-20.md`（审查结论、18 项修复的原因/思路、未修建议、门禁结果）；`docs/tasks.md` §4 记录修复与 4 项后续任务；`tasks-done.md` 归档；`.env.example` 与 `docs/03-development.md` 补充 SITE_URL 校验说明。
- `scripts/i18n-lint.mjs`：扩展模块清单补入 `cloud`（此前 9 个模块只校验 8 个），门禁现覆盖全部 9 个扩展模块。
- **全量文档同步（本批次）**：修正「无 `proxy.ts` / 无中间件」的失效结论（`src/proxy.ts` 为 Next 16 i18n 中间件），并在 `index` / `01` / `02` / `05` / `alignment-checklist` / `project` / 两份 README 中统一；补齐 `/api/progress` 端点、Vercel Blob / `MAX_BUNDLE_KB` / `NEXT_DIST_DIR` 等环境变量、9 个 i18n 扩展模块与 9 个键域、`trySetItem` API、manifest 动态 `lang`/`dir`；统一测试规模为 36 文件 / 192 用例（覆盖率旧数值标注为历史快照）、`scripts/` 为 9 个、`docs/` 为 18 篇、`release.yml` 由「规划中」改为已启用；统一全量 `docs/` 版本戳至 v5.2.50；`index.md` 补 `code-review-2026-11-20.md` 入口；归档文档与 CHANGELOG 历史条目按「历史记录不篡改」保留原文。


## [5.2.49] - SEO / GEO 体系完善（多语言 SSR metadata、结构化数据、llms.txt）
### Added
- **GEO 内容层**：新增 `public/llms.txt`（站点事实摘要、12 字清单、FAQ 与引用指引）、首页 `#site-facts` / `#site-faq` 两个 SSR 可抓取区块（`home-geo.tsx`）；`structured-data.tsx` 升级为 `@graph`（WebSite / Organization / WebPage / WebApplication / Course / FAQPage，FAQ 与 UI 同源）。
- `app/opengraph-image.tsx` + `app/twitter-image.tsx`：动态 1200×630 分享图（田字格几何 + 拉丁文案，避免 Satori 默认字体缺中文字形）。
- `robots.ts` 显式允许 GPTBot / OAI-SearchBot / ChatGPT-User / ClaudeBot / PerplexityBot / Google-Extended / Applebot-Extended / CCBot；`sitemap.ts` 只收录带语言前缀的规范 URL（55 条）并为每条补 11 语言 hreflang alternates。
- i18n：`extensions/seo.ts`（11 语言站点/页面 title、description、OG 文案）与 `extensions/geo.ts`（事实与 FAQ 12 键 × 11 语言），`i18n:lint` 扩至 8 个扩展模块。
- `lib/urls.ts`、`lib/request-locale.ts`、`lib/seo-metadata.ts`：多语言 URL 与服务端 locale 的统一来源。

### Fix
- **P0-31 / P1-43**：`proxy.ts` rewrite 注入 `x-hanzi-locale` / `x-hanzi-path`；`layout.tsx` 用 `generateMetadata` 按语言输出 title / description / `og:locale` / canonical / hreflang，并把当前语言词典预载给 `LocaleProvider`（`initialDictionary`），消除 `/zh-CN` SSR 输出英文的闪烁与索引错配。learn / practice / privacy / terms 的 metadata 同步本地化，移除会覆盖父级 canonical 的静态声明。
- **P1-44**：NavLink / 头部 / 页脚 / 移动抽屉 / 首页 CTA / 同意横幅 / 合规页 / 404 全部生成 `/{locale}/...` 直达链接，消除 302 协商跳转；active 判定改用去前缀路径。
- **P0-30 防线**：`site.ts` 提供 `getSiteUrlWarning`，`layout.tsx` 与 `next.config.mjs` 在生产漏配 `NEXT_PUBLIC_SITE_URL` 时告警（不阻断 CI）；`.env.example` 与 `docs/05-deployment.md` §7 明确生产必填并给出线上 SEO/GEO `curl` 核验命令。**线上平台变量配置仍需运维执行**（tasks.md P0-30 保留待复验）。

### Test
- 新增 `urls.test.ts`、`seo.test.tsx`（sitemap / robots / JSON-LD）、`metadata.test.ts`（11 语言 title / `og:locale`、canonical / hreflang / x-default）；`site.test.ts` 补 SITE_URL 告警与 OG 映射，`proxy.test.ts` 补请求头注入。metadata 构造抽为纯函数 `build-metadata.ts` 与请求上下文解耦，全量单测通过。

## [5.2.48] - 统一临时文件固定子目录并纳入门禁 / 工具链
### Changed
- **固定子目录约定**：会话级一次性脚本、调试探针、中间产物唯一放 `.tmp/`（按需创建、用完即删、不入库）；可复用工具脚本仍放 `scripts/`，其正式产物统一写 `reports/`。仓库根禁止产生任何临时文件。
- **门禁对齐**：`scripts/check-root-clean.mjs` 的 `ALLOWED_DIRS` 放行 `.tmp`，失败提示明确两类目录；此前 `.tmp/` 一存在即被判「白名单之外」，与临时目录约定自相矛盾。
- **工具链忽略**：`eslint.config.js` 忽略 `.tmp/**`；`.prettierignore` 忽略 `.tmp` / `reports`；`tsconfig.json` 的 `exclude` 与 `vitest.config.ts` 的 `exclude` 加 `.tmp`，避免临时探针造成 lint / tsc / 格式化 / 测试假红。
- **gitignore 兜底**：在 `/.tmp/` 之外补 `/.tmp-*` / `/_tmp_*` / `*_tmp*`，覆盖历史散落的临时文件命名。
### Docs
- `coding-standards.md` §4 明确固定子目录与两类产物边界、§11 门禁表同步；`01-overview.md` 目录树、`03-development.md` §3、`06-testing.md` §4、`tasks.md` / `tasks-done.md` 版本戳与说明同步。
### Fixed
- **门禁误伤固定临时目录**：`TEMP_PATTERNS` 的 `\.(log|out|tmp|bak|orig|rej)$` 会把目录名 `.tmp` 当成临时文件后缀，导致白名单放行后仍判违规；现临时特征只对文件生效，目录统一由 `ALLOWED_DIRS` 裁定。
- **验证**：在 `.tmp/` 放置含类型错误的 `.ts` 探针、`.mjs` 探针与中间产物后，`check:root` / `tsc --noEmit` / `eslint .` / `check:lines` / `version:check` / Vitest **32 文件 / 170 用例**均通过；ESLint `isPathIgnored` 与 Prettier `--file-info` 均返回 ignored；隔离沙盒中根目录临时产物仍被门禁拦截（exit 1）；临时目录清理后 `check:root` 仍为 `root clean`。

## [5.2.47] - 学习页 UI 与布局重构：字帖跨页
### Changed
- **布局重构**：`character-detail.tsx` 由「左侧短栏 + 右侧两张同款圆角卡片」改为**字帖跨页**——左页田字格字板（真实书写参照线，去掉朱砂渐变光晕），右页题跋栏用发丝线承载例句与词语，下方横带为笔顺，底部动作条；外层只保留一个圆角、一层轻阴影，消除截图中的大片空白与三层同款卡片。
- **启用已有数据**：`radical`（部首）、`structureKey`（结构）、`example`（例句 + 拼音 + 译文）此前在数据与 11 语言词典里齐备却从未渲染，现进入右页题跋；`learn.radical` / `learn.structure` / `learn.exampleTitle` 均为既有翻译键，未新增任何 i18n 键。
- **选字网格**：去掉整格朱砂红底、脉冲遮罩与装饰圆，改为素纸小格 + 朱砂印角；页面头部由居中大标题改为编辑式页眉（题名 + 当前字序号 + 键盘提示），移除渐变背景，纵向留白收紧。
- **笔顺演示**：SVG 内加田字格虚线参考线；分页圆点改为**编号笔画序列**（真实顺序才用编号，`aria-current="step"` 标注当前笔），并与小尺寸字格并排；未写笔改用 `ink-300`，修复深色模式下 `--color-border` 淡字形几乎不可见。
- **标题层级**：区块标题 `h4` → `h3`，修复 `h2 → h4` 跳跃。
- **拆分组件**：新增 `character-plate.tsx`、`word-examples.tsx`，单文件仍 ≤200 行。
### Fixed
- **词条重复**：`zh-CN` / `zh-TW` / `ja` 等语言下 `t(word.translationKey)` 与 `word.text` 相同（如「大人 / 大人」「大学 / 大学」），现仅在译文与词条不同时显示，中文界面不再重复；`zh-TW` 的简体→繁体差异仍会展示。例句译文同样做去重。
- **笔顺静止即显示红笔**：原逻辑把 `i === activeStroke` 也算作已写笔，初始 `activeStroke=0` 时第一笔就是朱砂红，且每次 tick 实际多显示一笔；改为「已写笔 = `i < activeStroke`」，静止时全部为淡字形，每 tick 精确显示一笔。
- **播完无法重播**：播放结束后再点「显示笔顺」原先无任何反应，现重置进度从头播放。
- **定时器 setState 嵌套**：改为由 `playing` 驱动的 `useEffect` 定时器，避免在 `setActiveStroke` updater 内调用 `setPlaying`。
- **`xs` 断点缺失**：`character-grid.tsx` / `learn/loading.tsx` 使用 `xs:grid-cols-3`，但 Tailwind v4 无 `--breakpoint-xs` token，该工具类从未生效；在 `globals.css @theme` 补 `--breakpoint-xs: 30rem`。
- **测试竞态假红**：`providers.test.tsx` 语言切换用例用 `findByTestId('title')` 等待元素出现，而该元素一开始就以英文存在，导致断言到旧文案、全量并行跑时偶发失败；改为 `waitFor` 轮询目标译文。
- **开发态 CSP 禁用 eval**：`next.config.mjs` 的 `script-src` 原先对所有环境禁用 `eval`，而 Next.js dev 的 React Refresh / Turbopack 依赖它，控制台持续报 `eval() is not supported`；现仅 `NODE_ENV !== 'production'` 时追加 `'unsafe-eval'`，生产 CSP 仍严格禁用 eval。
- **根目录门禁误报**：并行会话新增标准配置 `.gitattributes`（LF 策略）后，`scripts/check-root-clean.mjs` 的白名单未同步，导致 `check:root` 恒定失败；已把 `.gitattributes` 加入标准根文件白名单。
### Added
- `next.config.mjs` 支持 `NEXT_DIST_DIR` 指定独立构建目录（默认 `.next` 不变），便于在并行会话/沙箱护栏下做本地构建验证。
- 新增 `stroke-order-demo.test.tsx`（3 例：静止态、逐笔节奏、播完重播、清除）与 `word-examples.test.tsx`（2 例：中文去重 / 差异译文保留），把无法在此沙箱做交互态截图的两个修复用测试固化。

## [5.2.46] - 修复笔顺上下颠倒与轮廓空心渲染
### Fixed
- **笔顺颠倒根因**：笔顺数据为 Hanzi Writer 标准格式（1024×1024 网格、y 轴向上、字形以 y=900 为顶基线），而 `stroke-order-demo.tsx` 以 `viewBox 0 0 1000 1000` 直接渲染且未做 y 翻转 → 字形上下颠倒；`writing-canvas-utils.ts` 的 `scale()` 同样未翻转 → 书写画布引导动画与描红判定坐标颠倒。统一修正坐标系：SVG 侧 `<g transform="scale(1, -1) translate(0, -900)">` + viewBox 1024，Canvas 侧新增 `scaleY()`（x 仍走 `scale()`，分母改 1024）。
- **轮廓空心渲染**：`strokes` 为闭合填充轮廓（非中心线），演示面板此前 `fill="none"` 描边渲染成空心「香蕉」形；改为填充渲染（已写/当前笔朱砂红、未写浅灰淡字形）；书写画布已完成笔由浅色虚线描边改为坐标变换后填充。
- **描红判定错位**：`scoreStroke` 的 Path2D 分支此前用画布坐标直接对数据空间路径做 `isPointInStroke`；现把画布点反变换回数据坐标，线宽容差按 `1024/size` 同比例放大。
### Changed
- `stroke-order-data.ts` 头注释修正坐标系描述（原「0-1000 绝对坐标」有误），并注明翻转实现位置，防止后续调用点各自换算。
- 单测同步：`writing-canvas-geometry.test.ts`（`scale` 改 1024 网格 + 新增 `scaleY` 翻转断言）、`writing-canvas-utils.test.ts`（中位线坐标、Path2D 线宽放大比例）、`writing-canvas-drawing.test.ts`（`drawMedianStroke` 翻转后坐标）；全量 **30 文件 / 165 用例**全通过。
- 修复 `providers.test.tsx` 偶发假红：词典按需异步加载后切换语言不能同步断言译文，改为 `findByTestId` + 4s 超时等待重渲染。

## [5.2.45] - 审查修复：URL 级 i18n 中间件行为固化与次级 i18n 修正
### Added
- `src/proxy.test.ts`（新）：为 Next 16 `proxy.ts` 中间件补 5 个单元测试，固化 URL 级 i18n 核心行为——`/{locale}/` 前缀重写 + `?lang=` 透传 + cookie 注入；无前缀首访按 cookie > `?lang=` > `Accept-Language` 优先级 302 协商重定向。单测增至 30 文件 / 163 用例。
### Fixed
- `src/proxy.ts`：无前缀首访命中根路径 `/` 时，302 目标显式补尾斜杠（`/en/`），与 `layout.tsx` hreflang 的 `/{locale}/` 保持一致（此前经 `NextURL` 规范化输出为 `/en`，两处不一致）。
- `src/app/global-error.tsx`：`<html lang>` 由硬编码 `en` 改为 `zh-CN`，与应用主文案语言一致（`<p lang="en">` 英文副标题保持不变）。
### Changed
- 复核结论：Next.js 16.4.4 的中间件文件约定为 `proxy.ts`（`middleware.ts` 已弃用并触发构建警告，源码证据 `next/dist/build/index.js:731`），原实现有效，未做架构改动；`layout.tsx` 头注释版本号同步 v5.2.45。
- `docs/tasks.md` 质量基线刷新（单测 30 文件 / 163 用例）。

## [5.2.44] - 闭环剩余 22 项任务：URL 级 i18n、无障碍、RSC 拆分、PWA 与发布自动化
### Added
- **URL 级 i18n（P1-7/8/9）**：新增 `src/proxy.ts`（Next 16 proxy），`/{locale}/...` 重写到既有页面 + `?lang=`，旧深链按协商语言 302 到本地化 URL；`LocaleProvider` 以 URL 前缀为最高优先级并同步写入 URL/cookie；`layout.tsx` hreflang 与 `sitemap.ts` 改为语言前缀 URL，x-default 保留根路径。
- **词典按需加载（P1-11）**：`src/lib/i18n/load-translations.ts` 按语言动态 `import()`，首屏仅英文兜底在主包，切换语言保留上一份词典避免闪烁。
- **无障碍（P1-24/25/27/28/29）**：移动抽屉焦点陷阱 + 背景 `inert` + 关闭归还焦点；Canvas 键盘/读屏替代路径（`KeyboardStrokeForm` + `scoreKeyboardSequence` 与指针路径共享评分）；测验选项 `role="radiogroup"/"radio"` + `aria-checked` + 勾选图标；a11y/toast/dialog/画布/笔顺文案与 12 汉字释义全部走 11 语言词典。
- **RTL（P1-35/36）**：10 个文件的物理方向类改为 `ms/me/start/end/text-start` 等逻辑属性；`rtl.css` 明确禁止对笔顺 SVG 与田字格 Canvas 做镜像。
- **架构与质量（P2-5/6/11/18）**：三个 `page.tsx` 改为 Server Component 薄壳，交互岛迁入 `src/components/pages/`；`toast` 重构为 `ToastProvider` + `useToast()`；新增 `src/lib/logger.ts`（全应用唯一结构化日志出口 + 敏感字段脱敏）；内联动画改为 `animate-float-gentle-reverse` token。
- **性能（P1-12）**：笔顺数据动态加载（`stroke-order-loader.ts`），笔顺演示与练习弹窗 `next/dynamic` 拆包。
- **PWA（P2-14）**：`public/sw.js`（网络优先 + 离线兜底）、自包含 `public/offline.html`、`PwaInstallPrompt`（仅可安装时出现）+ 11 语言文案。
- **进度迁移（P2-17）**：`src/lib/progress-transfer.ts`（JSON 备份 / 严格校验 / v0 迁移）与设置面板导出导入入口；非法文件不写坏现有进度。
- **发布与平台（P1-32/37、P2-12）**：`.github/workflows/release.yml`（门禁全绿后自动建 Release）+ `scripts/extract-changelog.mjs`；`edgeone.json` 补齐安全响应头兜底与线上核验命令；全部依赖钉为精确版本并补升级/回滚策略文档。
- **i18n 质量（P3-2）**：`docs/i18n-review.md` 审校清单；`scripts/i18n-lint.mjs` 增加占位符集合一致性与超长文案检查（6 个扩展模块）；审校项纳入 PR 模板。
- **测试**：新增抽屉焦点、结构化日志、进度备份、Toast Context 等用例；单测 29 文件 / 158 用例全通过。
### Changed
- `docs/tasks.md` 完成状态全面复核（2026-11-08 11:42 UTC+8），P2-1 归档移出，剩余 22 项按 P1′/P2′/P3′ 重排；`docs/tasks-done.md` 归档 22 项。

## [5.2.43] - 修复设计系统色阶失效并优化仓库页面
### Fixed
- **P2-1 落地**：死配置 `tailwind.config.ts`（v4 需 `@config` 才生效，从未引入）删除；`ink` / `vermilion` / `indigo` 色阶、状态色阶与 `shadow-ink*` 阴影迁入新增 `src/app/styles/theme-colors.css` 的 `@theme`。此前产物 CSS 缺失这批工具类，主页 hero CTA（`bg-vermilion-500`）、导航 Logo 渐变、强调文字等在浅色模式白底白字不可见、卡片阴影全部失效；实测修复后产物 CSS 含 `.bg-vermilion-500` / `.text-ink-900` / `.shadow-ink-lg` / `.from-vermilion-500`，浅色/深色模式视觉恢复设计稿效果。
- `components.json` 的 `tailwind.config` 置空；10 处文档的「双重 token 来源」表述同步为单一来源（`globals.css @theme` + `theme-colors.css` + `utilities.css`）。
### Added
- 仓库页面优化：两份 README 增加徽章行（CI / License / Node / pnpm / Next.js / React / i18n / PRs）与「预览」截图区；新增 `docs/assets/screenshots/`（首页浅色/深色、学习页、练习页，生产构建实拍）。
### Changed
- `docs/tasks.md` 清单 23 → 22 项（P2-1 完成归档）；P2-18 现状刷新。

## [5.2.42] - 新增设置按钮与全局设置面板
### Added
- `settings-dialog.tsx`（新）：头部齿轮按钮（桌面导航与移动端控件区）打开全局设置弹窗，四个分区——**外观**（明暗/系统主题三选 + 11 语言下拉，头部快捷按钮保留）、**反馈**（震动反馈开关）、**动效**（减少动效开关）、**数据**（重置学习进度，危险区二次确认 + 成功 toast）。
- `lib/settings.ts`（新）：偏好设置版本化持久化（`hanzi-master-settings`，逐字段校验抵御损坏数据）；`lib/storage.ts` 补 `safeRemoveItem`。
- `use-haptic.ts` 触发时读取「震动反馈」开关（默认开）；`use-scroll-reveal.ts` 在「减少动效」开启时跳过观察、所有 `.reveal` 立即显示；`globals.css` 新增 `html.reduce-motion` 动画抑制规则（优先级独立于系统 `prefers-reduced-motion`）。
- `use-progress.ts` 导出 `PROGRESS_STORAGE_KEY`；`locale-toggle.tsx` 导出 `localeNames` 供面板复用。
- i18n：新增 `settings` 扩展模块（15 键 × 11 语言，遵循「扩展模块单独成文件避免语言基准包超 200 行」既有机制）与基准包 `common.close`，`TranslationKey` 类型自动扩展。

### Test
- 新增 `settings.test.ts`（默认值/往返/损坏数据归一化/版本不匹配忽略）与 `settings-dialog.test.tsx`（开关持久化、减少动效类即时生效与挂载恢复、重置进度二次确认）；`use-haptic.test.ts` 补「开关关闭时不震动」用例。

## [5.2.41] - 顶部栏内容宽度与内容区对齐
### Fix
- `layout-client.tsx`：`#site-header` 玻璃背景与底边框保持全宽，内部 Logo / 导航 / 语言与主题切换 / 移动端菜单按钮改由 `container-page`（`max-w-6xl mx-auto px-6`）容器包裹，与 learn / practice / 首页等内容区的 `max-w-6xl mx-auto px-6` 完全对齐，宽屏下头部元素不再向视口两侧拉伸。
- `globals.css` 原有但未被引用的 `container-page` 工具类自此生效，作为内容区容器的唯一实现。

## [5.2.40] - 根目录清洁度门禁；页脚 build 编号统一为 10 位 yymmddhhmm
### Added
- 根目录清洁度门禁（P0-29）：新增 `scripts/check-root-clean.mjs` 与 `pnpm check:root`（白名单制，临时脚本/一次性产物禁止落仓库根，结果写 `reports/root-clean.txt`）；`.github/workflows/ci.yml` `quality` job 首步执行；`.gitignore` 兜底 `*.out` / `audit-*.json` / `*-result.json`；`coding-standards.md` §4 增产物目录强制说明、§11 门禁表加行；`03-development.md` §3 与两份 README 脚本表同步。
### Docs
- 更新项目规范：页脚 `#footer-version`（及移动抽屉 `#drawer-version`）展示 `v{semver} · build {yymmddhhmm}`，build 编号固定为构建时刻本地时间的 **10 位** `yymmddhhmm`（如 `v5.2.40 · build 2611071530`）；同步 `03-development` / `02-architecture` / `05-deployment` / `git-workflow` / `alignment-checklist` / `project.md` 与两份 README 的格式描述。

### Chore
- `next.config.mjs` 的 `NEXT_PUBLIC_BUILD_ID` 生成从 12 位 `yyyymmddhhmm` 改为 10 位 `yymmddhhmm`（两位年份）；历史 CHANGELOG 条目中的旧格式描述按「历史记录不篡改」保留。
- `version.test.ts` 新增展示格式断言 `/^v\d+\.\d+\.\d+( · build \d{10})?$/`，把页脚版本展示规范固化为门禁。

## [5.2.38] - M1 收尾：noindex、发音降级提示与骨架屏
### Added
- 404 页 noindex（P2-15）：`src/app/not-found.tsx` 拆为 Server 外壳（`robots: { index: false, follow: false }`）+ 新增 `src/components/not-found-client.tsx` Client 内核；`global-error.tsx` 为 Client 组件无法导出 `metadata`（Next.js 规范限制），5xx 响应本身不被索引，作降级说明。
- 发音能力降级提示（P2-16）：`use-pronunciation.ts` 新增 `speechSupported` 三态返回（挂载后检测，避免 hydration mismatch）；`character-detail.tsx` 不支持或播放失败时禁用发音按钮并以 `role="status"` 展示提示；新增 i18n 键 `learn.pronunciationUnavailable`（11 语言同步）。
- 路由骨架屏（P2-13）：新增 `src/app/learn/loading.tsx`（标题 + 12 字卡网格，断点与 `character-grid.tsx` 一致 + 详情大卡）与 `src/app/practice/loading.tsx`（标题 + 选项卡 + 周进度卡），语义 token + `animate-pulse`。
### Test
- `use-pronunciation.test.tsx` 新增 `speechSupported` 挂载后解析为 `false` 用例（jsdom 无 Web Speech API）；全套 24 文件 / 138 用例通过。
- 依赖重建后实测归档 P1-17 / P1-18 / P1-19：24 文件 / 137 用例全绿，`writing-canvas-utils.ts` 行覆盖 100%（验收 ≥90%），总体覆盖率 93.88% 行 / 94.65% 分支。
### Chore
- 同步全局展示位至 v5.2.38；`docs/tasks.md` 概览收敛至 23 项未完成（进行中 6 / 降级 13 / 待办 4），`docs/tasks-done.md` 归档总数 75 → 78。

## [5.2.37] - 全量文档与代码库一致性审查（P2-8 完成）
### Docs
- `docs/01-overview.md`：技术栈表改 Radix 按需子包并补 `@sentry/nextjs` / `@vitest/coverage-v8` / Playwright；目录树补 `privacy/` `terms/` `api/health` `manifest/robots/sitemap` `e2e/` `src/content/` `instrumentation*` `.env.example` `LICENSE/NOTICE` 与 `styles/rtl.css`；§7 环境变量表由「无」改为 5 组可选变量实表。
- `docs/02-architecture.md`：路由表补 `/privacy` `/terms` `/api/health` 与 SEO 路由；安全头清单移除已废弃 `X-XSS-Protection`、补 `Cross-Origin-Opener-Policy`；测试基线改 24 个单测文件 + E2E + 覆盖率阈值。
- `docs/03-development.md`：命令表补 8 个缺失脚本（`bundle:check` / `e2e` / `e2e:ui` / `analyze` / `i18n:lint` / `version:sync` / `version:check` / `prototype:parity`）；版本注入链去掉硬编码示例值；`format` 底层调用写明完整 glob。
- `docs/04-api-reference.md`：组件边界表补法律页 / 健康端点 / SEO 路由 / 错误兜底；`useTheme()` 补 `resolvedTheme`；`Translations` 类型改为 `ReturnType<typeof extendTranslations>`；§8 补扩展文案模块（3 组 + index）；§9 补 `site.ts` / `consent.ts` / `error-reporting.ts`；新增 §10「HTTP 端点」（`/api/health`）。
- `docs/06-testing.md`：测试清单改 24 个测试文件实表（不再维护易失真的用例数）；新增 §6「端到端测试（Playwright）」；覆盖要求由「目标」改为「阈值已生效」并标注 v5.2.35 实测为快照。
- `docs/alignment-checklist.md`：§1 基线表、§5 工具链现状（prettier 已装 / CI 已存在 / coverage 已配）、§6 测试数、§9 版本、§10 已知差异全部刷新至当前状态。
- `README.md` / `README_EN.md`：脚本表补 6 条；目录树补 e2e / content / api / legal 路由；技术栈补 Sentry 与 E2E；页面表补 `/privacy` `/terms` `/api/health`；部署章节补 `.env.example` 指引。
- `prototype/PROJECT_STRUCTURE.md`：文件计数刷新（111 TS/TSX + 4 CSS、24 测试、扩展模块 3 组）。
- `docs/tasks.md`：P1-17/18/19 状态由「待办」改为「进行中」（测试文件已存在，待实测归档）；P2-8 完成并归档至 `tasks-done.md`（归档总数 71 → 72）。
### Fix
- `.github/dependabot.yml`：生产依赖分组 pattern `'radix-ui'` → `'@radix-ui/*'`（聚合包已移除，原 pattern 永不匹配）。
- `.github/SECURITY.md`：移除「维护者邮箱见 metadata.json」的错误指引。
- `docs/07-design-prototype.md` §1.1 与 `prototype/DESIGN_SPEC.md` §1.7：token 术语统一为「双重来源」，动效 token 命名统一为 `--duration-*`。
### Chore
- 同步全局展示位至 v5.2.37（`package.json` / `metadata.json` / 双 README）。

## [5.2.36] - 新增规范：GitHub Actions 全绿后自动发布 Releases
### Docs
- 新增自动发布规范 `docs/git-workflow.md` §6.1「自动发布 Releases（GitHub Actions）」：推送 tag `vX.Y.Z` 后，当本次触发的 `ci.yml` 全部 job（quality / coverage / e2e）与同一 commit 在 `main` 上最近一次 `deploy.yml` 均为绿色（Deploy 因未配置 Secrets 被跳过视为可发布）时，由 `release.yml` 自动创建 GitHub Release——标题 `vX.Y.Z`，正文取 `CHANGELOG.md` 对应版本小节；任一门禁失败则不发布并标注原因；禁止删除重建同名 Tag，失败改用新 patch 版本重走发版流程。
- `docs/git-workflow.md` §6 发版流程步骤 4–5 对齐上述规则（打 Tag 并推送 → 自动发布 → 复验页脚版本 / Release / 正文一致性）。
- `docs/05-deployment.md` 新增 §6「CI/CD 工作流与自动发布」：`ci.yml` / `deploy.yml` / `release.yml` 三工作流触发与职责一览，部署前检查清单新增「CI 全绿 + Release 自动创建确认」项；后续章节编号顺延（§7 检查清单、§8 相关文档）。
- `docs/tasks.md` 新增 P1-37「新增 release.yml 自动发布 GitHub Releases」（现状 / 目标 / 验收标准 / 涉及文件），纳入里程碑 M3；清单概览更新为 30 项未完成。
### Chore
- 同步全局展示位至 v5.2.36（`package.json` / `metadata.json` / `README.md` / `README_EN.md`）。

## [5.2.35] - 推进任务清单：合规、CI、可观测性、SEO 与测试基线
### Docs
- `tasks.md` 归档 51 项已完成任务至 `tasks-done.md`，剩余 29 项按 M1/M2/M3 三批重排优先级与状态（`进行中` / `待办（降级）` / `待办`），记录 2026-11-05 12:38（UTC+8）更新时间戳与 v5.2.35 实测基线；`tasks-done.md` 按单一来源规则承接完成记录。

### Feat / 法律与合规
- 新增 `LICENSE`（MIT）、`NOTICE`（9 个生产依赖的实查许可/主页 + 字体与笔顺数据来源署名）、`package.json` 的 `license: MIT`。
- 新增 `src/content/privacy.ts` / `terms.ts`（中英双语分段）与 `/privacy`、`/terms` 静态 Server 页面；页脚新增 11 语言法律链接与免责声明；两份 README 补数据准确性免责声明与社区文件互链。
- 新增 `src/lib/consent.ts` + `src/components/consent-banner.tsx`；`google-analytics.tsx` 改为「生产环境 + 用户同意 + 衡量 ID 由 `NEXT_PUBLIC_GA_MEASUREMENT_ID` 注入」三重门控，未配置时零统计请求。
- i18n 新增 `translations/extensions/`（legal / a11y / meanings 三组 11 语言文案），由 `extendTranslations` 统一合并进 11 语言包，`TranslationKey` 自动覆盖新键；单文件仍 ≤200 行。

### Feat / CI 与可观测性
- 新增 `.github/workflows/ci.yml`（lint / tsc / test / lines / audit / build / bundle / i18n / version 九项门禁 + coverage + E2E）、`deploy.yml`（未配置 Secrets 时安全跳过）、`dependabot.yml`、`.env.example`。
- 接入 `@sentry/nextjs`：`sentry.server/edge.config.ts`、`src/instrumentation.ts`、`instrumentation-client.ts`、`src/lib/error-reporting.ts`、`src/app/global-error.tsx` 与 `/learn`、`/practice` 路由级 `error.tsx`；`next.config.mjs` 仅在配置 DSN 时包装。新增 `/api/health` 探针。
- CSP 补强（`object-src`/`frame-src`/`worker-src`/`manifest-src`、`strict-origin-when-cross-origin`、`COOP`），移除废弃的 `X-XSS-Protection`、无效 `images.remotePatterns` 与 `preconnect`；`@next/bundle-analyzer` 与体积预算门禁落地（实测 1108 KB / 最大 424 KB）。

### Feat / SEO、i18n 与 RTL
- 新增 `sitemap.ts`（含语言变体）、`robots.ts`、`manifest.ts`、`public/icon.svg`、`structured-data.tsx`；根布局补全 metadataBase / canonical / hreflang / OpenGraph / Twitter / icons，子页面通过 Server `layout.tsx` 提供 metadata。
- 根布局按 cookie 输出 SSR `lang`/`dir`；`LocaleProvider` 支持 `?lang=` 可分享 URL、cookie 同步与 RTL `document.dir`；`LocaleToggleClient` 实现 roving tabindex 与 aria 文案 i18n；新增 `src/app/styles/rtl.css`。

### Test
- `vitest.setup.ts` 注册 `@testing-library/jest-dom/vitest`；`vitest.config.ts` 配置 V8 覆盖率与 80/70/80/80 阈值（逻辑层口径）。实测 **92.77% 行 / 90.19% 函数 / 93.66% 分支**。
- 新增 10 个测试文件（storage / consent / version / site / use-haptic / use-scroll-reveal / use-swipe-close / ui-primitives / providers / toast），单测由 9 文件 47 用例增至 **19 文件 77 用例**。
- 新增 `playwright.config.ts` + `e2e/home.spec.ts` + `e2e/a11y.spec.ts`（axe 扫描 5 个路由的 critical 违规）。

### Chore / 工具链
- 依赖归位：移除聚合 `radix-ui`，改按需子包 `@radix-ui/react-{dialog,tooltip,slot}` 并归入生产依赖；新增 prettier / coverage-v8 / bundle-analyzer / Sentry / Playwright / axe 等开发依赖。
- 修复 `pnpm-workspace.yaml` 的 `allowBuilds` 占位与 `brace-expansion` 全局降级（后者曾导致覆盖率工具崩溃）；`.gitignore` 停止忽略 `pnpm-workspace.yaml`，否则 CI 无法解析构建策略。
- 新增 `scripts/sync-version.mjs`、`i18n-lint.mjs`、`prototype-parity.mjs`、`analyze.mjs`、`check-bundle-size.mjs`；`format` glob 扩展到 e2e / scripts / prototype。
- `useTheme()` 新增 `resolvedTheme` 并修复系统主题变化监听；`DialogContent` 支持 `closeLabel` 注入，三个弹窗接入 `common.close`。

## [5.2.34] - 更新并完善项目文档与开发规范
### Docs
- 重建文档分层与单一职责矩阵：`docs/index.md` 明确入口层 / 规范层 / 状态层 / 原型层 / 归档层 / 协作层，逐篇规定「唯一负责的内容」与「不得写入」，新增术语表、格式约定、版本戳规则（只更新本次改动文档）与 `npm` 字样豁免清单。
- 新增 `docs/git-workflow.md`：分支模型（`main` / `develop` / `feature|fix|bugfix|hotfix|release/*`）、日常开发流程、合并前 11 项质量门禁、代码审查角色/状态/顺序/意见严重度、发版流程与禁止事项。
- 重写 `docs/coding-standards.md` 为编码唯一权威（文件头注释、SemVer 与全局同步清单、目录组织、命名约定、TS/React 风格、双重设计 token、i18n、200 行拆分、质量门禁），`docs/commit-template.md` 为提交唯一权威（Conventional Commits、10 类 type、版本号标注、`.gitmessage` 模板）；`03-development.md` 收敛为环境/命令/版本注入链路，消除三处重复且互相矛盾的规则定义。
- 与代码实现对齐：`06-testing.md` 改为真实 Vitest + jsdom + Testing Library（9 文件 / 47 用例），删除废弃 Jest 蓝图与「尚未接入组件测试」表述，如实标注覆盖率工具未配置；`05-deployment.md` 统一 pnpm、对齐 `vercel.json` / `edgeone.json` 真实配置、删除与 App Router 冲突的 SPA `index.html` 重写说明；`01-overview.md` 修正版本、依赖版本与目录树（移除不存在的 `.env.example`、补全 16 篇文档与 `state/` 等）；`02-architecture.md` 纠正「首页为 Server Component」并补齐 CSP、版本注入、无中间件与模块清单；`04-api-reference.md` 修正混乱编号、真实导出签名、`TranslationKey`、6 个翻译键域、`--color-*` token 与 4 个 UI 原语。
- `07-design-prototype.md` 与 `prototype/DESIGN_SPEC.md` 按真实组件重写组件库章节（删除 20+ 未实现原语、修正 `empty-state.tsx` 错误路径），统一「设计令牌双重来源」表述与原型文件索引；明确 DESIGN_SPEC §2 是 `wireframes.html` 的原型演示组件，不是生产清单。
- `alignment-checklist.md` 重写为当前对齐基线，删除虚报的「113 项 100% 对齐」「24 个基础组件」历史快照，新增已知差异说明并指向 `tasks.md`（本文不维护待办）。
- 入口与模板同步：`AGENTS.md` / `project.md` / `CONTRIBUTING.md` / `CONTRIBUTING_EN.md` / `README.md` / `README_EN.md` / `.github/PULL_REQUEST_TEMPLATE.md` / `.trae/rules/git-commit-message.md` / `prototype/PROJECT_STRUCTURE.md` 统一术语与命令，补齐规范索引、分支与审查链接、PR 门禁清单，并如实标注 `prettier` 未声明依赖导致 `pnpm format` 暂不可用；`.github/SUPPORT.md` 修复失效相对链接并改指 `docs/`。
- `docs/tasks.md` / `tasks-done.md` 本次未改动（保留工作区未提交内容），其版本戳按「未改动文件不批量刷写」规则保持不变。

### Chore
- 版本同步至 v5.2.34：`package.json` / `metadata.json` / `README.md` / `README_EN.md` / 本次改动文档版本戳 / CHANGELOG 新小节。运行期版本与 build 编号仍由 `next.config.mjs` 注入，11 语言 `footer.copyright` 无需改动。

## [5.2.33] - 冗余文件分析与清理
### Chore
- 仓库根一次性脚本清理：删除 `i18n-add.mjs`（文案注入）、`sync-5231.mjs`（版本同步）、`audit-parse.mjs`（审计解析）、`deploy-fix.mjs`（v5.2.30 版本戳脚本）；能力分别由 `scripts/` 工具链与 P2-9（`scripts/sync-version.mjs`）承接。
- 产物与临时文件清理：删除 `audit-raw.json` / `audit-prod.json` / `vitest-result.json` 与 `test-out.txt` / `build-out.txt` / `build-err.txt` / `linecheck-result.txt` / `vitest-*.txt`；删除中断构建残留 `.next/`（57 MB）与空目录 `test/`。
- 工具归位：`test-run.mjs` → `scripts/run-tests.mjs`（支持 `--coverage` 透传，产物落 `reports/`）、`line-check.mjs` → `scripts/check-line-count.mjs`（产物落 `reports/`）；`.gitignore` 增 `/reports/`；`package.json` 新增 `test:run` / `check:lines` / `lint:fix`。
### Fix
- `package.json`：`"lint": "next lint"` → `"eslint ."`（Next 16 已移除 `next lint`，原脚本必然报错）；`"security:audit": "npm audit --audit-level=high"` → `"pnpm audit --prod --audit-level=high"`，并新增 `"security:audit:dev": "pnpm audit --audit-level=high"`（仓库仅 `pnpm-lock.yaml`，`npm audit` 无 lockfile 可用）。
- `.github/SECURITY.md:40` 与 `docs/05-deployment.md:128` 的审计命令与实现对齐；`README.md` / `README_EN.md` 脚本表同步。
### Docs
- `docs/tasks.md`：P0-15 / P0-26 / P0-28 标记完成，清单概览由 83 项收敛为 80 项（另有 6 项已归档）；`docs/tasks-done.md` 新增「冗余文件清理批次」归档段落。
- 同步全局展示位与文档版本戳至 v5.2.33。

## [5.2.32] - 生产就绪度审查并重写任务清单为最小粒度任务
### Docs
- 完成 HanziMaster 生产就绪度全维度审查（代码质量 / 错误处理 / SEO / 性能 / a11y / i18n / 测试 / 可观测性 / 安全 / 合规 / 代码卫生），实测基线：`tsc --noEmit` 0 error、`eslint src` 0 error/0 warning、Vitest 9 文件 47 用例全通过、生产依赖漏洞 0。
- 重写 `docs/tasks.md` 为单一来源任务清单，将完善建议拆分为 **83 项最小可执行任务**：P0 阻断上线 25 项（法律合规 13 / 质量门禁与 CI 6 / 可观测性 4 / 仓库卫生 2）、P1 高优先级 36 项（SEO 与 i18n 架构 9 / 性能 5 / 测试 9 / 无障碍 6 / 安全 3 / RTL 4）、P2 中优先级 18 项、P3 低优先级 4 项；每项含现状证据、目标、验收标准、涉及文件与依赖。
- 新增章节「生产就绪度评估结论」「建议执行顺序（里程碑 M1–M6）」「已知约束」。
- 归档 P0-14（修复失效的 `next lint` 脚本）、P0-25（删除高危脚本 `deploy-fix.mjs`）、P0-27（删除过期审计/测试产物 JSON）至 `docs/tasks-done.md`。
- 同步 `docs/index.md`、`docs/alignment-checklist.md`、`docs/tasks-done.md`、`prototype/DESIGN_SPEC.md` 版本戳至 v5.2.32。
### Chore
- 同步全局展示位至 v5.2.32（`package.json` / `metadata.json` / `README.md` / `README_EN.md`）。

## [5.2.31] - 完成 tasks.md T1/T2/T4–T14，T3 安全修复推进中
### Feat
- T1：新增 `state-views.tsx`（EmptyState / ErrorState / LoadingSpinner）与全局 `error.tsx` / `not-found.tsx` / `loading.tsx`。
- T5–T7：滚动 reveal 扩展、移动抽屉右滑关闭（`use-swipe-close`）、路由加载旋转指示与练习/测验震动反馈（`use-haptic`）。
- T9–T13：学习页 ←/→ 键盘切换 + kbd 提示、字符卡悬停缩放、导航平滑下划线、color-mix 派生 token（`--color-primary-hover/-border`）、排版微调。
- T14：`wireframes.html` 新增 §3.5 组件状态可视化、断点指示器与动画帧重播。
- T4：接入 `@testing-library/react` + jsdom，新增 4 个组件/交互测试文件（总计 9 文件 / 47 用例）；vitest 环境切 jsdom 并以内存 Storage 兜底 Node 24 localStorage getter。
### Fix
- T3：`next` 16.2.9 → 16.2.11（高危公告）；`shadcn` 移至 devDependencies；`pnpm-workspace.yaml` overrides 钉住 14 个传递依赖补丁版下限；`storage.ts` 改用 `window.localStorage`。
### Docs
- 新增 `docs/tasks-done.md` 归档已完成任务；`docs/tasks.md` 更新进度与时间戳（2026-11-04 19:50 UTC+8）；`DESIGN_SPEC.md` 补 §3.5 组件状态规范；11 语言补 `common.empty*` / `common.error*` / `learn.kbdHint` 文案。

## [5.2.30] - 修复 EdgeOne 部署安装命令
### Fix
- `edgeone.json` `installCommand` 由 `npm install` 改为 `npm install -g pnpm@11 && pnpm install`：构建器默认 npm install 会触发项目 `preinstall` 的 only-allow pnpm 守卫而失败。
- `docs/05-deployment.md` 补充 EdgeOne 安装命令说明并同步文档版本戳。
### Chore
- 同步全局展示位至 v5.2.30。

## [5.2.29] - 集中项目任务清单至 docs/tasks.md
### Docs
- 新增 `docs/tasks.md` 作为项目所有任务（待办/改进/backlog）的唯一来源。
- 合并原分散在 `ui-ux-review-report.md`、`06-testing.md`、`05-deployment.md`、`alignment-checklist.md` 的任务记录；删除冗余的 `ui-ux-review-report.md`（其 2026-08-19 审查结论已吸收进 tasks.md）。
- 修正 `06-testing.md` 过时表述：项目已接入 Vitest（`test` 脚本存在），移除 Jest 接入蓝图，组件测试列为 tasks.md T4。
- `docs/index.md` / `alignment-checklist.md` 更新文档索引与文件清单；`AGENTS.md` 补充任务清单单一来源指引。
### Chore
- 同步全局展示位至 v5.2.29。

## [5.2.28] - 合并规范文档至 docs/ 并统一路径引用
### Refactor
- 将 `openspec/` 下 14 篇规范文档合并迁入 `docs/`，删除空目录，Git 以 rename 保留文件历史。
- 更新全部当前有效路径引用：`CONTRIBUTING.md` / `CONTRIBUTING_EN.md`、
  `prototype/PROJECT_STRUCTURE.md` / `DESIGN_SPEC.md` / `UI_UX_REVIEW.md` /
  `wireframes.html`，以及 docs 内部目录树、AGENTS 指引与对齐清单快照表。
- CHANGELOG 历史条目与归档文档中的历史路径叙述按「历史记录不篡改」原则保留原文。

### Docs
- `docs/index.md` 改为规范文档中心并说明统一目录；`docs/AGENTS.md` 路径指引改指 `docs/`。
- `README` / `README_EN` 补 `docs/` 目录说明；原型结构文档同步目录与文档统计；
  `metadata.json` 关键词移除已停用的 OpenSpec。
- 同步被改动文档的版本戳与项目记忆至 v5.2.28。

### Chore
- 同步全局展示位至 v5.2.28：`package.json` / `metadata.json` / `README` /
  `README_EN` / CHANGELOG 新小节。11 语言页脚使用插值无需改动。


## [5.2.27] - 核心逻辑健壮性修复、原型模块化与版本单一来源
### Fix
- 修复连续学习天数因 `toISOString()` UTC 偏移与 DST 23/25 小时日导致的断连：改用本地日历字段与 UTC 天序号计算。
- `use-progress` 增加 localStorage 脏数据运行时校验（去重、过滤非法日期键/NaN/错误记录），并把一次测验的多次 `setProgress` 合并为单次原子更新。
- `locale-provider` 的 Context 改为 `undefined` 初值，缺少 Provider 时 `useLocale` 真正抛错而非静默降级。
- 翻译查找仅访问自有属性，阻断 `__proto__` / `constructor` 原型链路径；插值改用字面量 `split/join`，避免正则元字符与 `$&/$1` 注入。
- 修复原型书写弹窗悬空 `aria-labelledby="writeTitle"`：新增屏幕阅读器专用标题 `writing-title` 与 `.sr-only` 工具类。
- 修复页脚与移动抽屉硬编码版本号导致的反复脱节；移除原型中失实的 AI 生成式能力声明（4 语言 I18N + 静态文案 + 组件规范示例），对齐生产真实功能。

### Feat
- 版本单一来源：`next.config.mjs` 从 `package.json` 读取版本并注入 `NEXT_PUBLIC_APP_VERSION` 与构建时 `NEXT_PUBLIC_BUILD_ID`（`yyyymmddhhmm`），`src/lib/version.ts` 统一暴露给客户端。
- 11 语言 `footer.copyright` 改用 `{{versionLabel}}` 插值，页脚展示版本号与 build 编号（`#site-footer` / `#footer-version`），移动抽屉补 `#drawer-version`。

### Refactor
- 抽离纯函数模块 `src/lib/progress-utils.ts`、`src/lib/i18n/translate.ts`，`use-progress` / `locale-provider` 只保留编排逻辑。
- 6 个原型 HTML 的内联 `<style>` / `<script>` 拆为 `prototype/styles/*.css` 与 `prototype/scripts/*.js`；过长静态标记抽为 `*-fragments.js` 片段模块。拆分前后 CSS/JS 逐行等价，全部源码文件 ≤200 行（最大 192 行）。
- 原型 ID 全量规范化为 kebab-case 语义命名（`d1/f1` 等无意义 ID、`camelCase` ID 全部替换），补齐主容器/导航/弹窗/表单语义化 id，ID 唯一性与 ARIA/锚点引用零悬空。

### Test
- 新增 `progress-utils.test.ts`（本地日期、跨月/跨年/闰日、DST 连胜、脏数据、准确率、周活动）与 `translate.test.ts`（点分路径、原型链、11 语言、插值字面量安全）。
- `tsc --noEmit` 通过；Vitest 5 个测试文件 / 31 个用例全部通过；原型 JS 逐文件 `node --check` 通过。

### Docs / Chore
- 同步全局展示位至 v5.2.27：`package.json` / `metadata.json` / `README` / `README_EN` / 原型与新增模块头注释 / openspec 版本戳。
- `README` / `README_EN` 补充原型模块化目录与版本注入说明；`prototype/PROJECT_STRUCTURE.md` 修正已删除的 `proxy.ts`、重复目录段与过时依赖描述；更新项目记忆。

## [5.2.26] - 修复重复/硬编码语义化 id、移除死代码与样式拆分
### Fix
- 修复重复语义化 `id`：列表渲染组件 `feature-card`(`#feature-card`)、`stats-card`(`#stats-card)` 在 `.map` 中被渲染多次导致非法重复 id；学习/练习两个 `quiz-dialog` 共用 `quiz-dialog` id。分别移除列表组件静态 id、将 quiz-dialog 拆为 `learn-quiz-dialog` / `practice-quiz-dialog`。
- 移除未接入 Next.js 中间件的死代码 `src/proxy.ts`：文件名非 `middleware.ts`、无任何引用，且与 `next.config.mjs` 的 CSP 重复；若误启用会因 nonce 策略阻断 Next 内联脚本。
- 修正 `mobile-nav.tsx` 抽屉页脚硬编码过时版本号 `v5.2.12` → `v5.2.26`。
- `stroke-order-demo.tsx` 内联硬编码色值 `#c53d43` / `#e5e1d8` → 改用设计 token `var(--color-primary)` / `var(--color-border)`，遵循单一 token 来源。

### Refactor
- 拆分全局样式 `globals.css`（323 行）为 `globals.css` + `src/app/styles/utilities.css` + `src/app/styles/keyframes.css`，各模块 ≤200 行，保持设计 token 单一来源。

### Docs
- 修正 `openspec/project.md`「尚未接入自动化测试框架」错误陈述（项目已接入 Vitest）。
- 修正 `openspec/alignment-checklist.md`：基础/业务组件数量（24/11 → 4/24）、移除 `/workspace/` 路径前缀、同步文档版本戳至 v5.2.26。
- `README.md` / `README_EN.md` 移除已删除的 `proxy.ts` 引用、修正 EN 版 ui 组件列表、同步版本至 v5.2.26。

### Build
- 新增 `pnpm-workspace.yaml` 配置 `onlyBuiltDependencies`（esbuild / sharp），适配 pnpm v10+ 构建脚本授权位置迁移。

### Chore
- 同步全局展示位（`package.json` / `metadata.json` / `README` / `README_EN` / 11 语言 `footer.copyright`）至 v5.2.26。

## [5.2.25] - 补全语义化 id 与全量对齐头注释
### Feat
- 为 5 个主要用户可见组件补全语义化 `id`：`feature-card`(`#feature-card`)、`quiz-dialog`(`#quiz-dialog`)、`stroke-order-demo`(`#stroke-order-demo`)、`writing-canvas-parts`(`#progress-label`)、`writing-dialog`(`#writing-dialog`)，便于调试定位、ARIA 锚点与端到端测试。

### Docs / Chore
- 全量对齐所有源文件（`src/` 56 个 + 配置文件）头注释至 v5.2.25（用户授权一次性对齐，牺牲"未改文件禁止批量刷写"规则换取一致性）。
- 同步全局展示位：`package.json`/`metadata.json`/`README`/`README_EN`/11 语言 `footer.copyright`/openspec 文档头注释至 v5.2.25。

## [5.2.24] - 同步 openspec 与 i18n 文档版本戳
### Docs
- 同步 openspec 文档版本戳 v5.2.22 → v5.2.24：`index.md`、`01-overview.md`、`02-architecture.md`、`03-development.md`、`04-api-reference.md`、`05-deployment.md`、`06-testing.md`、`coding-standards.md`、`commit-template.md`、`AGENTS.md`、`alignment-checklist.md`。
- 同步 11 个语言翻译文件 `footer.copyright` 与文件头注释 v5.2.23 → v5.2.24。
- 同步 `README.md` / `README_EN.md` 标题与页脚版本戳 v5.2.23 → v5.2.24。
- 同步全局单一来源 `package.json` / `metadata.json` 至 v5.2.24。

## [5.2.23] - 修正 i18n 页脚版本脱节
### Fix
- 修正全部 11 语言翻译文件 `footer.copyright` 版本号脱节（v5.2.21/v5.2.22 两次提交漏同步，停留在 v5.2.20），统一至 v5.2.23。
- 同步全局版本展示位：`package.json`/`metadata.json` version、`README`/`README_EN` 标题与页脚至 v5.2.23；更新 11 个 i18n 文件头注释至 v5.2.23。

## [5.2.22] - 全面同步项目文档
### Docs
- README.md / README_EN.md：标题与页脚版本戳 v5.2.20 → v5.2.22；补充 pnpm 强制约束说明与常用脚本表（lint/test/format）；英文 Core Pages 移除已删除的「Etymology & Culture / Adaptive Learning」描述。
- openspec/03-development.md：系统要求 Node.js `>= 24.5.0` → `>= 24.11.0`；安装与命令由 npm 改为 pnpm；新增 Vitest / Prettier 脚本与 only-allow 强制约束说明。
- openspec/01-overview.md：版本 v5.2.11 → v5.2.22；Node 要求对齐；核心功能移除「自适应学习 / 词源与文化」与代码实际一致；技术栈表移除 Vite 误述并补 pnpm/Vitest/Prettier 与实际版本；目录树去 `/workspace` 前缀、修正 next.config.mjs、package-lock.json → pnpm-lock.yaml、补全 hooks/components 子目录。
- openspec/index.md / commit-template.md / 04-api-reference.md / coding-standards.md：版本戳 v5.2.11 → v5.2.22；coding-standards lint 命令改 pnpm。
- openspec/alignment-checklist.md：文档快照表版本戳统一至 v5.2.22。
- prototype/PROJECT_STRUCTURE.md：`.nvmrc` 注释版本 `>= 24.5.0` → `>= 24.11.0`。

### Chore
- 同步 package.json、metadata.json 至 v5.2.22。

## [5.2.21] - 继续拆分书写画布组件
### Refactor
- 进一步拆分 `writing-canvas.tsx`（194 行）：将进度标签子组件 `ProgressLabel` 与样式常量 `PROGRESS_LABEL_WRAPPER_CLASS` / `PROGRESS_LABEL_BADGE_CLASS` 抽离至新建 `writing-canvas-parts.tsx`，主文件仅保留状态管理与事件编排。
- 收敛 `progressLabel` 类型为非空字符串，修复 `hasGuidance` 渲染分支的 TS2322 类型错误。

## [5.2.20] - 修正版本展示位脱节与拆分画布组件
### Fix / Docs
- 修正全部 11 语言 `footer.copyright` 版本号脱节（10 语言停留在 v5.2.11、en 停留在 v5.2.17），统一至 v5.2.20。
- 修正 `metadata.json` name/description 与 `README`/`README_EN` 标题、页脚版本号脱节（v5.2.18 → v5.2.20）。
- 修正 `README`/`README_EN` 安装说明：包管理器由 npm 改为强制 pnpm，Node 版本由 >=24.5.0 改为 >=24.11.0（对齐 engines 与 only-allow 约束）。
- 更新 `next.config.mjs` 头注释至 v5.2.20（被 CSP/GA 改动但未同步）。

### Refactor
- 拆分超 200 行 `writing-canvas.tsx`（230 → 200 行内）：引导动画帧循环抽至 `writing-canvas-animation.ts`，跟写判定抽至 `writing-canvas-utils.ts` 的 `judgeUserStroke`，主组件仅保留状态与事件编排。

## [5.2.19] - 统一样式与补充测试/工具链
### Style
- 统一 Tailwind 渐变类名为 v4 新语法 `bg-linear-to-*`（此前 `practice/page.tsx`、`page.tsx`、多个组件混用 v3 旧别名 `bg-gradient-to-*`，二者在 v4 均有效但风格不一）。

### Test / Chore
- 新增 `vitest.config.ts` 及 `package.json` 脚本 `test` / `test:watch` / `format`，引入 `vitest@^3.2.4`。
- 新增核心纯逻辑单测：`src/lib/__tests__/characters.test.ts`（12 字数据完整性、必填字段、translationKey 合法性）、`i18n.test.ts`（11 语言叶子键与 en 完全一致）、`stroke-order.test.ts`（笔顺 path/medians 非空且数量一致）。
- 新增 `.prettierrc.json` / `.prettierignore`，落实 Prettier 代码风格门禁。
- 版本号同步至 v5.2.19：package.json、metadata.json、本次改动文件头注释、CHANGELOG 本小节。

## [5.2.18] - 完善原型设计
### Docs / Prototype
- 新增 `prototype/wireframes.html`：组件库规范，含基础组件（Button / Input / Badge）、复合组件（Card / Form / Switch / Tabs / Dialog）、业务组件（FeatureCard / StatsCard / EmptyState / Toast / NavLink）与组件使用规则（间距 / 状态 / 无障碍 / 正反例）。
- 新增 `prototype/learn.html`：学习页高保真原型——汉字网格、筛选搜索、详情弹窗（笔顺/词语/字义 Tab 切换）、主题切换，真实汉字数据。
- 新增 `prototype/practice.html`：练习页高保真原型——选择题（即时反馈 + 进度条）、书写练习（笔顺描红占位）、测验完成汇总。
- 新增 `prototype/progress.html`：进度页高保真原型——统计卡、5 周练习热力图、分类掌握度、最近活动流。
- 新增 `prototype/DESIGN_SPEC.md`：原型设计规范文档，覆盖设计系统（色彩/字体/间距布局/图标/动效）、组件库、交互标准（模式库/反馈/错误处理/空状态）。
- 所有原型文件 Design Token 与 `globals.css @theme` / `07-design-prototype.md` 单一来源对齐（东方水墨·朱砂红）。

### Chore
- 版本号同步至 v5.2.18：package.json、metadata.json、README/README_EN 标题与页脚、新增文件头注释、CHANGELOG 本小节。

## [5.2.16] - 完善 Community Health Files
### Docs / Chore
- 在 `.github/` 新增仓库治理与社区健康文件：行为准则 `CODE_OF_CONDUCT.md`、安全政策 `SECURITY.md`、支持指引 `SUPPORT.md`、赞助配置 `FUNDING.yml`、Issue 模板（`bug_report.yml` / `feature_request.yml` / `config.yml`）、Pull Request 模板 `PULL_REQUEST_TEMPLATE.md`。
- 所有 Health Files 统一遵循 Contributor Covenant v2.1 与项目既有协作规范（Angular 提交规范、SemVer 版本管理、200 行拆分等），未创建 `.github/readme.md` 以避免与根 README 重复。

### Feature / Fix
- `writing-canvas.tsx` 落实 `practice.writingDesc`「clear stroke-order guidance」承诺：全部笔画播放完成后再次点击画布，自动重置并从第一笔重新引导，而非此前画满后点击无反应。
- 笔顺进度标签国际化：底部「笔顺 X / Y」硬编码中文改为 `t('learn.strokeOrder')` + 已完成/总数，消除未走 i18n 的遗留。
- 版本展示位对齐：en.ts `footer.copyright`、README/README_EN 标题、character-detail/stroke-order-demo/writing-dialog 头注释统一至 v5.2.16（此前 en.ts 页脚与部分头注释滞后于真实 HEAD v5.2.16）。

## [5.2.17] - 书写描红准确度反馈
### Feature
- `writing-canvas.tsx` 新增「跟写描红」模式：引导动画播完某一笔后，用户可沿笔形描摹；松手时对该笔做贴合度判定，并累加整体均值回传。
- 新增 `scoreStroke`/`distToSegment`（`writing-canvas-utils.ts`）：基于 `Path2D.isPointInStroke` 容差判定，路径不可用时回退中位线折线距离，零外部依赖。
- `writing-dialog.tsx` 接入 `onAccuracyChange`，练习后展示「书写准确度 X%」（复用 `practice.accuracy` 键，无新增 i18n 键）。

### Chore
- 版本号同步至 v5.2.17：package.json、metadata.json、README/README_EN 标题与页脚、en.ts `footer.copyright`、被改文件头注释。

### Docs / Fix（原型）
- `prototype.html` 头注释版本号 v5.2.12 → v5.2.17，对齐真实 HEAD（此前原型滞后于代码 5 个小版本）。
- 补齐书写弹窗「笔顺引导演示」：点击画布逐笔点亮进度点并叠加当前笔示意轨迹，全部走完后 toast 模拟准确度，使 `practice.write.desc` 的 "stroke-order guidance" 承诺在原型中被演示兑现（真实代码由 `writing-canvas.tsx` 的 `scoreStroke` 实现，原型用轻量演示替代，未内联真实笔顺 path 数据）。
- 已知歧义（非 bug）：规范 `07-design-prototype.md` §4.1 称揭示态类为 `.revealed`，原型实际用 `.is-visible`（CSS 与 JS 一致），文档待统一。
- 收尾：已将 `07-design-prototype.md` §4.1 揭示态类名由 `.revealed` 统一为 `.is-visible`，与真实原型实现（CSS `.reveal.is-visible` + JS `classList.add('is-visible')`）完全一致，消除文档歧义。

## [5.2.15] - 学习页补实现笔顺展示
### Feature
- 新增 `src/components/learn/stroke-order-demo.tsx`：学习页笔顺演示组件，用 SVG 渲染汉字笔画（复用 `stroke-order-data` 的 Hanzi Writer 标准 path），点击「显示笔顺」逐笔播放书写动画（当前笔高亮朱砂红、已完成笔实线、未写笔浅灰），底部显示笔顺进度圆点，支持清除重置；无数据时回退灰字占位。
- `character-detail.tsx` 笔顺区由静态灰字 + 圆点升级为可交互 `StrokeOrderDemo`，兑现 `learn.strokeOrder`/`showStrokeOrder` 文案承诺。
- 版本号同步至 v5.2.15：package.json、metadata.json、README/README_EN、en.ts 头注释与 `footer.copyright`、本次改动文件头（character-detail、stroke-order-demo）、CHANGELOG 本小节。

## [5.2.14] - 清理冗余文件与冗余代码
### Refactor / Cleanup
- 删除 19 个未使用 shadcn `ui` 组件（accordion/avatar/card/command/dropdown-menu×4/input-group/input/textarea/label/pagination/select/separator/sheet/skeleton/slider/switch），保留实际在用的 button/dialog/tooltip/badge。
- 删除零引用死代码：`src/hooks/use-is-dark.ts`、`src/components/empty-state.tsx`。
- 移除冗余依赖：`hanzi-writer-data`（数据已内联至 stroke-order-data.ts，无实际 import）、`cmdk`（仅被未使用的 command.tsx 引用）、`eslint-plugin-react`、`globals`（eslint.config.js 未使用）。
- 设计产物移入 `prototype/`：`prototypes/character-detail.html` → `prototype/character-detail.html`；`docs/` 三份归档报告（OPTIMIZATION_SUMMARY/PROJECT_STRUCTURE/UI_UX_REVIEW）移入 `prototype/`，更新 PROJECT_STRUCTURE 目录树与引用。
- 同步版本号至 v5.2.14：package.json、metadata.json、README/README_EN、en.ts 头注释与 `footer.copyright`、本次改动文件头（character-detail、PROJECT_STRUCTURE）、CHANGELOG 本小节。

## [5.2.13] - 书写练习补实现笔顺引导动画
### Feature
- 引入 `hanzi-writer-data`（npm 本地包，构建时打包、离线可用），内联 12 个练习汉字（一/二/三/人/大/小/口/日/月/山/水/火）的标准笔画 SVG path 与中位线数据至 `src/lib/stroke-order-data.ts`。
- `WritingCanvas` 补实现"clear stroke-order guidance"：提供笔顺数据时，点击画布逐笔播放书写动画（沿中位线朱砂红描线，已完成笔浅色虚线轮廓），底部显示笔顺进度；无数据时回退原有淡字底图 + 自由书写。
- `WritingDialog` 从 `stroke-order-data` 查询当前字符笔画数据传入画布，兑现 `practice.writingDesc` 文案承诺。
- `character-types.ts` 新增 `StrokeOrderData` 接口。
- 拆分：`writing-canvas.tsx` 绘制工具函数抽离至新文件 `writing-canvas-utils.ts`（scale/parsePath/drawHint/drawMedianStroke/resolve 函数），主文件由 254 行降至约 167 行，符合单文件 ≤200 行规则。
- 同步版本号至 v5.2.13：package.json（新增 hanzi-writer-data 依赖 + version）、metadata.json、README/README_EN、en.ts 头注释与 `footer.copyright`、本次改动文件头（character-types、writing-canvas、writing-dialog）、CHANGELOG 本小节。

## [5.2.12] - 高保真原型打磨（prototype.html）
### Design / Prototype
- 修复 `src/components/mobile-nav.tsx` 移动抽屉硬编码版本 `HanziMaster v5.2.1` → `v5.2.12`，文件头注释 `v5.2.6` → `v5.2.12`，消除与全局版本（en.ts/package.json/metadata.json/README/README_EN）脱节。
- 暗色模式宣纸噪点纹理修复：原 `#2d2d2d`@0.4+soft-light 在近黑背景不可见，改为 `#ffffff`@0.06+overlay 混合，暗色下恢复宣纸质感。
- 导航 active 态补齐规范要求的「底部圆点」：`nav-links a.active::after` 增加真实样式（5px 朱砂红圆点），`.nav-links a` 加 `position:relative` 与底部 padding。
- 滚动揭示动画落地：新增 `.reveal`/`.is-visible` 类，IntersectionObserver 对 `.feature`/`.section-head`/`.stat`/`.progress-card` 生效（原 observer 仅设 style 未 observe，规范 §4.1 长期未实现）。
- 书写练习文案对齐：详情页/卡片 `practice.write.desc` 由 "real-time feedback" 降级为 "stroke-order guidance"，消除原型虚假承诺（grill-me 决策：不引入外部笔顺库）。
- 周进度「今日」态语义修正：今天(index4)改为未完成 pending + ring 高亮，不再既 done 又 today 造成混淆。
- 写画布弹窗新增关闭按钮 `#writeClose`（与 quizModal 对称），删除 JS 死代码防御性绑定。
- 语言菜单诚实化处理：保留 en/zh-CN/ja/es 完整翻译子集并加注释，避免「列出 11 种却 7 种回退英文」的虚假完整性。
- badge 对比度提升：`--muted-foreground` → `--foreground`，满足 WCAG AA 小字阈值。
- 同步版本号至 v5.2.12：package.json、metadata.json、README/README_EN、en.ts 头注释与 `footer.copyright`、prototype.html 头注、CHANGELOG 本小节。

## [5.2.11] - 代码审查问题修复与规范对齐
### Code Quality
- `prototypes/character-detail.html` 修正：`<html lang>` 由 en 改为 zh-CN；三处渲染函数重复的 `id="char-study-card"` 改为语义化唯一 id（`-scroll`/`-flashcard`/`-atelier`）；内联色值 `#fff` 替换为 `--primary-foreground` token；移除未使用的 `--indigo-*` 色阶（globals.css 单一来源中无此 token）。
- 补全 `openspec/02-architecture.md`、`openspec/05-deployment.md` 缺失的文档版本戳，使 `alignment-checklist.md` 快照表 §13.1 的 v5.2.11 标注与实际文件一致（原两文件无版本戳，快照表表述失实）。
- 同步版本号至 v5.2.11：package.json、metadata.json、README/README_EN、11 语言 i18n `footer.copyright` 与头注释、openspec 各文档版本戳、CHANGELOG 新增小节。

## [5.2.10] - 文档规范审查与一致性修复
### Documentation
- 统一全部 openspec 文档版本戳至 v5.2.10：index.md、01-overview.md、06-testing.md、ui-ux-review-report.md、03-development.md、coding-standards.md、alignment-checklist.md（含内部快照表 §8/§11/§13 同步）。
- `prototype/prototype.html` 头注同步至 v5.2.10；`prototypes/character-detail.html` 原为 v5.2.10（超前），本次统一后恰好对齐。
- 修正 `openspec/03-development.md` §3.6 与 `04-api-reference.md` §7.3 的设计令牌：主色 `#c0392b → #c53d43`、辅助色 `#3f51b5 → #4f46e5`、primary-dark/foreground 对齐 globals.css。
- 补全 `openspec/project.md`（原为空白占位模板）为实际项目上下文；精简 `openspec/AGENTS.md` 为项目实际协作约定（本仓库未接入 openspec CLI）。
- `README/README_EN` 移除死代码引用 `use-quiz`（v5.2.1 已删除）；`docs/PROJECT_STRUCTURE.md` 修复 `prototype.html` 断链（指向 `prototype/prototype.html`）。
- `docs/OPTIMIZATION_SUMMARY.md` 标注历史归档，更新已解决的「剩余问题」结论。
- 同步版本号至 v5.2.10：package.json、metadata.json、README/README_EN、11 语言 i18n `footer.copyright` 与头注释。

## [5.2.9] - 代码清理与规范对齐
### Code Quality
- 删除零引用的死代码组件 `src/components/ui/tabs.tsx`（`Tabs`/`TabsList`/`TabsTrigger`/`TabsContent` 全项目无任何消费方）。
- 移除 `package.json` 中未使用的死依赖 `@google/generative-ai`，与「应用无 AI 后端」事实及 openspec 规范保持一致。
- 修复 `src/components/practice/writing-canvas.tsx` 画布 `aria-label` 汉字重复的可用性问题（`${character} ${character} 书写练习画布` → `${character} 书写练习画布`）。
- `src/components/layout-client.tsx` 的 `header`/`footer` 补充语义化 id（`site-header`/`site-footer`），便于调试定位与可访问性锚点。
- 同步版本号至 v5.2.9：package.json、metadata.json、README/README_EN、11 语言 i18n `footer.copyright`，以及本次实际改动文件头（practice/page、writing-canvas、layout-client、en.ts）。未改动文件头注释按规则保持不变。

## [5.2.8] - GA 仅生产环境上报
### Feature
- `src/components/google-analytics.tsx` 新增 `ENABLE_ANALYTICS` 开关：`process.env.NODE_ENV === 'production'` 时才注入 gtag.js，开发/预览/构建期不再向 GA 发送数据，避免污染统计。
- 全站版本号统一至 v5.2.8（package.json、metadata.json）。

## [5.2.7] - 接入 Google Analytics（G-TZG68T8J31）
### Feature
- 新增 `src/components/google-analytics.tsx`，通过 `next/script` 在 `<head>` 注入 gtag.js 并初始化衡量 ID `G-TZG68T8J31`。
- `src/app/layout.tsx` 在 `<head>` 渲染 `GoogleAnalytics` 组件，全局收集页面访问数据。
- `next.config.mjs` CSP 放行 `googletagmanager.com` / `google-analytics.com` 的 script 与 connect 来源，确保严格 CSP 下脚本可加载。
- 全站版本号统一至 v5.2.7（package.json、metadata.json）。

## [5.2.6] - 适配腾讯云 EdgeOne Pages（Node 24.11.0）
### Chore
- 新增 `edgeone.json` 声明 EO Pages 部署配置（框架 nextjs、构建命令、Node 24.11.0 运行时、静态资源长缓存头），替代 Vercel 专用的 `vercel.json` 缓存策略。
- `.nvmrc` 精确匹配 EO Pages 运行时：`24.5.0` → `24.11.0`，避免本地/CI 与部署运行时版本漂移。
- `package.json` `engines.node` 收紧至 `>=24.11.0`，与 EO Pages 运行时对齐。
- 全站版本号统一至 v5.2.6。

## [5.2.5] - 编译修复与规范对齐
### Bug Fixes
- 修复 11 个 i18n 翻译文件 `writingDesc` 行尾缺失逗号导致的 TS1005 编译失败（含 fr.ts 未转义单引号 `l'écriture`）；项目此前完全无法编译构建。
- `src/app/layout.tsx` metadata 移除失实的 "AI-Powered" 标题与 'AI' keyword，改为真实功能描述（笔顺练习、自适应测验）。
- `next.config.mjs` 生产 CSP `connect-src` 移除残留的 `generativelanguage.googleapis.com` 白名单。

### Code Quality
- `src/lib/storage.ts` 移除 `console.warn`，localStorage 写入异常改为静默失败以符合编码规范（无 console.*）。
- 为关键 DOM 容器补充语义化 id（home-page/hero-section/features-section/learn-page/practice-page/character-grid/character-detail/writing-canvas/weekly-progress/practice-options/stats-card/quiz-dialog/theme-toggle/locale-toggle/mobile-nav/toast-container），便于调试定位与可访问性。
- 全站版本号统一至 v5.2.5（package.json、metadata.json、README/README_EN、openspec 文档头注释、源文件头注释）。

## [5.2.4] - 规范与代码一致性审查修复
### Documentation
- 同步全部版本呈现位至 v5.2.4：package.json、metadata.json、README/README_EN 标题与页脚、prototype.html 头注、openspec 文档版本戳（01-overview/index/03/04/06/alignment-checklist/coding-standards/ui-ux-review-report）。
- `openspec/04-api-reference.md` 修复严重脱节：主题色由过时 emerald `#10b981` 更正为朱砂红 `--primary #c0392b` / 靛蓝 `--accent #3f51b5`；字体表补 `--font-display`(Playfair Display)/`--font-heading`；暗色模式由 `dark:` 前缀更正为 `.dark` 类；CSS 变量名 `--primary` 对齐 globals.css；翻译对象结构 §1.5 对齐代码实际键（home/practice 节点）；NavLink 活跃高亮色由绿色更正为朱砂红。
- `openspec/06-testing.md` 修正误导：明确项目当前尚未接入自动化测试框架（无 jest 依赖、无 test 脚本），补充 §10 测试基础设施接入蓝图，避免开发者误跑 `npm test`。
- `openspec/03-development.md` 暗色模式规范对齐 `.dark` 类方案并补充设计令牌；版本同步位置清单补全 metadata/README/prototype/展示位。
- `openspec/alignment-checklist.md` 头版本同步，保留历史快照表。

### Code Quality
- `src/app/learn/page.tsx` Tailwind 4 规范：`:bg-gradient-to-b` → `bg-linear-to-b`。
- `src/app/page.tsx` 头注释版本戳同步至 v5.2.4。

## [5.2.3] - 下架 AI 虚假声明与健壮性修正
### Bug Fixes
- 下架全站「AI 驱动 / Gemini 实时反馈」虚假声明：README/README_EN、metadata.json keywords、11 语言 i18n 文案、proxy.ts 生产 CSP 的 Gemini 域名白名单，均改为与代码行为一致的真实功能描述（笔顺指引、结构提示、引导式练习）。
- 移除 `.env.example` 的 `GEMINI_API_KEY` 模板与 README「配置 AI」段落。

### Code Quality
- `src/app/learn/page.tsx` 移除内联 `speak` 实现，统一使用 `usePronunciation` hook。
- `src/hooks/use-progress.ts` 新增 `validateProgress` 运行时 schema 校验，过滤被篡改/旧版 localStorage 数据导致的非法字段。
- `src/components/practice/writing-canvas.tsx` 画布补充 `role="img"` 与动态 `aria-label`，改善无障碍。
- 删除 3 份基于旧架构（Next.js 15 / `next.config.js` / `responsecsp` 等）的失实安全审查报告；`code-review-report.md` 追加第三轮审查结论。

## [5.2.2] - 文档完善与一致性修正
### Documentation
- 中英文 README 结构对齐：中文补全「环境要求表格」「环境变量表格」「生产构建」「项目结构」「开发指南」章节；英文 Features/Core Pages 与实际功能对齐（移除偏离的 Adaptive Learning / Etymology & Culture 描述）。
- 新增 `CONTRIBUTING.md` 与 `CONTRIBUTING_EN.md` 贡献指南（开发环境、工作流、提交规范、版本管理、代码规范摘要）。
- 更新 `docs/PROJECT_STRUCTURE.md` 目录树：修正路径前缀、补全 `src/hooks`、`src/proxy.ts`、`components/learn|practice|ui` 子目录，原型位置改为 `prototype/`，同步文件统计与日期。
- 修正 `openspec/03-development.md` Node.js 版本要求 `>= 20.11.0` → `>= 24.5.0`，与 package.json / .nvmrc 一致。

### Docs & Versioning
- 同步 package.json、metadata.json 至 v5.2.2；README/README_EN 版本戳更新至 v5.2.2。

## [5.2.1] - i18n 类型安全与死代码清理
### Bug Fixes
- 修复 `practice/writing-dialog.tsx` 使用不存在的 i18n 键 `practice.writeTitle` / `practice.writeDesc`（应为 `practice.writingTitle` / `practice.writingDesc`），此前会渲染原始键名而非译文。

### Internationalization
- 为 `t()` 引入 `TranslationKey` 点分键联合类型（递归生成 `en.ts` 全部叶子键路径），约束 `locale-provider` 及所有键转发组件（feature-card/empty-state/stats-card/practice-assets/character-types/mobile-nav），在编译期拦截错误键名，防止回归。

### Code Quality
- 删除未引用的死代码 `hooks/use-quiz.ts`（其逻辑已在 learn/practice 页面内联实现）。
- 移除 `lib/storage.ts` 中未被使用的 `safeRemoveItem`。

### Docs & Versioning
- 同步全部文件头、package.json、metadata.json、README、README_EN、openspec 至 v5.2.1。

## [5.2.0] - Functional Completeness & Robustness
### Bug Fixes
- 修复 `learn/page.tsx` 答对后自动关闭弹窗的 `setTimeout` 未清理问题：用户提前关闭或路由切换后定时器仍触发，导致操作已卸载组件/关闭错误弹窗。改用 `useRef` 持有句柄并在关闭与卸载时清理。

### Functional Completeness
- 接通 `useProgress` 进度系统：书写练习调用 `markLearned`、拼音测验调用 `recordQuizResult`，结果持久化至 localStorage。
- `weekly-progress.tsx` 改为接收真实进度数据（已学字数/连胜/准确率/周活动），移除硬编码假数据，周网格按真实活动显示勾选并对今日高亮。

### Consistency
- 还原 3 处 `rounded-4xl`（按设计原型 §2.4/§8.4 合法，32px 大卡片圆角）以对齐原型规范（此前误改为 rounded-3xl）。
- 精简 `use-progress.ts` 未使用导出（`isLearned`/`getLearnedCharacters`/`learnedCharacterIds`）。

### Internationalization
- 校验 11 种语言翻译键与 `en.ts` 完全对齐（166 个键，无缺失/多余）。

### Docs & Versioning
- 同步全部文件头、package.json、metadata.json、README、README_EN 至 v5.2.1。
- 更新 README 说明进度系统已接通。

## [5.1.0] - Code Review & Robustness Hardening
### Code Review & Cleanup
- 删除未被引用且与原型规范偏离（米字格网格）的死代码 `hooks/use-canvas.ts`。
- 将 `components/practice/writing-dialog.tsx`（201 行）拆分为 `writing-canvas.tsx` 子模块，消除超 200 行文件。
- `writing-canvas.tsx` 改用指针事件（Pointer Events）+ `touch-none`，统一鼠标/触控/触控笔输入，避免绘制时页面滚动。

### Robustness
- `hooks/use-progress.ts` 的连胜、周活动与今日标记改用本地时区日期，修复 UTC 偏移导致的跨零点判定错误。

### Consistency
- 同步全部文件头、package.json、metadata.json、README 与 openspec 版本戳至 v5.1.0。
- 更新 README/README_EN 项目结构说明，对齐实际模块化架构。

## [5.0.0] - 东方水墨·朱砂红 Design System & Architecture Alignment
### Design System
- Replaced Apple-HIG-inspired theme with 东方水墨·朱砂红 design system (ink/vermilion/indigo color scales).
- Adopted fonts: Space Grotesk (sans), Playfair Display (display), Noto Serif SC (serif), JetBrains Mono (mono).
- Removed all hardcoded color values; single source of truth via Tailwind CSS `@theme` tokens.
- Eliminated arbitrary radius (`rounded-[Npx]`) and `transition-all` usages across UI components.

### Internationalization
- Audited all 11 language translation files; keys are mutually consistent.
- Added missing translation keys (common/location/learn/practice) used by the code.
- Fixed quiz result labels to use existing `practice.correct` / `practice.wrong` keys.

### Architecture & Modularization
- Split all source files exceeding 200 lines into focused modules:
  - `lib/characters.ts` → `character-types.ts` + `characters-part1.ts` + `characters-part2.ts`.
  - `app/learn/page.tsx` → `learn/character-grid.tsx` + `character-detail.tsx` + `quiz-dialog.tsx`.
  - `app/practice/page.tsx` → `practice/*` (options / weekly-progress / writing-dialog / quiz-dialog / assets).
  - `components/ui/dropdown-menu.tsx` → `dropdown-menu-core/items/sub` + barrel.
- Extracted scroll-reveal logic into `hooks/use-scroll-reveal.ts`.

### Quality & Consistency
- Synced all file header versions to v5.0.0.
- Synced package.json, metadata.json versions to 5.0.0.
- Updated README/README_EN to reflect current design system, fonts, and Next.js 16 stack.

### Prototype & Spec Best-Practice Alignment
- `prototype/prototype.html`: removed all hardcoded component colors (`#fff` / scrim `rgba`) → design tokens (`--primary-foreground` / `--scrim`); derived `--primary-dark` from `--primary` via `color-mix` (single source).
- `prototype/prototype.html`: button radius aligned to spec token `--radius-md` (was pill `999px`).
- `prototype/prototype.html`: Canvas writing now reads `--foreground` token instead of hardcoded hex; removed dead code in `goView`.
- `prototype/prototype.html`: added `--font-heading` / `--scrim` tokens; skip-link now translated via `common.skipToContent` (en/zh-CN/ja/es).
- `openspec/01-overview.md`: bumped to v5.0.0; corrected Apple-HIG → 东方水墨·朱砂红, Next.js 15 → 16, fonts Inter/Noto Sans SC → Space Grotesk/Playfair Display/Noto Serif SC/JetBrains Mono.
- `openspec/02-architecture.md`: Next.js 15 → 16.
- `openspec/04-api-reference.md`: font table `--font-sans` Inter → Space Grotesk; `--font-hanzi` Noto Sans SC → `--font-serif` Noto Serif SC.
- `openspec/index.md`: UI prototype description Apple 风格 v4.0 → 东方水墨·朱砂红 v5.0; doc version v3.0.0 → v5.0.0.
- `openspec/alignment-checklist.md`: fixed stale v3.0.0 version stamps (package.json, 01/02/04/index) → v5.0.0.

### Source Code Token & Best-Practice Audit
- `src/app/globals.css`: `.skip-to-content` hardcoded `white`/`8px` → `var(--color-primary-foreground)` / `var(--radius-md)`; `.glass` hardcoded `rgba(255,255,255,0.85)` / `rgba(13,13,13,0.85)` → `color-mix(in srgb, var(--color-card|--color-background) …)` (single source).
- `src/components/practice/writing-dialog.tsx`: Canvas hint now reads `--color-foreground` / `--font-serif` tokens instead of hardcoded `#1a1a1a` / `rgba(26,26,26,0.08)` / `serif`.
- `src/hooks/use-canvas.ts`: replaced the entire hardcoded `canvasColors` palette with `readCanvasColors()` that resolves from design tokens at runtime (bg/foreground/border via `color-mix`), theme-aware, no hardcoded hex/rgba.
- Tokenized all hardcoded surface colors: `bg-white`/`bg-white/N` → `bg-card`/`bg-card/N` across page, cards, dialogs, sheet, select, dropdown, input, and practice/learn components.
- Tokenized all hardcoded text-on-brand colors: `text-white` → `text-primary-foreground` on vermilion buttons/badges/seals; `bg-red-500` + `text-white` → `bg-destructive` + `text-destructive-foreground` (quiz/button/badge/input invalid state); `bg-black/10` scrims → `bg-ink-900/10`; toast hover `bg-black/5`/`bg-white/10` → `bg-ink-900/5`/`bg-ink-100/10`; tooltip `text-white` → `text-ink-50`.
- `src/components/ui/slider.tsx` thumb `bg-white` intentionally retained (always-light control thumb; documented exception).

## [2.2.1] - UI/UX Professional Review & Optimization (Complete)
### Theme System
- Added 3-state theme toggle: light → dark → system (previously lost system mode after manual toggle)
- Added hover tooltip showing current theme mode

### Accessibility
- Locale dropdown: added `aria-expanded`, `aria-haspopup`, `role="listbox"`, `role="option"`, `aria-selected`
- Locale dropdown: added keyboard navigation (Arrow keys, Escape to close)
- Locale dropdown: added `max-h-[70vh]` scroll for overflow on small screens
- Mobile drawer: removed duplicate theme/locale toggles (already in header)
- Mobile drawer: removed non-functional "Sign In" button

### Visual & Layout
- Fixed Home page CTA buttons: "Start Learning" → `/learn`, "Explore Library" → `/practice` (previously both `/learn`)
- Status badge text changed to "AI-Powered Learning" (was misusing heroTitle translation)
- Hero heading: reduced max font size from `text-7xl` to `text-6xl` for better proportion
- Mobile nav: removed emoji icons (🏠📖✏️) for professional consistency
- Practice page: unified responsive padding to `px-4 sm:px-6` (was fixed `px-6`)
- Practice page: added `sm:grid-cols-2` breakpoint for tablet optimization
- Weekly progress grid: responsive sizing with `gap-1 sm:gap-3 lg:gap-4`
- Weekly progress day cells: `minHeight: 72` for touch-friendly tapping
- Practice cards: added `active:scale-[0.98]` press feedback
- Stats cards: consistent responsive sizing (`text-3xl sm:text-4xl`)

### Interaction
- Learn page: re-clicking selected character no longer de-selects (was confusing UX)
- Learn page: added `grid-cols-2 xs:grid-cols-3` for very small screens
- Added `key={pathname}` to `<main>` for page transition animation via `animate-fade-in-up`

### Performance
- Added `font-display: swap` CSS declarations for Inter and Noto Sans SC fonts
- Added `will-change: background-position` to skeleton loading animation
- Created `container-page` utility class for consistent page containers
- Footer: removed dead "About" and "Contact" `#` links
- Desktop header: removed non-functional "Sign In" button
- Dark mode: improved footer divider contrast (`border-slate-600/60`)
- Dark mode: focus ring uses brighter `#34d399` emerald tint

### Code Quality
- Removed `as any` type assertion from locale-toggle (proper `Locale` type import)
- Updated version string to v2.2.1 throughout

### Learn Page
- Added character grid loading skeleton with shimmer animation (12 placeholder cards)
- Skeleton uses `role="status"` and `sr-only` for accessibility

### Practice Page
- Fixed re-clicking selected mode no longer de-selects (anti-pattern fix)
- Added selected card background fill and subtle ring for better visual feedback
- Card backgrounds change to tinted color when selected (emerald/blue/purple)

### Documentation
- Added `UI_UX_REVIEW.md` - comprehensive professional UI/UX audit report

### Bug Fixes (Round 3 - Final)
- Fixed `@tailwindcss/vite` → `@tailwindcss/postcss` (Vite plugin incompatible with Next.js)
- Fixed deprecated `images.domains` → `images.remotePatterns` in next.config.js
- Synced all file header versions to v2.2.1 (11 source files + 11 translation files)
- Synced package.json version to 2.2.1
- Fixed all translation footer copyright versions to v2.2.1

### Code Quality (Round 3)
- Removed `any` type from `getNestedValue()` → typed as `Translations`
- Removed `any` type from `getIcon()` → typed as `Record<string, string>`
- Removed dead `common.signIn` translation key from all 11 language files
- Added `common.theme.*` translations (light/dark/system) for all 11 languages
- Theme toggle tooltip now uses i18n translation instead of hardcoded English

### Learn Page
- Removed 300ms fake loading simulation (was decorative, no real data fetching)
- Page now renders instantly with character grid

## [2.2.0]
- Added complete i18n internationalization support with 11 languages: English, Simplified Chinese, Traditional Chinese, Spanish, Arabic, French, Portuguese (Brazil), German, Japanese, Korean, and Russian.
- Created I18nService with automatic browser language detection and localStorage persistence.
- Added LocaleToggle component for language switching.
- Updated all components (App, Home, Learn) to use i18n translations.
- Fixed vite.config.ts with proper version header and path alias.
- Fixed angular.json test configuration with correct styles path.
- Created missing tsconfig.spec.json file.
- Updated all file headers with v2.2.0.
- Updated metadata.json, package.json, and README files.
- Updated CHANGELOG.md with v2.2.0 release notes.

## [2.1.4]
- Fixed CSS comment format (changed from /* */ to // style).
- Added proper file headers to all configuration files (tsconfig, index.html).
- Updated Tailwind theme configuration with --font-hanzi variable.
- Updated .hanzi-font class to use CSS variable.
- Added OpenSpec documentation for project standards.
- Fixed duplicate header in tsconfig.json.
- Updated all version references (v2.1.3 → v2.1.4).

## [2.1.3]
- Added file header comments to all source files with versioning.
- Implemented localStorage theme persistence for dark/light mode.
- Added Noto Sans SC font for better Chinese character display.
- Improved dark mode support across all components (home, learn, app).
- Enhanced Learn page with character selection and detail panel.
- Added proper TypeScript interfaces and function comments.
- Added provideAnimations to app configuration.
- Fixed footer dark mode styling.
- Updated all version references (v2.1.2 → v2.1.3).

## [2.1.2]
- Re-initialized project as a modern Angular 21 application.
- Implemented zoneless change detection for better performance.
- Integrated Tailwind CSS 4.0.0 for styling.
- Added Material Icons for iconography.
- Created responsive hero section with AI-powered learning theme.
- Configured environment variables and global type declarations.
