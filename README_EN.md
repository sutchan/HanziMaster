# HanziMaster 汉字大师 v5.3.9

[English](README_EN.md) | [简体中文](README.md)

[![CI](https://github.com/Tanox/HanziMaster/actions/workflows/ci.yml/badge.svg)](https://github.com/Tanox/HanziMaster/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
![Node](https://img.shields.io/badge/node-24.11.0-339933)
![pnpm](https://img.shields.io/badge/pnpm-%E2%89%A511-F9AD00)
![Next.js](https://img.shields.io/badge/Next.js-16.4.6-black)
![React](https://img.shields.io/badge/React-19.3.1-61DAFB)
![i18n](https://img.shields.io/badge/i18n-11%20Locales-8A2BE2)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING_EN.md)

HanziMaster is a local-first app built around **practicing Chinese character writing**: follow stroke-order demos, write by hand in Tian-zi-ge grids, and reinforce with pinyin quizzes. Progress stays in browser localStorage by default, with no accounts; an optional sync code can write backups to a private Vercel Blob store (returns 503 and falls back to local-only when unconfigured). There is no AI backend.

## Preview

| Home (light / dark) | Learn · Practice |
| --- | --- |
| ![Home light](docs/assets/screenshots/home-light.png) ![Home dark](docs/assets/screenshots/home-dark.png) | ![Learn](docs/assets/screenshots/learn.png) ![Practice](docs/assets/screenshots/practice.png) |

## Features

- **Stroke & Structure Feedback** — clear stroke-order guidance and structure hints.
- **Multiple Learning Modes** — basic learning, handwriting practice, pinyin quizzes, progress tracking.
- **Tian-zi-ge Writing Practice** — Canvas handwriting with mouse/touch/stylus support and pronunciation playback.
- **Pinyin Quiz** — 4-choice test with live correct/incorrect stats and accuracy analysis.
- **Personalized Progress** — persisted results; streak days, accuracy, and weekly activity charts.
- **11 Languages** — Simplified/Traditional Chinese, English, Japanese, Korean, Spanish, French, German, Portuguese, Arabic, Russian.
- **Dark Mode** — follow system or switch manually (light / dark / system).
- **Ink-and-Vermilion Design System** — ink / vermilion / indigo scales with a single, layered token source (`globals.css @theme` + `styles/theme-colors.css`).
- **Mobile Friendly** — fully optimized for phones and tablets.

## Getting Started

### Prerequisites

| Tool | Requirement | Notes |
|------|-------------|-------|
| Node.js | `24.11.0` | Exact pin in `package.json` `engines.node`, matching `.nvmrc` |
| Package manager | pnpm `>= 11` | enforced (`preinstall: npx only-allow pnpm`, `.npmrc`) |
| Browser | Latest Chrome / Firefox / Safari / Edge | development and manual testing |

### Install & Run

```bash
git clone <repository-url>
cd HanziMaster
pnpm install
pnpm dev
```

Open `http://localhost:3000`. Production build:

```bash
pnpm build
pnpm start
```

### Configuration

- Core pages need no environment variables; copy `.env.example` to `.env.local` (gitignored) to enable optional features.
- **Production builds require an explicit `NEXT_PUBLIC_SITE_URL=https://<your-domain>`** (no trailing slash); an explicitly invalid value fails the build closed, preventing canonical / hreflang / sitemap from pointing at a fallback domain. Local development may leave it empty and falls back to `http://localhost:3000`.
- Optional cloud sync: set `BLOB_HANZI_READ_WRITE_TOKEN` / `BLOB_HANZI_STORE_ID` (the SDK defaults `BLOB_READ_WRITE_TOKEN` / `BLOB_STORE_ID` are also accepted). Without them `/api/progress` returns 503 and the app stays local-only.
- See [.env.example](.env.example) and [docs/01-overview.md](docs/01-overview.md) §7 for GA4 / Sentry / bundle analysis variables.

### Entry Points

- `/` feature intro and the Eight Principles of Yong; `/learn` 12 characters with pronunciation, stroke order and quizzes; `/practice` Tian-zi-ge writing and pinyin quizzes.
- The gear icon in the header opens settings: theme (light / dark / system), 11 languages, motion/haptics, progress import/export and optional sync-code cloud backup.
- URL locale prefixes are negotiated by `src/proxy.ts` (e.g. `/zh-CN/learn`); see the [user guide](docs/08-user-guide.md) for step-by-step instructions.
- Developer entry points: `/api/health`, `/api/progress` (POST only), and the machine-readable [OpenAPI spec](docs/openapi.yaml).

### Common Scripts

| Command | Description |
|---------|-------------|
| `pnpm dev` | Dev server (HMR) |
| `pnpm build` | Production build |
| `pnpm start` | Production server (port 3000) |
| `pnpm typecheck` | Type check (ensures `cache/` exists, then runs `tsc --noEmit`) |
| `pnpm lint` | ESLint (`eslint .`) |
| `pnpm lint:fix` | ESLint auto-fix |
| `pnpm test` | Unit tests (Vitest) |
| `pnpm test:watch` | Watch mode |
| `pnpm test:run` | Test wrapper (test log in `log/test-out.log`, coverage in `cache/coverage/`, forwards `--coverage`) |
| `pnpm test:e2e` / `pnpm e2e` | Playwright E2E tests (currently only `e2e/a11y.spec.ts`, incl. axe assertions) |
| `pnpm e2e:ui` | E2E UI debug mode |
| `pnpm check:lines` | Source line-count gate (≤ 200 lines) |
| `pnpm check:root` | Root cleanliness gate (no temp scripts/artifacts in repo root) |
| `pnpm check:csp` | Consistency gate for security headers in `next.config.mjs` and `edgeone.json` |
| `pnpm bundle:check` | Bundle size budget gate |
| `pnpm i18n:lint` | 11-locale and extension-module key/placeholder parity check |
| `pnpm docs:links` | Validate Markdown relative links (report: `reports/doc-links.txt`, used by CI) |
| `pnpm openapi:lint` | Redocly lint for `docs/openapi.yaml` (used by CI) |
| `pnpm prototype:parity` | Prototype / production parity check |
| `pnpm version:sync` / `pnpm version:check` | Sync / verify global version display (`version:check` used by CI) |
| `pnpm perf:vitals` | Web Vitals measurement |
| `pnpm analyze` | Bundle analysis |
| `pnpm format` | Prettier formatting |
| `pnpm security:audit` | Production dependency audit (`pnpm audit --prod --audit-level=high`) |
| `pnpm security:audit:dev` | Full audit (including dev chain) |
| `pnpm clean:tmp` / `clean:cache` / `clean:log` / `clean:all` | Clean fixed temp directories (supports `--dry-run`) |

Type check: `pnpm exec tsc --noEmit`. If you hit `ERR_PNPM_IGNORED_BUILDS` locally, see [docs/coding-standards.md](docs/coding-standards.md) §11 for equivalent Node commands.

> pnpm is enforced: `npm install` / `yarn` are blocked by the `preinstall` hook; the repo only has `pnpm-lock.yaml`.

## Project Structure

```
src/
├── app/                     # App Router: page / learn / practice + privacy / terms
│   ├── error.tsx / loading.tsx / not-found.tsx / global-error.tsx
│   ├── api/health/route.ts  # Health check endpoint
│   ├── api/progress/route.ts # Optional cloud sync (POST {code, backup?}, GET 405)
│   ├── manifest.ts / robots.ts / sitemap.ts / llms.txt/route.ts
│   ├── globals.css          # Semantic design tokens (@theme)
│   └── styles/              # utilities.css / keyframes.css / rtl.css
├── components/              # ui/ learn/ practice/ state/ + shared components
│   ├── ui/                  # button / badge / dialog / tooltip
│   ├── learn/ · practice/   # Page-specific components
│   └── state/               # EmptyState / ErrorState / LoadingSpinner
├── hooks/                   # use-progress / use-pronunciation / use-haptic …
├── content/                 # Legal copy (EN / zh, sectioned)
└── lib/                     # characters / storage / utils / version / progress-utils
    ├── i18n/                # index + translate + 11 language packs + extensions/
    └── __tests__/           # Pure logic unit tests

e2e/                         # Playwright E2E tests (only a11y.spec.ts)
prototype/                   # 11 HTML / 12 CSS / 13 JS / 5 md (all source files ≤200 lines)
docs/                        # 23 Markdown specs + openapi.yaml (entry: docs/index.md)
scripts/                     # 18 Node tool scripts (see docs/03-development.md §3)
tmp/                         # Session scratch files (gitignored, clear after use)
cache/                       # Regenerable caches: TS incremental / Vitest cache & coverage / Playwright artifacts (gitignored)
log/                         # Runtime logs: test output, etc. (gitignored)
reports/                     # Formal verification artifacts (gitignored)
.github/workflows/           # ci.yml (quality / coverage / e2e jobs, incl. OpenAPI and doc-link gates)
                             # deploy.yml (Vercel) / release.yml (auto release)
```

The three page roots (`src/app/page.tsx` / `learn/page.tsx` / `practice/page.tsx`) are Server shells; their interactive kernels in `src/components/pages/*-page.tsx` are Client Components. CSP and security headers are injected centrally by `next.config.mjs` `headers()`; `src/proxy.ts` is the Next.js 16 middleware for URL-level i18n prefix negotiation and request-header injection. Full tree: [docs/01-overview.md](docs/01-overview.md) §6.

## Version & Build Identifier

`package.json` `version` is the single source of truth. `next.config.mjs` reads it at dev/build time and injects `NEXT_PUBLIC_APP_VERSION` plus a build-time `NEXT_PUBLIC_BUILD_ID` (`yymmddhhmm`); `src/lib/version.ts` exposes them. The footer (`#site-footer` / `#footer-version`) and mobile drawer (`#drawer-version`) show `vX.Y.Z · build yymmddhhmm`. All 11 `footer.copyright` translations use the `{{versionLabel}}` placeholder, so releases never require editing translation files. See [docs/03-development.md](docs/03-development.md) §4.

## Core Pages

| Page | Route | Description |
|------|-------|-------------|
| Home | `/` | Feature introduction, 永字八法 (Eight Principles of Yong) demo |
| Learn | `/learn` | 12 basic characters, pronunciation, stroke order, quiz, keyboard navigation |
| Practice | `/practice` | Handwriting practice, pinyin quiz, real progress statistics |
| Privacy Policy | `/privacy` | Data collection and processing |
| Terms of Service | `/terms` | Terms of use and disclaimer |
| Health check | `/api/health` | App status, version and build ID |
| Cloud progress | `/api/progress` | Optional: `POST { code, backup? }` reads/writes progress backups in a private Vercel Blob store (omit `backup` to read, include it to write); `GET` returns 405, and missing Blob credentials return 503 with local-only fallback |

## Tech Stack

| Area | Technology |
|------|------------|
| Framework | Next.js `16.4.6` (App Router) + React / React DOM `19.3.1` |
| Language | TypeScript `6.0.3` (strict) |
| Styling | Tailwind CSS `4.3.4` + `@tailwindcss/postcss 4.3.4` |
| Components | shadcn `4.23.0` + on-demand `@radix-ui` subpackages (dialog / slot / tooltip), lucide-react `1.76.0` icons |
| Error monitoring | `@sentry/nextjs 11.11.0` (zero overhead without a DSN) |
| Fonts | `next/font/google` loads only Space Grotesk / Playfair Display / JetBrains Mono; `--font-serif` is the system Chinese serif stack in `src/app/globals.css`, not loaded via next/font |
| i18n | Custom i18n Context, 11 languages, `TranslationKey` union type |
| Testing | Vitest + `@vitest/coverage-v8` `5.1.1` + jsdom + Testing Library (62 unit test files; case count from `pnpm test`) + Playwright `1.65.1` (E2E: only `e2e/a11y.spec.ts`) |
| Lint / Format | ESLint `10.15.0` (flat config) + Prettier `3.10.1` |
| API spec | `@redocly/cli 2.84.0` lints `docs/openapi.yaml` in CI |
| Deployment | Vercel / Tencent Cloud EdgeOne Pages |

## Development Standards

The following documents are the single authorities; this page does not redefine their rules:

| Topic | Document |
|-------|----------|
| Documentation hub, terminology & formatting | [docs/index.md](docs/index.md) |
| Code style, naming, directory layout, i18n, design tokens, version sync, quality gates | [docs/coding-standards.md](docs/coding-standards.md) |
| Commit message format & types | [docs/commit-template.md](docs/commit-template.md) |
| Branches, PRs, code review, release | [docs/git-workflow.md](docs/git-workflow.md) |
| Development environment & commands | [docs/03-development.md](docs/03-development.md) |
| Testing conventions | [docs/06-testing.md](docs/06-testing.md) |
| Contribution entry point | [CONTRIBUTING.md](CONTRIBUTING.md) |
| Task backlog (single source) | [docs/tasks.md](docs/tasks.md) |

Commits follow Conventional Commits: `<type>: <description>` with `feat` / `fix` / `docs` / `style` / `refactor` / `perf` / `test` / `build` / `ci` / `chore`. Every change bumps at least a patch version.

## Supported Languages

简体中文 · 繁體中文 · English · 日本語 · 한국어 · Español · Français · Deutsch · Português · العربية · Русский

## Deployment

Core pages need **no runtime environment variables**, but **production builds require an explicit `NEXT_PUBLIC_SITE_URL`** (an invalid value fails the build closed); optional variables (GA / Sentry / Vercel Blob / bundle analysis) are documented in [.env.example](.env.example). `vercel.json` / `edgeone.json` configure static asset caching, security headers and the EdgeOne build command: EdgeOne `installCommand` is `npm install -g pnpm@11.24.0 && pnpm install` and `buildCommand` is `npm run build` (both `npm` usages are platform-internal; developers always use `pnpm`), with `.next` as the output directory. Vercel uses its default Next.js flow. Pre-deploy checklist: [docs/05-deployment.md](docs/05-deployment.md) §7. Without Blob credentials the sync endpoint returns 503 while core pages keep working locally.

> `next/font/google` is the only network dependency at build time (three Latin fonts only); the Chinese serif uses a system font stack. Offline builds may fail on font download (environment limitation, not a code defect).

## Accuracy and Disclaimer

Character data, pinyin, examples, stroke-order animations and structure hints are teaching aids maintained by this project. They may simplify or differ across conventions; for teaching, publishing or exam preparation, verify against authoritative dictionaries and standards. Pronunciation relies on browser built-in speech synthesis and varies by device and language. The app is provided "as is" without warranties to the extent permitted by law. See the deployed `/terms` and `/privacy` pages.

## License and Third-Party Notices

Released under the [MIT License](LICENSE); third-party dependency licenses are listed in [NOTICE](NOTICE). Contribution and security guidelines: [CONTRIBUTING.md](CONTRIBUTING.md), [CODE_OF_CONDUCT.md](.github/CODE_OF_CONDUCT.md), [SECURITY.md](.github/SECURITY.md), [SUPPORT.md](.github/SUPPORT.md), [PR template](.github/PULL_REQUEST_TEMPLATE.md).

© 2026 HanziMaster 汉字大师 v5.3.9
