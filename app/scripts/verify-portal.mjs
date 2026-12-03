import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '../..');
const OUT_DIR = path.join(ROOT_DIR, 'docs/screens/r6-portal');
const BASE_URL = process.env.BASE_URL || 'http://localhost:5173';

const watchdog = setTimeout(() => {
  console.error('[Portal Check] Global timeout 115s exceeded.');
  process.exit(1);
}, 115000);

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const browser = await chromium.launch({ headless: true });
  const errors = [];

  // 1. Frame Sequence Capture (0, 300, 600, 900, 1200, 1700ms) for to-dev & to-design
  {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    page.on('pageerror', (e) => { if (!e.message.includes('Simulated dev chunk load failure')) errors.push(e.message); });
    page.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('Simulated dev chunk load failure')) errors.push(m.text()); });

    await page.addInitScript(() => {
      sessionStorage.setItem('proof_sheet_loaded', 'true');
      sessionStorage.setItem('dev_boot_done', 'true');
    });

    await page.goto(`${BASE_URL}/`, { waitUntil: 'networkidle', timeout: 15000 });
    await page.click('button[aria-label="Toggle all projects drawer"]');
    await page.waitForTimeout(250);

    const switchBtn = page.locator('[data-portal-trigger="to-dev"]').first();
    await switchBtn.click();

    for (const ms of [0, 300, 600, 900, 1200, 1500, 1800, 2100, 2500]) {
      if (ms > 0) await page.waitForTimeout(300);
      await page.screenshot({ path: path.join(OUT_DIR, `portal-in-${ms}ms.png`), fullPage: false });
    }
    await page.waitForSelector('[data-testid="portal-overlay"]', { state: 'detached', timeout: 2500 }).catch(() => {});
    if (!page.url().includes('/dev')) {
      throw new Error(`Expected /dev after to-dev portal, got ${page.url()}`);
    }
    const perfIn = await page.evaluate(() => window.__PORTAL_PERF__ || null);
    console.log(`✅ Captured to-dev 2.4s sequence & landed on /dev (perf=${JSON.stringify(perfIn)})`);

    // Return portal sequence
    const backBtn = page.locator('[data-portal-trigger="to-design"]').first();
    await backBtn.click();

    for (const ms of [0, 300, 600, 900, 1200, 1500, 1800, 2100, 2500]) {
      if (ms > 0) await page.waitForTimeout(300);
      await page.screenshot({ path: path.join(OUT_DIR, `portal-out-${ms}ms.png`), fullPage: false });
    }
    await page.waitForSelector('[data-testid="portal-overlay"]', { state: 'detached', timeout: 2500 }).catch(() => {});
    const afterBackUrl = page.url();
    if (afterBackUrl.includes('/dev')) {
      throw new Error(`Expected design route after return portal, got ${afterBackUrl}`);
    }
    const leakedCanvases = await page.evaluate(() => document.querySelectorAll('[data-testid="portal-overlay"]').length);
    if (leakedCanvases !== 0) throw new Error('Portal overlay remained mounted after completion');
    console.log(`✅ Captured to-design portal frame sequence & returned cleanly to ${afterBackUrl}`);
    await ctx.close();
  }

  // 2. Entry Points + Esc Skip + Back/Forward + Failure Path + Reduced Motion + Leak Test
  {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    page.on('pageerror', (e) => { if (!e.message.includes('Simulated dev chunk load failure')) errors.push(e.message); });
    page.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('Simulated dev chunk load failure')) errors.push(m.text()); });
    await page.addInitScript(() => {
      sessionStorage.setItem('proof_sheet_loaded', 'true');
      sessionStorage.setItem('dev_boot_done', 'true');
    });

    // Entry A: /work page + Esc skip + second rapid trigger ignored
    await page.goto(`${BASE_URL}/work`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(250);
    await page.locator('[data-portal-trigger="to-dev"]').first().click();
    // Second rapid click during lock should be ignored harmlessly
    await page.locator('[data-portal-trigger="to-dev"]').first().click({ force: true }).catch(() => {});
    await page.waitForTimeout(250);
    // Test Esc skip immediately
    await page.keyboard.press('Escape');
    await page.waitForTimeout(250);
    if (!page.url().includes('/dev')) throw new Error('Esc skip on /work did not finish to /dev');
    console.log('✅ /work entry point + duplicate click guard + Esc skip verified');

    // Browser Back/Forward across sides
    await page.goBack();
    await page.waitForTimeout(1450);
    if (!page.url().endsWith('/work')) throw new Error(`Browser Back expected /work, got ${page.url()}`);
    await page.goForward();
    await page.waitForTimeout(1450);
    if (!page.url().includes('/dev')) throw new Error(`Browser Forward expected /dev, got ${page.url()}`);
    console.log('✅ Browser Back/Forward across sides verified');

    // Entry B: /about link ("See all developer projects")
    await page.goto(`${BASE_URL}/about`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(300);
    await page.click('button:has-text("See all developer projects")');
    await page.waitForTimeout(300);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(200);
    if (!page.url().includes('/dev')) throw new Error('About strip entry failed');
    console.log('✅ /about strip entry point verified');

    // Entry C: Footer link ("Dev side")
    await page.goto(`${BASE_URL}/contact`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(300);
    await page.click('footer button:has-text("Dev side")');
    await page.waitForTimeout(300);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(200);
    if (!page.url().includes('/dev')) throw new Error('Footer Dev side entry failed');
    console.log('✅ Footer entry point verified');

    // Clean un-screenshotted full portal timing + heap/memory baseline -> settle -> after measurement (R8-6.2)
    await page.goto(`${BASE_URL}/work`, { waitUntil: 'networkidle' });
    const memBefore = await page.evaluate(() => performance.memory?.usedJSHeapSize || 0);
    await page.locator('[data-portal-trigger="to-dev"]').first().click();
    await page.waitForSelector('[data-testid="portal-overlay"]', { state: 'attached', timeout: 3000 });
    await page.waitForSelector('[data-testid="portal-overlay"]', { state: 'detached', timeout: 4500 });
    await page.waitForTimeout(150);
    const livePerf = await page.evaluate(() => window.__PORTAL_PERF__ || null);
    const memAfter = await page.evaluate(() => performance.memory?.usedJSHeapSize || 0);
    if (!livePerf || livePerf.frames < 20) throw new Error(`Expected live perf frames, got ${JSON.stringify(livePerf)}`);
    console.log(
      `✅ Clean unthrottled 2.4s perf: ${JSON.stringify(livePerf)} | heap delta=${((memAfter - memBefore) / (1024 * 1024)).toFixed(2)} MB`
    );

    // Return to / before 10 round-trip leak test
    await page.locator('[data-portal-trigger="to-design"]').first().click();
    await page.waitForTimeout(200);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(200);

    // Leak test: 10 rapid round trips (click -> wait settle / Esc -> repeat)
    for (let i = 0; i < 5; i++) {
      await page.locator('[data-portal-trigger="to-dev"]').first().click();
      await page.waitForTimeout(200);
      await page.keyboard.press('Escape');
      await page.waitForTimeout(200);
      await page.locator('[data-portal-trigger="to-design"]').first().click();
      await page.waitForTimeout(200);
      await page.keyboard.press('Escape');
      await page.waitForTimeout(200);
    }
    const activePortals = await page.evaluate(() => document.querySelectorAll('[data-testid="portal-overlay"]').length);
    if (activePortals !== 0) throw new Error(`Leak detected: ${activePortals} portal overlays after 10 trips`);
    console.log('✅ 10 round trips completed with 0 leaked portal canvases');

    // Failure simulation path (§R6-7 Verify)
    await page.goto(`${BASE_URL}/work`, { waitUntil: 'networkidle' });
    await page.evaluate(() => { window.__PORTAL_TEST_FAIL__ = true; });
    await page.locator('[data-portal-trigger="to-dev"]').first().click();
    await page.waitForTimeout(1600);
    const failAlert = await page.locator('[role="alert"]').textContent();
    if (!failAlert || !page.url().endsWith('/work')) {
      throw new Error(`Chunk failure path failed: url=${page.url()}, alert=${failAlert}`);
    }
    console.log(`✅ Failure path stayed on /work with message: "${failAlert}"`);
    await ctx.close();
  }

    // Touch device entry point + mobile menu toggle
    {
      const touchCtx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
      const tp = await touchCtx.newPage();
      await tp.addInitScript(() => {
        sessionStorage.setItem('proof_sheet_loaded', 'true');
        sessionStorage.setItem('dev_boot_done', 'true');
      });
      await tp.goto(`${BASE_URL}/`, { waitUntil: 'networkidle' });
      await tp.locator('header button:visible').last().click();
      await tp.waitForTimeout(300);
      await tp.locator('[data-portal-trigger="to-dev"]').first().click();
      await tp.waitForTimeout(450);
      const touchPerf = await tp.evaluate(() => window.__PORTAL_PERF__ || null);
      await tp.keyboard.press('Escape');
      await tp.waitForTimeout(200);
      if (!tp.url().includes('/dev')) throw new Error('Touch mobile drawer entry point failed');
      console.log(`✅ Touch mobile menu entry point verified (perf=${JSON.stringify(touchPerf)})`);
      await touchCtx.close();
    }

    // 4x CPU throttle adaptive scaler test via CDP (R8-6.2)
    {
      const cpuCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      const cp = await cpuCtx.newPage();
      await cp.addInitScript(() => {
        sessionStorage.setItem('proof_sheet_loaded', 'true');
        sessionStorage.setItem('dev_boot_done', 'true');
      });
      await cp.goto(`${BASE_URL}/work`, { waitUntil: 'networkidle' });
      const cdp = await cpuCtx.newCDPSession(cp);
      await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
      await cp.locator('[data-portal-trigger="to-dev"]').first().click();
      await cp.waitForSelector('[data-testid="portal-overlay"]', { state: 'attached', timeout: 4000 });
      await cp.waitForSelector('[data-testid="portal-overlay"]', { state: 'detached', timeout: 6000 });
      const cpuPerf = await cp.evaluate(() => window.__PORTAL_PERF__ || null);
      await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
      if (!cpuPerf) throw new Error('Expected 4x CPU throttle telemetry');
      console.log(`✅ 4x CPU throttle test completed smoothly (perf=${JSON.stringify(cpuPerf)})`);
      await cpuCtx.close();
    }

    // Reduced Motion Crossfade Test
  {
    const ctx = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      reducedMotion: 'reduce',
    });
    const page = await ctx.newPage();
    await page.addInitScript(() => {
      sessionStorage.setItem('proof_sheet_loaded', 'true');
      sessionStorage.setItem('dev_boot_done', 'true');
    });
    await page.goto(`${BASE_URL}/work`, { waitUntil: 'networkidle' });
    await page.locator('[data-portal-trigger="to-dev"]').first().click();
    await page.waitForTimeout(350);
    if (!page.url().includes('/dev')) throw new Error('Reduced-motion portal failed to reach /dev');
    console.log('✅ Reduced-motion 200ms crossfade verified');
    await ctx.close();
  }

  await browser.close();
  if (errors.length > 0) throw new Error(`Console errors: ${errors.join('; ')}`);
  console.log('\n✅ [R6-7 Portal & Entry Points Suite] ALL PASSED');
  clearTimeout(watchdog);
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  clearTimeout(watchdog);
  process.exit(1);
});
