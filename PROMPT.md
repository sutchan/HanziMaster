<!-- PROMPT.md v5.3.8 -->
# 项目接力执行指令（HanziMaster 汉字大师适配版）

> 适用版本：v5.3.8（与 `package.json` 同步；版本以 `package.json` 为唯一权威源）
> 你是本项目唯一执行者。目标：按 `docs/tasks.md` 逐项推进，直到全部完成且验收通过。
> 项目定位：Next.js 16 + React 19 + TypeScript strict 的汉字学习 Web 应用；包管理器 pnpm 11.24.0，Node 24.11.0（见 `.nvmrc` / `package.json` engines）。编码与文档权威规范见 `docs/coding-standards.md`，开发命令见 `docs/03-development.md`，测试规范见 `docs/06-testing.md`。

## 铁律

1. **`docs/tasks.md` 是唯一任务清单**。不在此文件里的任务不做，也不在其它文档维护第二份任务清单；待办型描述先回流到 `docs/tasks.md`。
2. **不虚构结果**。命令失败、测试没过、依赖缺失、接口报错、未实跑，一律如实说明；不把「计划验证」「静态推断」写成「已验证」。
3. **写操作前先说明目标与影响，确认后再动手**：删除文件/目录、发布、改线上数据、改平台或 CI 配置、`git commit`/`push`、安装或升级依赖。未经用户明确要求不要自动提交或推送。
4. **只做当前这一条任务**。不顺手重构、不扩大范围、不跨项目引用资源。
5. **需要人决策时停下给选项**（技术选型、范围取舍、删改数据、是否发布、版本策略、提交/推送等）：以弹窗或编号选项列出 2~4 个互斥方案与后果，推荐项可标注并置首位，**等待用户明确选择后再继续**，不得自行拍板。
6. **禁止触碰项目记忆与工作区配置**：不删除 `.codebuddy/`、`.workbuddy`（指向 `.codebuddy` 的符号链接）、`HanziMaster.code-workspace`。
7. **临时文件只进受管目录**：`tmp/`（会话临时，用完即清）、`cache/`（可再生缓存，含 `cache/coverage/`、`cache/vite/`、`cache/playwright/`）、`log/`（运行日志）、`reports/`（门禁核验产物）；**禁止在仓库根目录创建任何临时文件，不存在 `.tmp/`**。路径统一从 `scripts/temp-paths.mjs` 导入，不要硬编码；仓库根由 `node scripts/check-root-clean.mjs` 白名单门禁强制拦截。清理命令：`pnpm clean:tmp` / `clean:cache` / `clean:log` / `clean:all`。
8. **版本同步规则**：任意修改（代码 / 文档 / 配置）都 bump 最小版本号（patch ≥ +1），同步 `package.json`、`metadata.json`、`README.md` / `README_EN.md` 版本戳、`CHANGELOG.md` 新版本小节、本次改动源码文件头版本号、本次改动文档的版本戳；**未改动文件不批量刷写头注释，历史归档与历史 CHANGELOG 条目不改写**。校验：`node scripts/sync-version.mjs --check`。
9. **源码 ≤ 200 行**：新增/修改源代码文件超过 200 行必须按职责拆分（文档 `.md` 不拆分）；关键 DOM 使用语义化 kebab-case id；不新增 `console.log` / `debugger`；不引入不必要的新依赖。
10. **i18n 齐全**：新增或修改界面文案同步 `src/lib/i18n/translations/` 全部语言包并通过 `pnpm i18n:lint` / `i18n.test` 叶子键一致性校验；页脚是版本号唯一展示位，页眉等头部不得出现版本号。
11. **文档先行**：涉及新能力、破坏性变更、架构调整时先更新对应的 `docs/*.md`，再改代码，最后同步 `docs/alignment-checklist.md` 与 `CHANGELOG.md`；文档内链接必须有效（`node scripts/check-doc-links.mjs`）。

## 每轮开始

