# Vercel 部署阻塞项审计

> 文档版本：v5.3.4（本轮统一文档版本；版本权威源为 `package.json`，当前 5.3.3）
> **历史审计快照（基线 v5.2.56）：§1~§3 保留 2026-11-20 当时的审计表述，不代表当前状态；修复状态以 §0.1 为准，当前未完成项见 `docs/tasks.md`。**
> 审计时间：2026-11-20（UTC+8） · 基线：HEAD `86a512d` / v5.2.56；v5.2.57 已对代码/配置可闭环项完成修复。
> 审计性质：初版为只读静态审计（未访问 Vercel / GitHub 控制台）；线上结论引用仓库已记录的实测证据（`docs/tasks.md` §2.1、`docs/tasks-done.md`、`docs/05-deployment.md` §3、`CHANGELOG.md` 5.2.54）。

## 0. 结论摘要

> 下表数量与结论是 2026-11-20 的审计快照；当前闭环情况见 §0.1。

| 优先级 | 数量 | 性质 | 核心结论 |
|--------|------|------|---------|
| **P0 阻断** | 2 | 平台配置 | ① 部署 Secrets 缺失导致 Deploy「跳过但成功」；② `NEXT_PUBLIC_SITE_URL` 未在 Vercel 项目生效，构建 fail-closed 或产出 localhost 绝对 URL |
| **P1 高** | 5 | 配置/路由 | Sentry 构建路径从未验证、Node/pnpm 版本未显式锁定、proxy 误拦截 OG 图路由、GA4 构建期内联易误配、双部署通道与 Release 门禁把 skip 视为成功 |
| **P2 中** | 4 | 健壮性 | 平台缓存规则过宽、构建期字体外网依赖、Blob 云同步未配置且备份上限超 Serverless body limit、文档/配置漂移 |

**一句话（历史结论）**：源码侧原本没有「必然构建失败」的硬缺陷，**当时的 P0 全在 Vercel/GitHub 平台配置**；审计后实测发现 Sentry 构建路径存在真实代码缺陷（见 P1-A），已一并修复。当前状态以 §0.1 为准。

### 0.1 修复状态（2026-11-20，v5.2.57）

| ID | 状态 | 本次改动 | 仍需平台/人工 |
|----|------|---------|--------------|
| P0-A | **代码侧已闭环** | `deploy.yml` 正式仓库缺 Secrets 直接 `::error::` 失败（fork 才跳过）；`release.yml` 要求 Deploy 真 success，`skipped` 不再可发布 | 在 GitHub 仓库配置三项 Secrets 并重跑 Deploy |
| P0-B | **代码侧已闭环** | 新增 `scripts/check-deploy-env.mjs`，`deploy.yml` 在 `vercel pull` 后以 `--strict --env-file` 预检；CI 加形状校验 | 在 Vercel 项目设置 `NEXT_PUBLIC_SITE_URL=https://hanzi.ewuse.com` |
| P1-A | **已修复（实测缺陷）** | 带 DSN 构建实测报 `withSentryConfig is not a function`；根因是 v11 已把该导出移到 `@sentry/nextjs/config`，`next.config.mjs` 导入已修正 | Preview 用真实 DSN 再验证一次 source map 上传 |
| P1-B | **代码侧已闭环** | `vercel.json` 显式 `installCommand`/`buildCommand`；新增 `prebuild` 运行时门禁；`.npmrc` 补 `engine-strict`/`package-manager-strict` | Vercel 项目 Node Version 选 24.11.x（配置键不支持，必须平台设置） |
| P1-C | **已修复** | `src/lib/proxy-matcher.ts` 统一 matcher 与运行时守卫，bypass 约定式图片/清单路由；新增 4 组单测 | 部署后 `curl -I /opengraph-image` 确认 200 image/png |
| P1-D | **代码侧已闭环** | `check-deploy-env.mjs` 校验 GA ID 形状（`G-XXXX`），`.env.example` 说明构建期内联 | 平台设置正确的 GA 测量 ID 并做同意联动验证 |
| P1-E | **代码侧已闭环** | Release 门禁不再接受 skipped；部署文档明确「Actions 部署与 Git Integration 二选一」 | 关闭其中一条部署通道（推荐保留 Actions） |
| P2-A | **已修复** | `vercel.json` immutable 缓存收窄到 `/_next/static/(.*)`；`/sw.js` 改 `must-revalidate`；`check:csp` 扩展校验 | 部署后核对响应头 |
| P2-B | 环境约束（无法从代码消除） | 文档明确构建期需访问 Google Fonts，并通过自托管产物验证 | 平台出网策略放行（Vercel 默认可访问） |
| P2-C | **已修复** | `MAX_BACKUP_BYTES` 5 MB → 4 MB（低于 Serverless 4.5 MB body limit）；`.env.example` 补 `BLOB_HANZI_STORE_ID` OIDC 说明 | 创建 Blob store 并配置 `BLOB_HANZI_STORE_ID` |
| P2-D | **已修复** | `@vercel/blob` 钉为 `2.9.0`；Vercel CLI 钉为 `66.5.0`；`check:csp` 覆盖 Vercel 配置；`.playwright-cli/` 纳入 gitignore 与根目录门禁白名单 | — |

