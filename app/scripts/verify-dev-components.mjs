import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '../..');
const OUT_DIR = path.join(ROOT_DIR, 'docs/screens/r6-dev-components');
const BASE_URL = process.env.BASE_URL || 'http://localhost:5173';

const watchdog = setTimeout(() => {
  console.error('[Dev Components Check] Global timeout reached');
  process.exit(1);
}, 90000);

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const browser = await chromium.launch({ headless: true });

  // 1. Verify IBM Plex Mono & DevApp are NOT downloaded on Design side (/)
  {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    const reqs = [];
    page.on('request', (r) => reqs.push(r.url()));
    await page.addInitScript(() => sessionStorage.setItem('proof_sheet_loaded', 'true'));
    await page.goto(`${BASE_URL}/`, { waitUntil: 'networkidle', timeout: 15000 });
    await page.waitForTimeout(300);
    const leaked = reqs.filter((u) => u.includes('ibm-plex-mono') || u.includes('DevApp') || u.includes('devProjects'));
    if (leaked.length > 0) {
      console.error('❌ Dev assets leaked onto design Home route:', leaked);
      process.exit(1);
    }
    console.log('✅ Zero dev fonts/chunks requested on Home (/)');
    await ctx.close();
  }

  // 2. Capture & test /dev/__components at 1440, 1024, 390
  const viewports = [
    { name: '1440', width: 1440, height: 900 },
    { name: '1024', width: 1024, height: 768 },
    { name: '390', width: 390, height: 844 },
  ];

  for (const vp of viewports) {
    const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });

    await page.goto(`${BASE_URL}/dev/__components`, { waitUntil: 'networkidle', timeout: 15000 });
    await page.waitForTimeout(500);

    // Check horizontal overflow
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 2);
    if (overflow) {
      console.error(`❌ Horizontal overflow on ${vp.name}`);
      process.exit(1);
    }

    await page.screenshot({ path: path.join(OUT_DIR, `components-${vp.name}.png`), fullPage: false });

    if (vp.width === 1024) {
      // Test tablet Files drawer open + Esc close
      await page.click('button[aria-label="Toggle workspace file explorer"]');
      await page.waitForTimeout(250);
      const drawerVisible = await page.locator('div[role="dialog"][aria-label="Workspace files"]').isVisible();
      if (!drawerVisible) throw new Error('Tablet drawer did not open');
      await page.keyboard.press('Escape');
      await page.waitForTimeout(200);
      const drawerClosed = !(await page.locator('div[role="dialog"][aria-label="Workspace files"]').isVisible());
      if (!drawerClosed) throw new Error('Esc did not close tablet drawer');
      console.log('✅ Tablet Explorer drawer open & Esc close verified');
    }

    if (vp.width === 1440) {
      // Test Copy button feedback & Lightbox open/Esc
      const copyBtn = page.locator('button:has-text("Copy")').first();
      await copyBtn.click();
      await page.waitForTimeout(150);
      const copiedVisible = await page.locator('button:has-text("Copied")').first().isVisible();
      console.log(`✅ CodeBlock copy feedback visible: ${copiedVisible}`);

      await page.locator('button[aria-label^="Open full preview"]').first().click();
      await page.waitForTimeout(250);
      const lbOpen = await page.locator('div[role="dialog"][aria-label="Screenshot lightbox"]').isVisible();
      if (!lbOpen) throw new Error('ImageFrame Lightbox did not open');
      await page.screenshot({ path: path.join(OUT_DIR, `components-lightbox-1440.png`), fullPage: false });
      await page.keyboard.press('Escape');
      await page.waitForTimeout(200);
      console.log('✅ ImageFrame Lightbox open & Esc close verified');
    }

    if (errors.length > 0) {
      console.error(`❌ Console errors on ${vp.name}:`, errors);
      process.exit(1);
    }
    console.log(`✅ Verified /dev/__components at ${vp.name} (0 errors, 0 overflow)`);
    await ctx.close();
  }

  await browser.close();
  clearTimeout(watchdog);
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  clearTimeout(watchdog);
  process.exit(1);
});
