# 项目交接状态 · STATE

> 文档版本：v5.3.9（与项目版本同步，权威版本见 `package.json`）
> 最后更新：2026-12-19（UTC+8）

本文件只记录轮次交接：本轮做了什么、下一步是什么、已知坑。任务唯一来源仍是 [tasks.md](tasks.md)，完成项归档见 [tasks-done.md](tasks-done.md)，不得在此维护任务清单或待办。

## 本轮做了什么（v5.3.8）

- 拉取 CI run `50454947576`（提交 `da4c4f8`）证据：三个 job 全部失败，定位为既有基线问题——
  - quality：62 文件 / 298 用例、行数、CSP 均通过；`pnpm security:audit` 报 9 个生产依赖漏洞（2 critical / 3 high / 4 moderate）导致中止。
  - coverage：函数覆盖率 79.7%（216/271）低于 80% 阈值。
  - e2e：`pnpm start` 生产模式缺 `NEXT_PUBLIC_SITE_URL`，`next.config.mjs` 校验阻断启动。
- 修复：`pnpm-workspace.yaml` overrides 升级 `vite: ^7.3.8`、新增 `cross-spawn: ^7.1.1` 与 `'minimatch@11': ^11.0.7` 并更新 `pnpm-lock.yaml`；新增 `src/lib/__tests__/error-reporting.test.ts`、`src/lib/__tests__/stroke-order-loader.test.ts`；`.github/workflows/ci.yml` 的 E2E 启动步骤补 `NEXT_PUBLIC_SITE_URL`。
- 建立 `docs/STATE.md` 轮次交接文件，同步 `PROMPT.md` 约定。

## 本地验证结果（2026-12-19）

- `node scripts/run-tests.mjs --coverage`（PowerShell）：64 文件 / 303 用例通过；lines 88.7% / statements 84.61% / functions 81.18% / branches 75.93%，阈值通过。
- `node node_modules/eslint/bin/eslint.js .` 退出码 0；`node node_modules/typescript/bin/tsc --noEmit` 退出码 0；`pnpm audit --prod --audit-level=high` 退出码 0（仅余 2 moderate）。
- 基础门禁全部通过：`check-root-clean`、`check-line-count`、`sync-version --check`、`check-doc-links`（27 文件 / 322 链接）、`check-csp-consistency`、`i18n-lint`、OpenAPI lint。
- 未运行本地生产构建 / E2E（本轮改动仅依赖 override、测试与 CI 配置）；验证以新提交触发的 CI run 为准。

## 本轮做了什么（v5.3.9）

- 提交 `f4f0a4a` 已推送并触发 CI run `50461904098`：三个 job（`Accessibility E2E`、`Lint / Types / Tests / Build`、`Coverage thresholds`）全部 `success`。
- E2E 日志 `10 passed (8.2s)`，`playwright-report` artifact 从 `cache/playwright/report/` 上传；`OPT-09` 验收满足并已移入 `docs/tasks-done.md`。
- 本地生产构建 / 本地 E2E 未重跑（前次 v5.3.0 本地证据保留在 tasks-done）；本轮非应用代码改动。

## 下一步

- `docs/tasks.md` 剩余 3 项均待外部：`P0-32`（Vercel Secrets/部署权限）、`OPT-03`（共享限流存储选型与凭据）、`P2-21`（母语者人工审校）；下一轮无未阻塞任务时先停下向用户确认推进方向。

## 已知坑

- 本机 Node 为 v24.24.0，`.npmrc` 的 `engine-strict=true` 与 `package.json` engines 固定 `24.11.0`：pnpm 仅给出 `Unsupported engine` 警告（本机实跑），CI 使用 Node 24.11.0。
- 本机 Git Bash 盘符大小写会导致 Vitest 模块重复加载；Vitest 优先 PowerShell 直跑，CI 以 GitHub Actions 为准。
- 本机 Next.js 构建访问 Google Fonts 可能需 `NODE_USE_ENV_PROXY=1`；本机访问 GitHub API/推送需代理 `http://192.168.10.100:20172`。
- `pnpm-lock.yaml` 在 `.gitattributes` 中被标记为 binary，`git diff` 不展示逐行差异。
- 临时空目录与产物只放 `tmp/`、`cache/`、`log/`、`reports/`；CI 日志下载件位于 `reports/`。
