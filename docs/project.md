# Project Context

> Document version: v5.3.4 (this documentation revision; version authority: `package.json`, currently 5.3.3)

This file is the English project context consumed by AI tooling. It is a **summary only**: the authoritative rules live in [coding-standards.md](coding-standards.md), [commit-template.md](commit-template.md), [git-workflow.md](git-workflow.md) and [index.md](index.md). If this file conflicts with them, fix this file.

## Purpose

HanziMaster (汉字大师) is a local-first web app centered on **practicing Chinese character writing**: stroke-order demonstrations, Tian-zi-ge Canvas handwriting practice, pinyin quizzes and progress tracking, backed by a 12-character library. It has 11 languages, dark/light/system themes and a responsive interface. No accounts, no AI service. Progress defaults to browser localStorage; optional opt-in cloud backups use a sync code and a private Vercel Blob store (`/api/progress`, POST only; 503 when Blob credentials are absent, with local-only fallback).

## Tech Stack

- **Framework**: Next.js `16.4.6` (App Router) + React / React DOM `19.3.1` + TypeScript `6.0.3` (strict, `noEmit`).
- **Styling**: Tailwind CSS `4.3.4` + `@tailwindcss/postcss 4.3.4`; design tokens have a **single source, organized in layers**: `src/app/globals.css` `@theme` (semantic `--color-*` tokens, `--font-*`, radii) + `src/app/styles/theme-colors.css` `@theme` (ink/vermilion/indigo scales, status scales, shadows) + `styles/utilities.css` (animation utilities). There is no second token source (`tailwind.config.ts` was removed).
- **Fonts**: `next/font/google` loads only Space Grotesk (`--font-sans`), Playfair Display (`--font-display` / `--font-heading`) and JetBrains Mono (`--font-mono`); `--font-serif` is the **system Chinese serif stack** declared at `src/app/globals.css:16`, not Noto Serif SC via next/font.
- **Primitives**: shadcn `4.23.0` with the `radix-nova` preset (`components.json`); `src/components/ui/` currently contains only `button`, `badge`, `dialog`, `tooltip`; icons from lucide-react `1.76.0`.
- **i18n**: custom `LocaleProvider` context, 11 language packs in `src/lib/i18n/translations/`, `t()` constrained by the `TranslationKey` dotted union, `{{name}}` interpolation via `src/lib/i18n/translate.ts`.
- **State**: React Context (`ThemeProvider`, `LocaleProvider`) + `useProgress`; persistence through `src/lib/storage.ts` over `window.localStorage` (versioned + schema-validated).
- **Testing**: Vitest `5.1.1` + jsdom `30.1.3` + `@testing-library/react 16.3.3` + `@vitest/coverage-v8 5.1.1` (thresholds 80/70/80/80, logic-layer scope); 62 unit test files in `src/`, case counts come from `pnpm test` output. Playwright `@playwright/test 1.65.1` E2E: only `e2e/a11y.spec.ts` (`@axe-core/playwright`), covered by the CI e2e job. See [06-testing.md](06-testing.md).
- **Tooling**: pnpm `11.24.0` (enforced by `preinstall` + `.npmrc`), Node `24.11.0` (exact pin), ESLint `10.15.0` flat config, Prettier `3.10.1` (`pnpm format` works), Redocly CLI `2.84.0` (`pnpm openapi:lint`), 18 `.mjs` scripts under `scripts/`.
- **Deployment**: Vercel (`vercel.json`) / Tencent Cloud EdgeOne Pages (`edgeone.json`).

## Project Conventions

### Code Style

- Source files ≤ 200 lines; split by responsibility. Applies to code only — never split `.md` documents.
- First line of each source file: `// <repo-relative-path> vX.Y.Z`, updated **only for changed files**.
- kebab-case file names, PascalCase components/types (no `I` prefix), camelCase functions, UPPER_SNAKE_CASE constants, `use*` hooks, semantic kebab-case DOM ids.
- `'use client'` for interactive components; `layout.tsx` and all three page roots (`src/app/page.tsx`, `src/app/learn/page.tsx`, `src/app/practice/page.tsx`) are Server Components, while their interactive kernels (`src/components/pages/{home,learn,practice}-page.tsx`) are Client Components.
- All user-visible text goes through `t()`; new keys must be added to all 11 language packs.
- No `any`, no `console.log`/`debugger`, no hardcoded colors, no `rounded-[Npx]`, no `transition-all`.
- See [coding-standards.md](coding-standards.md) for the full rules and the quality gates.

### Directory Layout

`src/app/` (routes + global styles, incl. `privacy/` / `terms/` pages, `api/health/route.ts`, `api/progress/route.ts`, `manifest.ts` / `robots.ts` / `sitemap.ts`, `llms.txt/route.ts`), `src/components/` (`ui/`, `learn/`, `practice/`, `state/`, `pages/` client kernels, shared), `src/hooks/`, `src/lib/` (`i18n/translations/` + `extensions/`, data, utils, `version.ts`, `__tests__/`), `src/content/` (legal copy), `e2e/` (Playwright: only `a11y.spec.ts`), `prototype/` (11 HTML / 12 CSS / 13 JS / 5 md), `scripts/` (18 tool scripts), `docs/` (23 md + `openapi.yaml`, entry `docs/index.md`), `reports/` (ignored), `.github/workflows/` (`ci.yml` with quality / coverage / e2e jobs, `deploy.yml`, `release.yml`). Full tree: [01-overview.md](01-overview.md) §6.