> **剩余平台动作清单**：① GitHub Secrets 三项；② Vercel `NEXT_PUBLIC_SITE_URL`；③ Vercel Node 24.11.x；④ Blob store（可选）；⑤ GA/Sentry 变量（可选）；⑥ 关闭双部署通道之一。完成 ①②③⑥ 后重新触发 Deploy 并按 §5 的 `curl` 清单复验。

---

## 1. P0 阻断项

### P0-A · Vercel Secrets 未配置，Deploy 空跑成功

- **具体表现（历史快照）**：
  - 基线 `deploy.yml:31-43` 检查 `VERCEL_TOKEN` / `VERCEL_ORG_ID` / `VERCEL_PROJECT_ID`，缺任一项输出「跳过部署」并令 `ready=false`；`:45-56` 部署步骤被跳过。**现状**：`deploy.yml:33-47` 对正式仓库缺 Secrets 直接 `::error::` 失败，仅 fork 才 `ready=false` 跳过；`:49-61` 为真正的部署步骤。
  - `docs/tasks-done.md:521` 与 `docs/tasks.md:66` 记录真实运行 `44727890228` 命中历史路径；`CHANGELOG.md:177` 同样记录。`docs/05-deployment.md:125` 已更新为「正式仓库缺 Secrets 直接失败，fork 才跳过」。
  - 基线 `release.yml:85-92` 将 `skipped` 视为「可发布」。**现状（已修复）**：`release.yml:92-93` 要求 Deploy 结论为 `success`，`skipped` 不再可发布（§0.1 P0-A）。
  - `docs/tasks-done.md:521` 记录当时线上实测：`<html lang="en">`、canonical 为 `http://localhost:3000`、hreflang 0 条、无 og:image、链接无语言前缀——均与当时新代码不符，确认线上仍是旧构建；当前线上状态仍待 P0-32 复验。
- **影响范围（审计当时）**：所有 `main` 推送均不产生新部署；SEO/i18n/分享图等已归档改动全部未上线；Release 产物与生产实际版本脱节；误导 CI 绿灯判断。
- **排查所需信息**：
  1. GitHub 仓库 `Settings → Secrets and variables → Actions` 中三项 Secret 是否**存在**（只核名称，不打印值）；
  2. Vercel 项目的 `Project ID` / `Org ID`，Token 的权限范围（personal/team、是否含 deploy 权限）；
  3. Vercel Dashboard 的 Deployments 列表：最近一次生产部署的时间与 commit；
  4. 生产域 `hanzi.ewuse.com` 当前解析到 Vercel 还是 EdgeOne（`dig +short hanzi.ewuse.com`）；
  5. 是否同时开启了 Vercel Git Integration（见 P1-E）。
- **验证方式**：
  - 重新 `workflow_dispatch` 触发 Deploy，日志**不得**出现「跳过部署」，须出现 `vercel build` / `vercel deploy` 输出与部署 URL；
  - Vercel Dashboard 出现新 Deployment 且 `Production` 标签指向该 commit；
  - `curl -sS https://<域名>/api/health` 返回的 `version` / `build` 与 `package.json` 及最新构建编号一致。

