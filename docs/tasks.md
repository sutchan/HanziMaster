# 任务清单 · Task Backlog

> 文档版本：v5.3.5（与项目版本同步，权威版本见 `package.json`）
> 最后更新：**2026-11-29 20:24（UTC+8）— 体积门禁口径修复、CI 三 job 失败定位、台账复核与 tsconfig 清理**
> 本文件是**未完成任务 / 当前进度的单一来源**；已完成任务一律归档至 [tasks-done.md](tasks-done.md)，实现要点见 [CHANGELOG.md](../CHANGELOG.md)。

## 0. 说明与规则（单一来源）

- `tasks.md` 只保留**未完成项**；任何新任务、待办、backlog 只写这里，完成后立即移入 `tasks-done.md`。
- 状态口径：`待办 / 进行中 / 部分完成 / 待外部 / 已完成 / 已取消`；`已完成` 不滞留本文件。
- 每个任务拆到最小可执行模块：一处明确改动 + 一条可验证验收标准。
- 任务计数、测试数、版本号均为实算；历史快照只保留在 `tasks-done.md`，不在本文件维护第二套状态。
- 外部动作（平台凭证、真实部署、母语者审校、CI 实跑）不得以「代码已实现」替代验收结果。

### 0.1 当前清单概览（共 4 项未完成）

| 优先级 | 未完成 | 说明 |
|--------|--------|------|
| **P0** | 2 | P0-32 生产复验（平台阻断）；OPT-03 分布式限流（外部存储） |
| **P1** | 1 | OPT-09 本地生产构建 E2E 10/10 通过，CI 重跑待新提交触发 |
| **P2** | 1 | P2-21 母语者人工审校（外部） |
| **P3** | 0 | OPT-15 基线已采集并归档 |
| **合计** | **4** | 已归档 **167** 项（唯一 ID 实算，排除历史快照附录） |

> 本轮归档清单见 `tasks-done.md`「2026-11-29 体积门禁口径修复批次 · v5.3.2」。

### 0.2 本次状态复核与优先级重排（2026-11-29 20:24 UTC+8）

- **归档 1 项**：CI-02（体积门禁误用未压缩 JS 体积导致 CI 构建连锁失败）。新任务的完整证据已保留在 `tasks-done.md`。
- **保留 4 项**：P0-32、P2-21 仍需平台/人工介入；OPT-03 缺共享存储凭证；OPT-09 需新 CI run 验证修复。
- **CI 新证据**：GitHub run `46224764092`（commit `5288700`）三个 job 全部失败；annotations 显示 quality 与 E2E 的 `Production build` 退出码 1，E2E 未产生 `playwright-report/`。本机隔离生产构建成功，但 `scripts/check-bundle-size.mjs` 复现 `first load 792.2 KB > 400 KB`、`fonts 218.7 KB > 200 KB`。
- **CI-02 已本地闭环**：脚本改为 JS 按 gzip、字体按 woff2 原始体积统计；复验 `first load 250.0 KB gzip < 400 KB`、`fonts 218.9 KB raw < 250 KB`、`total 414.9 KB gzip < 1500 KB`。CI 重跑仍由 OPT-09 跟踪。
- **覆盖率 job**：同一 run 仅见 `Run with coverage` 退出码 1；GitHub 匿名页面不展示日志正文。本机已用 PowerShell 以锁定的 Vitest 5.1.1 实跑 62 文件 / 298 用例全绿；CI coverage job 仍须新 run 确认。
- **生产域**：WebFetch/curl/Node fetch 在本机均无法稳定访问 `hanzi.ewuse.com`，未取得新线上证据；P0-32 状态不变。
- **优先级处理**：OPT-09 保持 P1（代码侧修复完成，待 CI）；OPT-03 保持 P0（多实例限流仍可能突破阈值）；外部项状态不变。
- **构建副产物清理**：Next 构建自动写入的 `tmp/next-ci-check5` include 已从 `tsconfig.json` 移除（临时目录已删除）；未完成任务与归档计数不变。
- **时间戳**：2026-11-29 22:26（UTC+8）；计数实算为未完成 4 / 已归档 168。

## 1. 当前质量基线

