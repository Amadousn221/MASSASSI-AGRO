import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';
const { chromium } = createRequire(process.env.MASSASSI_BROWSER_ROOT + '/package.json')('playwright');
const origin = 'http://127.0.0.1:4352';
const server = spawn(
  process.execPath,
  ['node_modules/next/dist/bin/next', 'start', '-H', '127.0.0.1', '-p', '4352'],
  { stdio: 'inherit' },
);
let browser;
try {
  for (let i = 0; i < 60; i++) {
    if (
      await fetch(origin + '/home/grocery-shop')
        .then((r) => r.ok)
        .catch(() => false)
    )
      break;
    await delay(500);
  }
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  for (const [profile, kbps, latency] of [
    ['4G', 9000, 60],
    ['3G', 1600, 150],
  ]) {
    const ctx = await browser.newContext({
      viewport: { width: 390, height: 844 },
      serviceWorkers: 'block',
    });
    const page = await ctx.newPage();
    const cdp = await ctx.newCDPSession(page);
    await cdp.send('Network.enable');
    await cdp.send('Network.emulateNetworkConditions', {
      offline: false,
      latency,
      downloadThroughput: (kbps * 1000) / 8,
      uploadThroughput: (kbps * 1000) / 16,
    });
    await page.goto(origin + '/home/grocery-shop', { waitUntil: 'domcontentloaded', timeout: 90000 });
    await page.locator('.gfp-card').first().waitFor({ timeout: 90000 });
    const metrics = await page.evaluate(() => ({
      firstContentfulPaintMs: Math.round(
        performance.getEntriesByName('first-contentful-paint')[0]?.startTime,
      ),
      firstCardObservedMs: Math.round(performance.now()),
      transferredKB: Math.round(
        [
          ...performance.getEntriesByType('navigation'),
          ...performance.getEntriesByType('resource'),
        ].reduce((sum, r) => sum + r.transferSize, 0) / 1000,
      ),
    }));
    console.log(profile, metrics);
    assert.ok(metrics.firstContentfulPaintMs > 0);
    await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(() => document.activeElement.getAttribute('href')), '#contenu');
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => document.activeElement.id === 'contenu');
    await ctx.close();
  }
} finally {
  await browser?.close();
  server.kill();
}