### P0-B · `NEXT_PUBLIC_SITE_URL` 未在 Vercel 项目生效

- **具体表现**：
  - `next.config.mjs:22-36`：生产环境该变量缺失或非法（缺协议、带 query/hash、重复尾斜杠）即 `throw`，**构建期 fail-closed 阻断**；`pnpm build` 前置 `scripts/prepare-site-url.mjs` 在未注入时写 `.env.production.local` 兜底（显式值优先、不覆盖、文件不入库）。
  - `src/lib/site.ts:7,21-25`：运行时默认回退 `http://localhost:3000`，`getSiteUrlWarning()`（`:28-37`）仅告警；canonical/hreflang（`src/lib/build-metadata.ts:16,33`）、`sitemap.ts:12,19`、`robots.ts:26-27`、JSON-LD 全部派生自它。
  - `.github/workflows/ci.yml:55-63` 用 `vars.NEXT_PUBLIC_SITE_URL || 'https://example.com'` 兜底，所以**CI 构建成功不能证明 Vercel 项目变量已配**。
  - `.env.local` 被 `.gitignore:74-77` 排除且本机仅含与站点无关的原型用 key，不会被 Vercel 继承。
- **影响范围**：构建阻断，或生成指向 localhost 的 canonical / hreflang / sitemap / robots / JSON-LD，SEO/GEO 全链路失效；`docs/tasks-done.md:521` 已记录线上事故表现，当前仍待 P0-32 复验。
- **排查所需信息**：Vercel Project Settings → Environment Variables 中 `NEXT_PUBLIC_SITE_URL` 在 **Production** 与 **Preview** 环境的值（_shape_ 应为 `https://hanzi.ewuse.com`，无尾斜杠/query/hash）；GitHub Actions Variables 中的同名值；是否设置为仅 Build-time 而非 Runtime。
- **验证方式**：
  - 平台构建日志无 `NEXT_PUBLIC_SITE_URL must be a valid absolute http(s) URL` 报错；
  - `curl -sSL https://<域名>/sitemap.xml | grep -i '<loc>' | head -5` 与 `curl -sSL https://<域名>/robots.txt` **不得出现 localhost**；
  - `curl -sSL https://<域名>/zh-CN | grep -iE 'canonical|hreflang'` 全部为正式域名。
  - 本地等价复现：`NEXT_PUBLIC_SITE_URL=https://hanzi.ewuse.com pnpm build`。

---

## 2. P1 高优先级

### P1-A · Sentry 构建路径从未被任何门禁验证

- **具体表现（历史快照）**：基线 `next.config.mjs:108-117` 使用旧 `withSentryConfig` 导入路径，带 DSN 构建实测报 `withSentryConfig is not a function`。**现状（已修复）**：`next.config.mjs:111-117` 已从 `@sentry/nextjs/config` 导入（v11 迁移），`src/instrumentation.ts:8-11` 按 `NEXT_RUNTIME` 动态加载 server/edge 配置，`src/instrumentation-client.ts` 依赖 `NEXT_PUBLIC_SENTRY_DSN`。CI（`ci.yml:55-63`）与本地构建仍**未设置这些变量**，绿灯只覆盖「无 Sentry」路径；`.env.example:17-24` 列了 5 个变量，平台是否设置未知。
- **影响范围（历史风险，导入路径已修复）**：平台一旦设置 `SENTRY_DSN`，构建链与已验证链不同——source map 上传（需 `SENTRY_AUTH_TOKEN`/ORG/PROJECT）仍需实测；基线中 `@sentry/nextjs 11.11.0` 与 Next 的导入不兼容曾可阻断构建，现已修复。只设置 DSN 不设置 Org/Project 会造成上报配置不完整；未设置则完全没有线上错误可见性。
- **排查所需信息**：Vercel 项目是否设置 `SENTRY_DSN` / `NEXT_PUBLIC_SENTRY_DSN` / `SENTRY_ORG` / `SENTRY_PROJECT` / `SENTRY_AUTH_TOKEN`；Sentry 项目 slug 与 DSN host；`@sentry/nextjs` 与 Next 16 的官方兼容矩阵。
- **验证方式**：在 Preview 环境用与生产同款变量跑 `SENTRY_DSN=... NEXT_PUBLIC_SENTRY_DSN=... SENTRY_ORG=... SENTRY_PROJECT=... SENTRY_AUTH_TOKEN=... NEXT_PUBLIC_SITE_URL=https://preview.example pnpm build`；确认构建成功、source map 上传日志无 error；`curl -sSI https://<域名>/monitoring` 不被 302（`src/proxy.ts:62-65` 显式排除该路径）。