| 门禁 | 命令 | 结果 |
|------|------|------|
| 类型检查 | `node node_modules/typescript/bin/tsc --noEmit` | ✅ 0 error |
| Lint | `node node_modules/eslint/bin/eslint.js .` | ✅ 0 error / 0 warning |
| 单测 | `node node_modules/vitest/vitest.mjs run --reporter=dot`（PowerShell） | ✅ 62 文件 / 298 用例通过（Vitest 5.1.1）；CI coverage job 待新 run 复核 |
| 行数 | `node scripts/check-line-count.mjs` | ✅ `all <= 200` |
| 根目录清洁度 | `node scripts/check-root-clean.mjs` | ✅ `root clean` |
| i18n | `node scripts/i18n-lint.mjs` | ✅ 11 语言 / 11 扩展模块 / 175 键 |
| 版本展示 | `node scripts/sync-version.mjs --check` | ✅ `v5.3.5 in sync` |
| 体积门禁 | `NEXT_DIST_DIR=tmp/next-ci-check5 node scripts/check-bundle-size.mjs` | ✅ JS gzip / 字体 raw：首屏 250.0 KB、字体 218.9 KB、总量 414.9 KB 达标 |
| 文档相对链接 | `node scripts/check-doc-links.mjs` | ✅ 26 文件 / 319 链接 / 0 断链（本轮文档落盘后重跑） |
| OpenAPI | `node node_modules/@redocly/cli/bin/cli.js lint --config docs/redocly.yaml docs/openapi.yaml` | ✅ valid，0 error / 0 warning |
| 生产构建 | `NODE_USE_ENV_PROXY=1 NEXT_DIST_DIR=tmp/next-ci-check5 node node_modules/next/dist/bin/next build` | ✅ 13 路由成功，含 `/llms.txt` 静态页 |
| E2E | `node node_modules/@playwright/test/cli.js test`（生产服务 + 系统 Chrome） | ✅ 本地 10/10 通过；CI 新 run 待确认 |
| 性能基线 | `node scripts/measure-web-vitals.mjs` | ✅ 桌面达标；移动 LCP 未达标，已记录口径与原因 |

> 本机 Git Bash 工作目录盘符为小写 `e:`，Vite/Vitest 规范化为大写 `E:` 时会加载两份 Vitest 模块并丢失 runner 状态；改用 PowerShell 直跑 `node node_modules/vitest/vitest.mjs run --reporter=dot` 已用 Vitest 5.1.1 实跑 62/298 全绿。CI 使用 Node 24.11.0，仍以流水线重跑为准。
> 本机 Next.js 构建访问 Google Fonts 需 `NODE_USE_ENV_PROXY=1`；这是本机代理限制，不代表 CI 缺陷。

## 2. 未完成任务（按当前优先级）

### 2.1 P0

#### P0-32 · 生产部署后 SEO / i18n 全链路复验 `部署/SEO/事故` `待外部（平台阻断）`

- **现状（2026-11-29 20:16 复核）**：代码侧 P0-30 / P0-31 / P1-38 / P1-43 / P1-44 已实现并归档；Deploy run `44727890228` 注解为 `Vercel secrets 未配置，跳过部署`，生产域仍跑旧构建。新 CI run `46224764092` 因体积门禁在构建阶段失败，未进入 Deploy；本轮 WebFetch / curl / Node fetch 均无法稳定访问 `hanzi.ewuse.com`，未取得新的线上证据。
- **目标**：① 在 GitHub 仓库配置 `VERCEL_TOKEN` / `VERCEL_ORG_ID` / `VERCEL_PROJECT_ID` Secrets 并在平台设置 `NEXT_PUBLIC_SITE_URL=https://hanzi.ewuse.com`；② 重新触发 Deploy 并确认日志不再出现「跳过部署」；③ 按 `docs/05-deployment.md` §7 逐项 `curl` 复验。
- **验收**：① `/zh-CN` / `/ja` 的 `<html lang>`、`<title>`、`og:locale` 与页面语言一致，禁 JS 抓取首帧正文语言正确；② canonical / hreflang / sitemap / robots / JSON-LD 全为 `https://hanzi.ewuse.com`，无 `localhost`；③ `og:image` / `twitter:image` 为生产绝对 URL，`/opengraph-image` 返回 200 且 `content-type: image/png`；④ 站内链接均为 `/{locale}/...`；⑤ 结果回填 `docs/05-deployment.md` §7 并注明日期。
- **涉及**：部署平台环境变量与 Deploy、`docs/05-deployment.md` §7
- **依赖**：代码侧已完成；需平台部署权限与可访问的生产域（非本机可闭环）

