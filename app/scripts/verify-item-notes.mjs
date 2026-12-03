import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '../..');
const OUT_DIR = path.join(ROOT, 'docs/screens/r7-7-item-notes');
const BASE_URL = process.env.BASE_URL || 'http://localhost:5173';

const VIEWPORTS = [
  { name: '1920x880', width: 1920, height: 880 },
  { name: '390x844', width: 390, height: 844 },
];

const watchdog = setTimeout(() => {
  console.error('[verify-item-notes] Timeout 100s');
  process.exit(1);
}, 100000);

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const browser = await chromium.launch({ headless: true });
  const failures = [];

  try {
    for (const vp of VIEWPORTS) {
      const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
      const page = await ctx.newPage();
      await page.addInitScript(() => {
        sessionStorage.setItem('proof_sheet_loaded', 'true');
      });

      // 1. Direct Design Notes click on /work/posters (Wavelength)
      await page.goto(`${BASE_URL}/work/posters`, { waitUntil: 'networkidle', timeout: 15000 });
      await page.waitForTimeout(450);
      const posterNotesBtn = page.locator('button:has-text("Design notes")').first();
      await posterNotesBtn.click();
      await page.waitForTimeout(350);

      const check1 = await page.evaluate(() => {
        const heading = document.getElementById('item-notes-heading');
        const img = document.querySelector('[aria-labelledby="item-notes-heading"] img');
        return {
          title: heading?.textContent || '',
          imgLoaded: Boolean(img && img.complete && img.naturalWidth > 0),
          overflow: document.documentElement.scrollWidth - window.innerWidth,
        };
      });
      if (!check1.title || !check1.imgLoaded || check1.overflow > 2) {
        failures.push(`${vp.name} poster notes invalid: ${JSON.stringify(check1)}`);
      }
      await page.screenshot({ path: path.join(OUT_DIR, `notes-poster-${vp.name}.png`), fullPage: false });
      await page.keyboard.press('Escape');
      await page.waitForTimeout(250);
      const stillOpen = await page.locator('#item-notes-heading').count();
      if (stillOpen > 0) failures.push(`${vp.name}: Esc did not close poster Design notes`);

      // 2. Direct Design Notes click on /work/logos (Brewleaf)
      await page.goto(`${BASE_URL}/work/logos`, { waitUntil: 'networkidle', timeout: 15000 });
      await page.waitForTimeout(450);
      const logoNotesBtn = page.locator('button:has-text("Design notes")').first();
      await logoNotesBtn.click();
      await page.waitForTimeout(350);

      const check2 = await page.evaluate(() => {
        const heading = document.getElementById('item-notes-heading');
        const img = document.querySelector('[aria-labelledby="item-notes-heading"] img');
        return {
          title: heading?.textContent || '',
          imgLoaded: Boolean(img && img.complete && img.naturalWidth > 0),
          overflow: document.documentElement.scrollWidth - window.innerWidth,
        };
      });
      if (!check2.title || !check2.imgLoaded || check2.overflow > 2) {
        failures.push(`${vp.name} logo notes invalid: ${JSON.stringify(check2)}`);
      }
      await page.screenshot({ path: path.join(OUT_DIR, `notes-logo-${vp.name}.png`), fullPage: false });
      await page.keyboard.press('Escape');
      await page.waitForTimeout(200);

      await ctx.close();
    }
  } finally {
    await browser.close();
    clearTimeout(watchdog);
  }

  if (failures.length > 0) {
    console.error('[verify-item-notes] FAILED:', failures);
    process.exit(1);
  }
  console.log('[verify-item-notes] PASSED on 1920x880 and 390x844.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
