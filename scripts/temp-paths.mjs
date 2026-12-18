// scripts/temp-paths.mjs v5.3.6
// 临时文件目录单一来源：tmp/（会话临时）、cache/（可再生缓存）、log/（运行日志）、
// reports/（正式核验产物）。所有路径相对仓库根解析，脚本与配置统一从此导入；
// 禁止在仓库根直接创建临时文件。写入前调用 ensureManagedDirs() 自动创建目录。
// 直接执行 `node scripts/temp-paths.mjs` 只创建目录，不删除任何内容。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
export const TMP_DIR = path.join(ROOT, 'tmp');
export const CACHE_DIR = path.join(ROOT, 'cache');
export const LOG_DIR = path.join(ROOT, 'log');
export const REPORTS_DIR = path.join(ROOT, 'reports');
export const COVERAGE_DIR = path.join(CACHE_DIR, 'coverage');
export const VITE_CACHE_DIR = path.join(CACHE_DIR, 'vite');
export const TS_BUILD_INFO = path.join(CACHE_DIR, 'tsconfig.tsbuildinfo');
// Playwright 产物（失败 trace / 截图 / HTML 报告）同属可再生缓存，统一收进 cache/playwright/
export const PLAYWRIGHT_DIR = path.join(CACHE_DIR, 'playwright');
export const PLAYWRIGHT_RESULTS_DIR = path.join(PLAYWRIGHT_DIR, 'results');
export const PLAYWRIGHT_REPORT_DIR = path.join(PLAYWRIGHT_DIR, 'report');
// Next.js/Vercel/EdgeOne 预设要求构建目录默认为 .next；仅它是框架自有的固定例外。
export const NEXT_DIST_DIR = path.join(ROOT, process.env.NEXT_DIST_DIR || '.next');

// 顶层受管目录名（顺序即创建顺序）；供 .gitignore 对应规则与清洁度门禁共享
export const MANAGED_DIR_NAMES = Object.freeze(['tmp', 'cache', 'log', 'reports']);
// 供 ESLint / Vitest 等配置忽略受管目录的通配写法
export const MANAGED_DIR_GLOBS = Object.freeze(MANAGED_DIR_NAMES.map((name) => `${name}/**`));
export const MANAGED_DIRS = Object.freeze(MANAGED_DIR_NAMES.map((name) => path.join(ROOT, name)));

/** 将受管目录内的绝对路径转为相对仓库根的 posix 路径，供第三方配置使用 */
export const toRootRelative = (absPath) => path.relative(ROOT, absPath).split(path.sep).join('/');

export function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

export function ensureManagedDirs() {
  for (const dir of MANAGED_DIRS) ensureDir(dir);
  // Playwright 产物子目录随受管目录一并预创建；clean:cache 后再次执行会自动重建
  ensureDir(PLAYWRIGHT_RESULTS_DIR);
  ensureDir(PLAYWRIGHT_REPORT_DIR);
  return MANAGED_DIRS;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  ensureManagedDirs();
  console.log('managed dirs ready: tmp/, cache/, log/, reports/');
}