### P1-B · Node / pnpm 版本未显式锁定，安装命令存在分歧

- **具体表现（历史快照）**：基线 `package.json` 固定 `pnpm@11.24.0`、`engines.node >= 24.11.0`，`.nvmrc:1` 为 `24.11.0`，但 `vercel.json` 只有 `framework` 与缓存头，缺少 `buildCommand` / `installCommand` / `nodeVersion`。**现状（已修复）**：`package.json:85-89` 锁定 `engines.node = 24.11.0` / `pnpm >= 11`，`package.json:41` 的 `preinstall: npx only-allow pnpm` 仍在；`vercel.json:1-4` 已显式写 `installCommand: pnpm install --frozen-lockfile` 与 `buildCommand: pnpm build`，仓库已有 `.npmrc`（`engine-strict` / `package-manager-strict`），`docs/05-deployment.md:17` 的表述与现状一致。Node 版本键平台不支持，仍需 Vercel 项目设置 24.11.x（§0.1 P1-B）。
- **影响范围**：若 Vercel 项目的 Node 版本低于 24.11 或安装命令走 npm，`preinstall` 守卫或 engines 约束仍会令安装/构建失败；`vercel.json` 已固定 `--frozen-lockfile`，依赖集与 CI 一致。
- **排查所需信息**：Vercel Project Settings → Build & Development Settings 的 Node.js Version / Install Command / Build Command；是否识别 `packageManager` 使用 pnpm；构建日志前 20 行的 `node -v` / `pnpm -v` / install 命令。
- **验证方式**：构建日志显示 Node 24.11.x 与 pnpm 11.24.0；本地干净环境 `pnpm install --frozen-lockfile && pnpm build` 通过。历史建议中的 `installCommand` / `buildCommand` 与 `.npmrc` 对齐已落地；`nodeVersion` 因平台不支持配置键，只能在 Vercel 项目设置中选择。

### P1-C · proxy 误拦截 OG/Twitter 动态图路由（新发现，代码层风险）

- **具体表现（历史快照）**：基线 `src/proxy.ts` 的 matcher 仅排除 `_next/`、`api/`、`monitoring` 与带点号静态文件；`/opengraph-image`、`/twitter-image` 会命中语言协商分支并被 302。`docs/tasks-done.md:106` 记录当时线上两路由 302 且 og:image MISSING。**现状（已修复）**：`src/lib/proxy-matcher.ts:4-20` 统一 matcher 与运行时守卫，bypass `opengraph-image` / `twitter-image` / `icon` / `manifest` / `favicon`；`src/proxy.ts:24,62-65` 复用同一规则并新增 4 组单测，线上验收仍属 P0-32。
- **影响范围（历史）**：社交分享卡片缺图（微信/X/Slack/多数爬虫不跟随 302 取图）；当时任何新增的「无点号、无语言前缀」路由都可能被误重定向。
- **排查所需信息**：部署后 `/opengraph-image`、`/twitter-image` 的 HTTP 状态与 `content-type`；HTML 中 `og:image` / `twitter:image` 的最终 URL；社交调试器（如 X Card Validator）抓取结果。
- **验证方式**：
  ```
  curl -sSI https://<域名>/opengraph-image          # 期望 200 + image/png，而非 302
  curl -sSL https://<域名>/zh-CN | grep -io '<meta[^>]*og:image[^>]*>'
  ```
  历史修复方向的第一项已落地（§0.1 P1-C）；当前只需部署后确认两路由返回 200 `image/png`。

### P1-D · GA4 变量构建期内联，易出现「配了但不生效」