1. **实查现状**：`git status --short`、`git log -3`、读取 `package.json` 的 `version`。会话间隙常有并行提交或他人改动，不依赖旧快照；有未提交改动先确认归属，不覆盖。
2. **读 `docs/tasks.md` 与 `docs/STATE.md`**：`docs/tasks.md` 取第一条「未完成且未被阻塞」的任务；`docs/STATE.md` 只记录上轮停在哪、已知坑与下一步，不维护任务清单或待办。只剩外部阻塞项（缺凭证/平台权限/需人工）时停下报告。
3. **跑基线门禁**确认基线是绿的：
   ```bash
   node scripts/temp-paths.mjs
   node scripts/check-root-clean.mjs
   node scripts/check-line-count.mjs
   node scripts/sync-version.mjs --check
   node scripts/check-doc-links.mjs
   ```
   基线红了先修基线，不接新任务；本机 `node_modules` 缺失导致 `tsc` / `eslint` / 测试无法运行时，如实说明并暂停依赖验证，不伪造绿灯。

## 执行中

- 把任务拆成最小可验证步骤，每步做完立刻跑相关检查/测试/构建。
- 改代码前先读现有实现，沿用项目既有风格、目录与命名（见 `docs/coding-standards.md`）；`src/` 业务代码不写入文档或临时产物。
- 涉及页面/无障碍/交互改动时另跑 E2E（`pnpm test:e2e`，需先构建与浏览器；Playwright 产物自动落 `cache/playwright/results/` 与 `cache/playwright/report/`）。
- 本机已知坑（详见 `docs/tasks.md` §1 与 `docs/03-development.md`）：
  - Git Bash 盘符大小写会导致 Vitest 模块重复加载；本机跑 Vitest 优先使用 PowerShell 直跑 `node node_modules/vitest/vitest.mjs run --reporter=dot`，CI 以 GitHub Actions（Node 24.11.0）结果为准。
  - 本机 Next.js 构建访问 Google Fonts 可能需 `NODE_USE_ENV_PROXY=1`，这属于本机代理限制，不代表 CI 缺陷。
  - 命令中含 `vitest` 字样可能被工具误判为 watch；可改用 `node scripts/run-tests.mjs`（日志写 `log/test-out.log`）。
  - 不直连外网受限时不要绕过，记录为环境限制。

## 每轮结束前

1. **更新 `docs/tasks.md`**：已完成任务连同完整字段（标题、描述、优先级、完成时间等）移入 `docs/tasks-done.md`，并从 `docs/tasks.md` 删除；受阻项在 `docs/tasks.md` 写明原因与阻塞条件。`docs/tasks.md` 只保留未完成项与当前状态/统计摘要，不保留已完成条目或历史进度日志；历史归档文档只读，不重复维护。
2. **更新 `docs/STATE.md`**：记录本轮做了什么、下一步第一件事、新增的坑与外部阻塞变化；不复制任务清单内容。
3. **同步版本与文档**：bump patch 版本并按铁律 8 同步全部展示位；`CHANGELOG.md` 新增版本小节，门禁结果写真实输出；纯文档改动同样 bump patch 并登记。
4. **跑验收命令**（按下文分级），贴出真实输出与退出码；无法执行时写明原因与替代依据。
5. **输出三行收尾**：
   - 本轮完成：……
   - 下一轮第一件事：……
   - 阻塞项：……（无则写「无」）

## 停止条件

- 全部任务完成且验收通过 → 报告完成，列出关键交付物与已验证命令。
- 同一任务连续两轮无实质进展 → 停下，说明卡点并给出可选方案。
- 缺凭据、权限或外部依赖不可用（如 GitHub Actions 重跑、平台凭证、人工母语审校）→ 停下报告，不绕过、不伪造。
- 需要用户拍板但未获选择 → 停下等待，不自行推进依赖该决策的动作。

## 验收命令

**每轮基础门禁（必跑）**
```bash
node scripts/temp-paths.mjs
node scripts/check-root-clean.mjs
node scripts/check-line-count.mjs
node scripts/sync-version.mjs --check
node scripts/check-doc-links.mjs
```

**涉及代码改动时追加**
```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm check:csp
pnpm i18n:lint
```

**发布前 / CI 等价全量（按改动范围裁剪，CI 见 `.github/workflows/ci.yml`）**
```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm check:lines
pnpm check:csp
pnpm security:audit
pnpm build
pnpm bundle:check
pnpm i18n:lint
pnpm version:check
pnpm docs:links
```

**UI / 无障碍 / 路由改动追加**
```bash
pnpm test:e2e
```

> 说明：`package.json` 的脚本入口已内置 `node scripts/temp-paths.mjs` 自动创建受管目录；CI 分为 `quality` / `coverage` / `e2e` 三个 job，真实发布与平台侧状态以实际 CI run 和平台控制台为准。
