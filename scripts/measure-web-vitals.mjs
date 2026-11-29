// scripts/measure-web-vitals.mjs v5.3.1
// OPT-15：用 Playwright + CDP 采集首页 LCP / CLS 基线；桌面与移动各跑两次。
// 用法：PERF_URL=http://127.0.0.1:3000/en/ node scripts/measure-web-vitals.mjs
import { chromium } from '@playwright/test';

const url = process.env.PERF_URL ?? 'http://127.0.0.1:3000/en/';
const executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE;

const profiles = [
  { name: 'desktop', viewport: { width: 1280, height: 720 }, throttle: false },
  { name: 'mobile', viewport: { width: 390, height: 844 }, throttle: true },
];

const browser = await chromium.launch({
  ...(executablePath ? { executablePath } : {}),
});

for (const profile of profiles) {
  for (let run = 1; run <= 2; run += 1) {
    const context = await browser.newContext({ viewport: profile.viewport });
    const page = await context.newPage();
    if (profile.throttle) {
      // 移动基线：150ms RTT、1.6Mbps 下行、750Kbps 上行、4 倍 CPU 降速。
      const client = await context.newCDPSession(page);
      await client.send('Network.emulateNetworkConditions', {
        offline: false,
        latency: 150,
        downloadThroughput: (1.6 * 1024 * 1024) / 8,
        uploadThroughput: (750 * 1024) / 8,
      });
      await client.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    }
    await page.addInitScript(() => {
      const state = { lcp: 0, cls: 0, lcpElement: 'n/a' };
      window.__perfState = state;
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (entry.startTime <= state.lcp) continue;
          state.lcp = entry.startTime;
          const element = entry.element;
          state.lcpElement = element
            ? `${element.tagName.toLowerCase()}${element.id ? `#${element.id}` : ''}`.slice(0, 120)
            : 'n/a';
        }
      }).observe({ type: 'largest-contentful-paint', buffered: true });
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (!entry.hadRecentInput) state.cls += entry.value;
        }
      }).observe({ type: 'layout-shift', buffered: true });
    });
    await page.goto(url, { waitUntil: 'load' });
    await page.waitForTimeout(3000);
    const metrics = await page.evaluate(() => ({
      lcp: Number(window.__perfState.lcp.toFixed(0)),
      cls: Number(window.__perfState.cls.toFixed(4)),
      lcpElement: window.__perfState.lcpElement,
    }));
    console.log(`${profile.name} run${run}: ${JSON.stringify(metrics)}`);
    await context.close();
  }
}

await browser.close();