- **具体表现**：`src/components/google-analytics.tsx:10,23,48-66` 读取 `NEXT_PUBLIC_GA_MEASUREMENT_ID` 并加载 `www.googletagmanager.com/gtag/js`；`NEXT_PUBLIC_*` 在 **build 时**内联，运行时改变量无效；加载还需 `NODE_ENV=production` 且用户同意；CSP 放行域名见 `next.config.mjs:53-73`（`connect-src` 在 `:62`）。
- **影响范围**：仅在 Preview/Runtime 设置该变量时统计脚本不会出现在产物中（数据缺失但不阻断构建）；误配生产 ID 到 Preview 会污染数据。
- **排查所需信息**：Vercel Production/Preview 环境中该变量是否存在及值前缀（`G-`）；同意横幅的 consent update 是否按 `docs/tasks-done.md:90` 的 P1-46（已完成并归档）要求联动；浏览器控制台 CSP 违规报告。
- **验证方式**：未同意时 Network 面板无 `googletagmanager.com` 请求；同意后请求 200 且 HTML 含正确测量 ID；`curl -sSL https://<域名> | grep -o 'gtag/js?id=G-[^"&]*'`。

### P1-E · 双部署通道与 Release 门禁把「跳过」视为成功

- **具体表现（历史快照）**：基线中 `deploy.yml:3-6` 在每次 `main` push 触发，Vercel 侧如同时开启 Git Integration 会额外自动部署；`release.yml:85-92` 曾允许 Deploy 为 `skipped` 仍发布 Release。**现状**：`release.yml:92-93` 已拒绝非 `success`，`docs/05-deployment.md:125` 明确「正式仓库缺 Secrets 直接失败，fork 才跳过」；双部署通道是否同时开启仍需平台确认（§0.1 P1-E）。
- **影响范围（历史）**：同一 commit 可能产生两个部署、版本号/build 编号漂移；当时 Tag 可发出正式 Release 而生产仍是旧构建，形成「发布成功但没上线」的事故模式（P0-A 已实际发生一次）。
- **排查所需信息**：Vercel 项目 Git Integration 是否启用、Production Branch 映射；GitHub Actions 与 Vercel Deployments 的时间线对照；自定义域当前指向哪个部署。
- **验证方式**：在 Vercel Deployments 与 Actions 列表逐条比对同一 SHA 的部署数与最终 serving deployment；Release 门禁已修正为「Deploy 必须 success」，当前只需关闭其中一条通道并观察一次 push。

---

## 3. P2 中优先级

### P2-A · `vercel.json` 缓存规则覆盖非哈希资源（含 SW）

- **表现（历史快照）**：基线 `vercel.json` 曾对所有 `.js|css|svg|png|...` 一律 `immutable`，包括 `public/sw.js`、`public/icon.svg`；SW 注册 URL 带 `?v=${APP_VERSION}-${BUILD_ID}`（`src/components/pwa-install-prompt.tsx:28`，build id 为 10 位 yymmddhhmm）。**现状（已修复）**：`vercel.json:5-13` 仅对 `/_next/static/(.*)` 设 `immutable`，`/sw.js` 单独为 `public, max-age=0, must-revalidate`；`next.config.mjs:53-95` 集中注入安全头，`scripts/check-csp-consistency.mjs:20-32` 校验 `vercel.json` 不重复安全头、不覆盖 SW（§0.1 P2-A）。
- **影响（历史）**：SW 更新依赖查询串而非标准缓存语义，若 CDN 忽略 query 或未来注册逻辑改动会出现旧 SW 常驻；非哈希静态资源更新延迟。
- **排查信息**：`curl -sSI https://<域名>/sw.js` 的 `Cache-Control`；Vercel 控制台是否有额外 Headers 覆写。
- **验证**：部署新版本后浏览器 DevTools → Application → Service Workers 显示新脚本 URL；旧缓存被清理。历史建议的 immutable 收窄已落地，当前只需核对响应头。

### P2-B · 构建期 Google Fonts 外网依赖