### Versioning

`package.json` `version` is the only authoritative source. `next.config.mjs` injects `NEXT_PUBLIC_APP_VERSION` and a build-time `NEXT_PUBLIC_BUILD_ID` (`yymmddhhmm`, 10 digits); `src/lib/version.ts` exposes `VERSION_LABEL` (`v{semver} · build {yymmddhhmm}`); `layout-client.tsx` interpolates it into `footer.copyright` (`{{versionLabel}}`). Translation files contain no literal versions. Every change bumps at least a patch and syncs `metadata.json`, both READMEs and `CHANGELOG.md`. There is no `common.appVersion` key and no `VERSION` file.

### Git Workflow

- Conventional Commits `<type>: <description>` with 10 allowed types; see [commit-template.md](commit-template.md).
- Branches: `main`, `develop`, `feature/*`, `fix/*`, `bugfix/*`, `hotfix/*`, `release/*`; PR + code review required; see [git-workflow.md](git-workflow.md).
- Tasks/backlog live **only** in [tasks.md](tasks.md); completed work is archived in [tasks-done.md](tasks-done.md).

### Quality Gates

`pnpm exec tsc --noEmit`, `pnpm lint`, `pnpm test`, `pnpm check:lines`, `pnpm security:audit`, `pnpm build`. On this machine, pnpm v10+ may fail with `ERR_PNPM_IGNORED_BUILDS`; run the equivalent Node commands directly or use `node scripts/run-tests.mjs`. See [coding-standards.md](coding-standards.md) §11.

## Domain Context

- Design system: 东方水墨·朱砂红 (Ink-and-Vermilion). Primary `#c53d43` (vermilion-500), accent `#4f46e5` (indigo-500), ink neutral scale.
- 11 locales: `en, zh-CN, zh-TW, es, ar, fr, pt-BR, de, ja, ko, ru`.
- `prototype/prototype.html` is the single authoritative high-fidelity prototype; `wireframes.html` documents states and breakpoints.
- `src/components/learn/quiz-dialog.tsx` and `src/components/practice/quiz-dialog.tsx` use distinct ids (`learn-quiz-dialog` / `practice-quiz-dialog`); list rendering must not reuse static ids.

## Important Constraints

- Core pages need no environment variables at runtime, but **production builds require `NEXT_PUBLIC_SITE_URL`** (an explicitly invalid value fails the build closed; `scripts/prepare-site-url.mjs` writes a documented fallback when absent). Optional variables (GA, Sentry, `BLOB_HANZI_READ_WRITE_TOKEN` + `BLOB_HANZI_STORE_ID` for opt-in cloud sync, `ANALYZE`, `MAX_BUNDLE_KB`, `NEXT_DIST_DIR`) are documented in `.env.example` and [01-overview.md](01-overview.md) §7. The app-scoped Blob names take precedence over SDK defaults (`BLOB_READ_WRITE_TOKEN` / `BLOB_STORE_ID`), which remain supported; without credentials `/api/progress` returns 503 and the app stays local-only. EdgeOne's `installCommand` is `npm install -g pnpm@11.24.0 && pnpm install` (platform-internal npm usage only). `next/font/google` (three Latin fonts) is the only network dependency at build time; the Chinese serif uses a system stack; offline `next build` may fail on font download (environment limitation, not a code defect).
- CSP and all security headers are injected centrally by `next.config.mjs` `headers()` for `/:path*`. `src/proxy.ts` is the Next.js 16 middleware (the old `middleware.ts` is deprecated): it negotiates the `/{locale}/` URL prefix, rewrites to the page, and injects `x-hanzi-locale` / `x-hanzi-path` headers. Do not remove it.
- CI lives in `.github/workflows/` (`ci.yml`: quality / coverage / e2e jobs; `deploy.yml`: Vercel; `release.yml`: auto GitHub Releases). The E2E (`pnpm test:e2e`), OpenAPI (`pnpm openapi:lint`) and documentation-link (`pnpm docs:links`) gates are active in CI. Coverage runs via `pnpm test:run --coverage` with thresholds in `vitest.config.ts`; see [git-workflow.md](git-workflow.md) §6.1.
- Historical `openspec/` paths inside `CHANGELOG.md` and archived documents are historical records — do not bulk-replace them.

## External Dependencies

- No third-party runtime API for core learning; the optional cloud backup uses Vercel Blob. Google Fonts (`next/font/google`) and Google Analytics domains are allowlisted in CSP.
- Deployment platforms: Vercel, Tencent Cloud EdgeOne Pages.