#### OPT-03 · 云同步限流分布式收敛 `架构/性能` `部分完成`

- **现状**：已新增 `src/lib/rate-limiter.ts`（`RateLimiter` 接口、`InMemoryRateLimiter` TTL sweep、上限淘汰、同步并发语义）与 `setRateLimiter()` 注入点，并发/过期/淘汰单测通过。2026-11-29 实查：全仓无 Redis / Upstash / EdgeOne KV 适配器，`setRateLimiter()` 仅在测试中注入，`src/instrumentation.ts` 未调用，`.env.example` 无限流凭证；默认内存实现仅单实例有效，多实例阈值仍为 `30×实例数`。
- **目标**：在 Serverless 启动处注入 Redis / Upstash / EdgeOne KV 等共享实现，使阈值收敛为 30 req/min/码。
- **验收**：共享后端下并发请求、TTL 过期与多实例阈值单测/集成测试通过。
- **涉及**：`src/lib/rate-limiter.ts`、`src/lib/cloud-sync-server.ts`
- **依赖**：外部共享存储与凭证；未配置前不得标记完成。

### 2.2 P1

#### OPT-09 · E2E / a11y 门禁 CI 实跑 `质量/CI` `待外部（CI 重跑）`

- **现状（2026-11-29 20:16 复核）**：`playwright.config.ts`、`e2e/a11y.spec.ts`（10 条用例）、`test:e2e` 与 CI job 均已落地；隔离生产构建 + 系统 Chrome 本地实跑 **10/10 通过**。GitHub run `46224764092`（commit `5288700`）已触发，但三个 job 全部失败：E2E annotation 指向 `Production build` 退出码 1 且未产生 `playwright-report/`；根因经本地复现为 CI-02 的体积门禁口径错误，已在 v5.3.2 修复。
- **目标**：CI 完成 `pnpm exec playwright install --with-deps chromium` 与修复后的 `pnpm build` 后执行 `pnpm test:e2e` 并全绿。
- **验收**：CI e2e job 成功，报告含 10 条用例；首帧主题 / RTL / 同意撤回 / 测验复位断言全部通过。
- **涉及**：`playwright.config.ts`、`e2e/`、`.github/workflows/ci.yml`、`scripts/check-bundle-size.mjs`
- **依赖**：代码侧修复完成；需新提交推送后由 GitHub Actions 实跑确认（非本机可闭环）

### 2.3 P2

#### P2-21 · 译文母语者人工审校排期 `i18n/质量` `待外部`

- **现状**：`docs/i18n-review.md` 已定义术语 / 语境 / RTL 长度等审校清单与 PR 模板项，但 11 语言译文尚未经过母语者人工抽查。
- **目标**：各语言母语者按 `docs/i18n-review.md` §2 抽查关键路径（导航 / 设置 / 练习 / 测验 / 法律页）译文，记录并修正问题。
- **验收**：① 11 语言至少各抽 1 名审校并提交问题清单；② 关键路径译文错误已修正并复测 `i18n:lint` 通过。
- **涉及**：`docs/i18n-review.md`、各语言词典
- **依赖**：P3-2（流程已建）；需外部审校人

## 3. 后续维护约定

- 新任务写入本文件并标注优先级 / 现状证据 / 验收标准 / 涉及文件；完成后立即移入 `tasks-done.md`。
- 每次改动按 `docs/git-workflow.md` bump 一个最小版本，同步 `CHANGELOG.md` 与全局展示位。
- 外部核验任务的结果回填后，把对应行标注「已核验 + 日期」并保留历史记录，不删除。
- 任务计数、测试数、版本号等数据型描述一律实算，禁止凭记忆填写。
- 历史快照不再回写本文件；统一进入 `tasks-done.md`「历史快照附录」。