- **表现**：`src/app/layout.tsx:4,20-42` 使用 `next/font/google` 的字体族（Noto Serif SC 已移除，见 OPT-01），构建期仍需访问 Google Fonts；`docs/05-deployment.md:19` 已注明离线/沙箱构建可能失败。
- **影响**：若 Vercel 构建容器无法访问 `fonts.googleapis.com` / `fonts.gstatic.com`，构建直接失败（非代码缺陷，但需平台放行）。
- **排查信息**：构建日志中的字体下载错误；平台出网策略/代理设置。
- **验证**：平台构建日志无字体下载失败；产物 CSS 含自托管 `@font-face`，页面 `font-src 'self'` 下字体正常显示（`next.config.mjs:60`）。

### P2-C · Vercel Blob 云同步未配置 + 备份上限超 Serverless body limit

- **表现（历史快照）**：基线 `src/app/api/progress/route.ts` 依赖 SDK 默认凭证，`.env.example` 只说明本地读写 token；`src/lib/cloud-sync.ts` 的 `MAX_BACKUP_BYTES` 曾为 5 MB，高于 Vercel Serverless 常见 4.5 MB 请求体上限。**现状（已修复）**：`src/lib/blob-credentials.ts:11-42` 把 `BLOB_HANZI_READ_WRITE_TOKEN` / `BLOB_HANZI_STORE_ID`（兼容 SDK 默认名）显式传给 `@vercel/blob`，仅 Store ID 时走 OIDC；`src/lib/cloud-sync.ts:9` 的 `MAX_BACKUP_BYTES = 4 * 1024 * 1024`（4 MB），`src/app/api/progress/route.ts:25-46` 是唯一读写入口；`.env.example:30-36` 已说明变量名与 OIDC。
- **影响**：未配置 Blob store 时云同步不可用（核心学习/练习不受影响，预期 503 `not_configured`）；4 MB 应用上限现低于平台 4.5 MB 请求体限制。
- **排查信息**：Vercel 项目是否关联 Blob store、`BLOB_HANZI_STORE_ID` 是否存在；控制台 Blob 用量；云同步按钮的实际错误码。
- **验证**：`curl -sS -i -X POST https://<域名>/api/progress -H 'Content-Type: application/json' -d '{"code":"<32位小写hex>"}'` ——未配置时预期 503 `not_configured`，配置后读取 200 / 404 `not_found`；写入同样用 POST 携带 `backup` JSON 字符串，空进度为 400 `empty_progress`，读写失败为 502。旧 `GET ?code=` 通道已关闭，仅返回 405 `use_post`。

### P2-D · 文档/配置漂移与不可复现的部署命令

- **表现**：
  - 历史：`docs/05-deployment.md` 曾与依赖声明不一致。**现状**：`docs/05-deployment.md:156` 已如实表述，`package.json:48` 的 `@vercel/blob` 钉为 `2.9.0`。
  - 历史：`.npmrc` 不存在。**现状**：`.npmrc` 已存在，`docs/05-deployment.md:17` 与事实一致（`packageManager` + `preinstall` 仍为强制点）。
  - 历史：`deploy.yml` 使用未钉版本的 `npx vercel`。**现状**：`deploy.yml:58-61` 使用 `pnpm dlx vercel@66.5.0`。
  - 历史：`scripts/check-csp-consistency.mjs` 未校验 `vercel.json`。**现状**：`scripts/check-csp-consistency.mjs:20-32` 已校验 `vercel.json` 是否重复安全头、是否用宽泛 immutable 覆盖 SW（§0.1 P2-D）。
- **影响**：误导排障、升级/回滚策略与实际不一致；CLI 大版本升级可能破坏部署脚本。
- **排查信息**：`pnpm-lock.yaml` 的 specifier 与 resolve；Vercel CLI 版本构建日志；平台 Headers 配置截图。
- **验证**：上述动作均已完成（§0.1 P2-D）：文档表述对齐、`vercel@66.5.0` 钉版、`check:csp` 覆盖 Vercel 配置；当前只需在部署后核对平台响应头。

---

## 4. 已排除的疑似阻塞（有证据，可不再排查）

