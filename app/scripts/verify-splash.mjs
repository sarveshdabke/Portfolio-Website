import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '../..');
const OUT_DIR = path.join(ROOT_DIR, 'docs/screens/r8-splash');
const BASE_URL = process.env.BASE_URL || 'http://localhost:5173';

const watchdog = setTimeout(() => {
  console.error('[verify-splash] Global timeout 115s reached.');
  process.exit(1);
}, 115000);

function assert(cond, msg) {
  if (!cond) throw new Error(`ASSERTION FAILED: ${msg}`);
}

async function run() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const browser = await chromium.launch({ headless: true });
  const errors = [];

  // 1. Desktop 1440x900 first-visit frame sequence every ~400ms + transfer measurement
  {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    page.setDefaultTimeout(12000);
    page.on('pageerror', (e) => errors.push(`desk-first: ${e.message}`));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(`desk-first-console: ${m.text()}`); });

    let splashBytes = 0;
    page.on('response', async (res) => {
      try {
        if (res.url().includes('/splash/')) {
          const buf = await res.body();
          splashBytes += buf.length;
        }
      } catch {}
    });

    await page.goto(`${BASE_URL}/`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('[data-testid="splash-overlay"]', { timeout: 6000 });
    // Verify inert on app shell & Tab focuses Skip button first
    const tabFocusedSkip = await page.evaluate(async () => {
      const overlay = document.querySelector('[data-testid="splash-overlay"]');
      const inertEl = overlay?.nextElementSibling;
      return Boolean(overlay && inertEl?.inert);
    });
    assert(tabFocusedSkip, 'App shell must be inert while Splash is active');

    await page.keyboard.press('Tab');
    const focusedIsSkip = await page.evaluate(() => document.activeElement?.hasAttribute('data-splash-skip'));
    assert(focusedIsSkip, 'First Tab key press must reach Skip button');

    // Track frame deltas during signature writing & tile pop for SP3 perf telemetry
    await page.evaluate(() => {
      window.__splashFrames = [];
      let last = performance.now();
      function tick(now) {
        window.__splashFrames.push(now - last);
        last = now;
        if (window.__splashFrames.length < 240 && document.querySelector('[data-testid="splash-overlay"]')) {
          requestAnimationFrame(tick);
        }
      }
      requestAnimationFrame(tick);
    });

    const tStart = Date.now();
    const times = [0, 400, 800, 1200, 1600, 2000, 2400, 2800, 3200, 3600, 4000, 4400, 4800, 5200];
    for (const t of times) {
      const waitMs = t - (Date.now() - tStart);
      if (waitMs > 0) await page.waitForTimeout(waitMs);
      await page.screenshot({ path: path.join(OUT_DIR, `desk-first-${String(t).padStart(4, '0')}ms.png`) });
    }
    await page.waitForSelector('[data-testid="splash-overlay"]', { state: 'detached', timeout: 3500 });

    const frameStats = await page.evaluate(() => {
      const fs = (window.__splashFrames || []).slice(2);
      if (!fs.length) return { count: 0, avgMs: 0, maxMs: 0, droppedOver32ms: 0 };
      const avg = fs.reduce((a, b) => a + b, 0) / fs.length;
      return {
        count: fs.length,
        avgMs: Number(avg.toFixed(1)),
        maxMs: Number(Math.max(...fs).toFixed(1)),
        droppedOver32ms: fs.filter((x) => x > 32).length,
      };
    });
    const stillVisible = await page.locator('[data-testid="splash-overlay"]').count();
    assert(stillVisible === 0, 'First-visit splash should unmount cleanly around 5.0-5.5s');

    const h1Focused = await page.evaluate(() => document.activeElement?.tagName === 'H1');
    assert(h1Focused, 'Focus should move to main H1 after Splash ends');

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    assert(!overflow, 'No horizontal overflow on Home after Splash exit');

    // Test session reload -> zero splash
    await page.reload({ waitUntil: 'networkidle' });
    const reloadCount = await page.locator('[data-testid="splash-overlay"]').count();
    assert(reloadCount === 0, 'Reload within same session must not show Splash');

    console.log(`[verify-splash] 1. Desktop 1440 first-visit + reload PASS (splash asset transfer: ${(splashBytes / 1024).toFixed(1)} KB, frames=${JSON.stringify(frameStats)})`);
    await ctx.close();
  }

  // 2. Mobile 390x844 first-visit frame sequence
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
    const page = await ctx.newPage();
    page.on('pageerror', (e) => errors.push(`mob-first: ${e.message}`));
    await page.goto(`${BASE_URL}/`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('[data-testid="splash-overlay"]', { timeout: 6000 });

    const mobStart = Date.now();
    const mobTimes = [0, 800, 1600, 2600, 3600, 4400, 5200];
    for (const t of mobTimes) {
      const waitMs = t - (Date.now() - mobStart);
      if (waitMs > 0) await page.waitForTimeout(waitMs);
      await page.screenshot({ path: path.join(OUT_DIR, `mob-first-${String(t).padStart(4, '0')}ms.png`) });
    }
    await page.waitForSelector('[data-testid="splash-overlay"]', { state: 'detached', timeout: 3500 });
    const mobOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    assert(!mobOverflow, 'Mobile 390x844 must not overflow');
    console.log('[verify-splash] 2. Mobile 390 first-visit PASS');
    await ctx.close();
  }

  // 3. Returning visitor (< 7 days -> ~1.6s) vs > 7 days (~5.0s)
  {
    const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 } });
    const page = await ctx.newPage();
    await page.addInitScript(() => {
      localStorage.setItem('proof_sheet_last_seen', String(Date.now() - 2 * 24 * 60 * 60 * 1000));
    });
    await page.goto(`${BASE_URL}/`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(OUT_DIR, 'returning-0300ms.png') });
    await page.waitForTimeout(1700);
    const doneCount = await page.locator('[data-testid="splash-overlay"]').count();
    assert(doneCount === 0, 'Returning visitor splash should finish by ~2.0s');
    console.log('[verify-splash] 3a. Returning visitor (<7d) ~1.6s PASS');
    await ctx.close();

    // 3b. Expired > 7d visitor must get full ~5.0s sequence again
    const expCtx = await browser.newContext({ viewport: { width: 1366, height: 768 } });
    const expPage = await expCtx.newPage();
    await expPage.addInitScript(() => {
      localStorage.setItem('proof_sheet_last_seen', String(Date.now() - 8 * 24 * 60 * 60 * 1000));
    });
    await expPage.goto(`${BASE_URL}/`, { waitUntil: 'domcontentloaded' });
    await expPage.waitForSelector('[data-testid="splash-overlay"]', { timeout: 6000 });
    await expPage.waitForTimeout(2300);
    assert((await expPage.locator('[data-testid="splash-overlay"]').count()) === 1, 'Expired (>7d) visitor must play full 5.0s splash');
    await expPage.waitForSelector('[data-testid="splash-overlay"]', { state: 'detached', timeout: 4500 });
    console.log('[verify-splash] 3b. Expired (>7d) full splash PASS');
    await expCtx.close();

    // 3c. Slow/throttled network (delayed splash assets) must exit cleanly
    const slowCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const slowPage = await slowCtx.newPage();
    await slowPage.route('**/splash/**', async (route) => {
      await new Promise((r) => setTimeout(r, 900));
      await route.continue();
    });
    await slowPage.goto(`${BASE_URL}/`, { waitUntil: 'domcontentloaded' });
    await slowPage.waitForSelector('[data-testid="splash-overlay"]', { state: 'detached', timeout: 7500 });
    console.log('[verify-splash] 3c. Throttled slow-asset splash exit PASS');
    await slowCtx.close();
  }

  // 4. Reduced motion (~0.8s)
  {
    const ctx = await browser.newContext({ viewport: { width: 1920, height: 880 }, reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    await page.goto(`${BASE_URL}/`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(200);
    await page.screenshot({ path: path.join(OUT_DIR, 'reduced-motion-0200ms.png') });
    await page.waitForTimeout(1100);
    assert((await page.locator('[data-testid="splash-overlay"]').count()) === 0, 'Reduced-motion splash should finish cleanly by 1.3s');
    console.log('[verify-splash] 4. Reduced motion PASS');
    await ctx.close();
  }

  // 5. Skip methods: Skip button, Esc key, backdrop click (>0.8s), ?splash=off, and blocked splash assets
  {
    // Button skip
    let ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    let page = await ctx.newPage();
    await page.goto(`${BASE_URL}/`, { waitUntil: 'domcontentloaded' });
    await page.locator('[data-splash-skip]').click();
    assert((await page.locator('[data-testid="splash-overlay"]').count()) === 0, 'Button skip failed');
    await ctx.close();

    // Esc skip
    ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    page = await ctx.newPage();
    await page.goto(`${BASE_URL}/`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(200);
    await page.keyboard.press('Escape');
    assert((await page.locator('[data-testid="splash-overlay"]').count()) === 0, 'Esc skip failed');
    await ctx.close();

    // Backdrop click after 0.8s
    ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    page = await ctx.newPage();
    await page.goto(`${BASE_URL}/`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('[data-testid="splash-overlay"]', { timeout: 6000 });
    await page.waitForTimeout(950);
    await page.mouse.click(200, 200);
    await page.waitForTimeout(80);
    assert((await page.locator('[data-testid="splash-overlay"]').count()) === 0, 'Backdrop click skip after 0.8s failed');
    await ctx.close();

    // ?splash=off
    ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    page = await ctx.newPage();
    await page.goto(`${BASE_URL}/?splash=off`, { waitUntil: 'domcontentloaded' });
    assert((await page.locator('[data-testid="splash-overlay"]').count()) === 0, '?splash=off failed');
    await ctx.close();

    // Blocked splash assets graceful degradation
    ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    page = await ctx.newPage();
    await page.route('**/splash/**', (route) => route.abort());
    await page.goto(`${BASE_URL}/`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('[data-testid="splash-overlay"]', { state: 'detached', timeout: 7500 });
    assert((await page.locator('[data-testid="splash-overlay"]').count()) === 0, 'Splash with blocked images must still exit cleanly');
    await ctx.close();

    console.log('[verify-splash] 5. All skip controls, ?splash=off, and blocked-asset fallback PASS');
  }

  await browser.close();
  assert(errors.length === 0, `Page/console errors detected: ${errors.join('; ')}`);
  console.log('[verify-splash] ALL SPLASH GATES PASSED cleanly.');
  clearTimeout(watchdog);
  process.exit(0);
}

run().catch((err) => {
  console.error('[verify-splash] FAILED:', err);
  clearTimeout(watchdog);
  process.exit(1);
});
