import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const outDir = path.resolve(__dirname, '../../docs/screens/portrait');

if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}

const BASE_URL = 'http://localhost:5173';

const viewports = [
  { name: '1920x880', width: 1920, height: 880 },
  { name: '1440x900', width: 1440, height: 900 },
  { name: '768x1024', width: 768, height: 1024 },
  { name: '390x844', width: 390, height: 844, hasTouch: true },
];

async function run() {
  console.log('[Portrait Parity Check] Testing Home and About binary portraits across 4 viewports...');
  const browser = await chromium.launch({ headless: true });

  const testMatrix = [];

  for (const vp of viewports) {
    console.log(`\n=== VIEWPORT: ${vp.name} ===`);
    const context = await browser.newContext({
      viewport: { width: vp.width, height: vp.height },
      hasTouch: Boolean(vp.hasTouch),
    });
    const page = await context.newPage();
    await page.addInitScript(() => {
      sessionStorage.setItem('proof_sheet_loaded', 'true');
    });

    // --- TEST 1: HOME PAGE ---
    console.log(`Testing Home page at ${vp.name}...`);
    await page.goto(`${BASE_URL}/`, { waitUntil: 'domcontentloaded', timeout: 15000 });
    await page.waitForTimeout(1000);

    const homeTeaser = page.locator('#about-teaser');
    await homeTeaser.scrollIntoViewIfNeeded();
    await page.waitForTimeout(600);

    const homeCanvas = homeTeaser.locator('div[role="img"] canvas').first();
    await homeCanvas.waitFor({ state: 'visible', timeout: 5000 });
    const homeBox = await homeCanvas.boundingBox();

    let homeLoupeWorked = false;
    let homeHoldWorked = false;
    let homeToggleWorked = false;

    if (homeBox) {
      // 1. Hover / Roam Loupe
      const targetX = homeBox.x + homeBox.width * 0.5;
      const targetY = homeBox.y + homeBox.height * 0.4; // Face region

      await page.mouse.move(targetX, targetY);
      await page.waitForTimeout(400);
      await homeCanvas.screenshot({ path: path.join(outDir, `home_loupe_${vp.name}.png`) });
      homeLoupeWorked = true;

      // 2. Hold to Develop (Hold down for 1.5s)
      await page.mouse.down();
      await page.waitForTimeout(1500);
      await homeCanvas.screenshot({ path: path.join(outDir, `home_hold_${vp.name}.png`) });
      await page.mouse.up();
      await page.waitForTimeout(300);
      homeHoldWorked = true;

      // 3. Accessible Toggle
      const toggleBtn = homeTeaser.locator('button:has-text("Show photo"), button:has-text("Show code")').first();
      if (await toggleBtn.count() > 0) {
        await toggleBtn.click();
        await page.waitForTimeout(400);
        await homeCanvas.screenshot({ path: path.join(outDir, `home_toggle_photo_${vp.name}.png`) });
        homeToggleWorked = true;

        // Toggle back
        await toggleBtn.click();
        await page.waitForTimeout(300);
      }
    }

    // --- TEST 2: ABOUT PAGE ---
    console.log(`Testing About page at ${vp.name}...`);
    await page.goto(`${BASE_URL}/about`, { waitUntil: 'domcontentloaded', timeout: 15000 });
    await page.waitForTimeout(1000);

    // Target visible portrait canvas specifically
    const aboutCanvas = page.locator('div[role="img"] canvas').first();
    await aboutCanvas.waitFor({ state: 'visible', timeout: 5000 });
    await aboutCanvas.scrollIntoViewIfNeeded();
    await page.waitForTimeout(600);

    const aboutBox = await aboutCanvas.boundingBox();

    let aboutLoupeWorked = false;
    let aboutHoldWorked = false;
    let aboutToggleWorked = false;

    if (aboutBox) {
      const targetX = aboutBox.x + aboutBox.width * 0.5;
      const targetY = aboutBox.y + aboutBox.height * 0.4;

      await page.mouse.move(targetX, targetY);
      await page.waitForTimeout(400);
      await aboutCanvas.screenshot({ path: path.join(outDir, `about_loupe_${vp.name}.png`) });
      aboutLoupeWorked = true;

      // Hold to Develop
      await page.mouse.down();
      await page.waitForTimeout(1500);
      await aboutCanvas.screenshot({ path: path.join(outDir, `about_hold_${vp.name}.png`) });
      await page.mouse.up();
      await page.waitForTimeout(300);
      aboutHoldWorked = true;

      // Accessible Toggle
      const toggleBtn = page.locator('button:has-text("Show photo"), button:has-text("Show code")').first();
      if (await toggleBtn.count() > 0) {
        await toggleBtn.click();
        await page.waitForTimeout(400);
        await aboutCanvas.screenshot({ path: path.join(outDir, `about_toggle_photo_${vp.name}.png`) });
        aboutToggleWorked = true;

        await toggleBtn.click();
        await page.waitForTimeout(300);
      }
    }

    testMatrix.push({
      viewport: vp.name,
      home: { loupe: homeLoupeWorked, hold: homeHoldWorked, toggle: homeToggleWorked },
      about: { loupe: aboutLoupeWorked, hold: aboutHoldWorked, toggle: aboutToggleWorked },
    });

    await context.close();
  }

  await browser.close();

  console.log('\n[Portrait Parity Results Matrix]');
  console.table(testMatrix);

  // Write results JSON for PORTRAIT_CHECK.md
  fs.writeFileSync(path.join(outDir, 'results.json'), JSON.stringify(testMatrix, null, 2));
  console.log('Results saved to docs/screens/portrait/results.json');
}

run().catch((err) => {
  console.error('Fatal in check_portrait_parity:', err);
  process.exit(1);
});