| 疑似问题 | 排除依据 |
|---|---|
| `proxy.ts` 在 Edge 运行时用 Node-only API | `src/proxy.ts:9` 只导入 `next/server` 与纯 TS 模块；`:24,49-57` 只用 `Headers`/`NextResponse`；无 `fs/path/child_process`；仓库无 `middleware.ts` |
| i18n 需要静态生成多套页面 / ISR 缓存失效 | i18n 页面无 `revalidate` / `generateStaticParams` / `force-cache`（`/llms.txt` 单独 `force-static`）；语言前缀由 proxy 重写到同一页面；`layout.tsx` 用 `headers()`/`cookies()` 走请求期动态渲染，Vercel Serverless/Edge 均支持 |
| Sentry tunnel 被语言协商重定向 | `src/proxy.ts:62-65` matcher 显式排除 `monitoring` |
| 静态资源缺失导致断链 | `public/` 实有 `icon.svg`、`offline.html`、`sw.js`（`llms.txt` 已改为 `src/app/llms.txt/route.ts` Route Handler，不占 `public/`）；SW 依赖的两个文件均存在；`docs/assets/screenshots/*` 4 张已在 v5.3.0 重截为 1280×720，仅 README 使用，不参与站点发布 |
| 数据库/后端连接阻塞 | 无数据库；主流程仅 localStorage；唯一外部 API 是可选的 Vercel Blob（见 P2-C） |
| `reports/` / `coverage/` 进入构建 | `.gitignore:41,43` 忽略；coverage 目录为 `cache/coverage`，CI 仅上传 artifact；`vercel.json` 无自定义 outputDirectory |
| 本机 `.env.local` 会带密钥上 Vercel | 文件被 `.gitignore:73-75` 排除，且内容仅含一个与站点无关的原型用 key |

---

## 5. 建议处置顺序与一次性验证清单

**顺序（按 §0.1 当前状态）**：P0-B（平台填 `NEXT_PUBLIC_SITE_URL`）→ P0-A（三项 Secrets + 重跑 Deploy，确认不再 skip）→ P1-C（代码已修，部署后复验图片路由）→ P1-B（Vercel 项目选 Node 24.11.x）/ P1-A（导入已修，用临时 Preview 验证带 Sentry 的构建）→ P1-D / P1-E（GA 与部署通道收敛）→ P2 各项的线上核对。

**部署后一次性线上核验**（全部在正式域执行，替换 `<域名>`）：

```bash
# 版本是否真正更新（对照 package.json / CHANGELOG）
curl -sS https://<域名>/api/health

# SEO / i18n（不得出现 localhost；<html lang> 与正文语言一致）
curl -sSL https://<域名>/zh-CN | grep -iE '<html|canonical|hreflang|<h1|og:image'
curl -sSL https://<域名>/sitemap.xml | grep -i '<loc>' | head -5
curl -sSL https://<域名>/robots.txt
curl -sSL https://<域名>/llms.txt | head -5
curl -sSI https://<域名>/llms.txt | grep -iE 'content-type|cache-control'  # 期望 text/plain；public, max-age=0, s-maxage=3600

# 社交图（应 200 image/png，而非 302）
curl -sSI https://<域名>/opengraph-image
curl -sSI https://<域名>/twitter-image

# 安全头与缓存
curl -sSI https://<域名>/ | grep -iE 'content-security-policy|x-frame-options|cache-control'
curl -sSI https://<域名>/sw.js | grep -i 'cache-control'                # 期望 must-revalidate
curl -sSI https://<域名>/api/health | grep -i 'cache-control'          # 期望 no-store

# 可选云同步（同步码只放 POST 请求体；未配置时预期 503 not_configured）
curl -sS -i -X POST https://<域名>/api/progress \
  -H 'Content-Type: application/json' \
  -d '{"code":"9f2c1a0b7d6e4f385a2b1c0d9e8f7a6b"}'
# 旧 GET /api/progress?code=... 已关闭，仅返回 405 use_post
```

**仍需外部输入才能继续的事项**：Vercel Token/Org/Project 三项 Secret 的**存在性确认**、平台环境变量清单、Vercel 项目的 Node 24.11.x 设置（Install/Build 已在 `vercel.json` 固定）、Blob store 与 Sentry 项目配置、是否启用 Git Integration、生产域解析目标。上述信息只要补齐，P0 两项即可在本机之外闭环；P1-C 与 P2-D 的代码侧修复已完成，当前只待部署后复验。
