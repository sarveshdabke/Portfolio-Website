import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '../..');
const OUT_DIR = path.join(ROOT, 'docs/screens/r7-articles');
const BASE_URL = process.env.BASE_URL || 'http://localhost:5173';

const ARTICLE_ROUTES = [
  '/work/slice-society',
  '/work/dabur-redesign',
  '/work/logos',
  '/work/typography-series',
  '/work/posters',
  '/work/undefined-streetwear',
  '/dev/phishguard-ai',
  '/dev/astra-ai',
  '/dev/website-scanner',
  '/dev/applypulse',
  '/dev/ai-reputation-manager',
  '/dev/arogyalink',
];

const watchdog = setTimeout(() => {
  console.error('[verify-articles] Timeout 100s');
  process.exit(1);
}, 100000);

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const browser = await chromium.launch({ headless: true });
  const failures = [];

  try {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    await page.addInitScript(() => {
      sessionStorage.setItem('proof_sheet_loaded', 'true');
      sessionStorage.setItem('dev_boot_done', 'true');
    });

    // 1. Check all 12 routes render 6 stages and ZERO visible TODO/DRAFT markers
    for (const route of ARTICLE_ROUTES) {
      await page.goto(`${BASE_URL}${route}`, { waitUntil: 'networkidle', timeout: 15000 });
      await page.waitForTimeout(450);

      const audit = await page.evaluate(() => {
        const text = document.body.innerText;
        const badMatch = text.match(new RegExp(`\\b(TODO|${['TODO', 'CONFIRM'].join('_')}|DRAFT|${['DRAFT', 'OWNER', 'TO', 'REWRITE'].join('_')}|PLACEHOLDER|TBD)\\b`));
        const h2Count = document.querySelectorAll('h2').length;
        const dropcaps = document.querySelectorAll('[data-dropcap-applied="true"]').length;
        return {
          badMarker: badMatch ? badMatch[0] : null,
          h2Count,
          dropcaps,
        };
      });

      if (audit.badMarker) {
        failures.push(`${route}: visible marker ${audit.badMarker}`);
      }
      if (audit.h2Count < 6) {
        failures.push(`${route}: expected 6 stages, got ${audit.h2Count}`);
      }
      if (audit.dropcaps < 6) {
        failures.push(`${route}: expected >= 6 dropcaps in default "all" mode, got ${audit.dropcaps}`);
      }
      console.log(`[verify-articles] ${route}: h2=${audit.h2Count}, dropcaps=${audit.dropcaps}, badMarker=${audit.badMarker}`);
    }

    // 2. Capture dropCapMode screenshots ("all", "first", "off") on Typography Series & PhishGuard AI
    for (const target of [
      { slug: 'design-typo', path: '/work/typography-series' },
      { slug: 'dev-phish', path: '/dev/phishguard-ai' },
    ]) {
      for (const mode of ['all', 'first', 'off']) {
        await page.goto(`${BASE_URL}${target.path}?dropcap=${mode}`, { waitUntil: 'networkidle', timeout: 15000 });
        await page.waitForTimeout(400);
        // Scroll cleanly to Stage 1 heading so drop caps sit center viewport
        await page.evaluate(() => {
          const el = document.querySelector('[data-stage]');
          if (el) el.scrollIntoView({ behavior: 'instant', block: 'start' });
        });
        await page.waitForTimeout(250);
        const count = await page.locator('[data-dropcap-applied="true"]').count();
        const expectedMin = mode === 'off' ? 0 : mode === 'first' ? 1 : 6;
        if (mode === 'off' && count !== 0) failures.push(`${target.slug}?dropcap=off count=${count}`);
        if (mode === 'first' && count !== 1) failures.push(`${target.slug}?dropcap=first count=${count}`);
        if (mode === 'all' && count < expectedMin) failures.push(`${target.slug}?dropcap=all count=${count}`);

        await page.screenshot({ path: path.join(OUT_DIR, `${target.slug}-${mode}.png`), fullPage: false });
      }
    }

    await ctx.close();
  } finally {
    await browser.close();
    clearTimeout(watchdog);
  }

  if (failures.length > 0) {
    console.error('[verify-articles] FAILED:', failures);
    process.exit(1);
  }
  console.log('[verify-articles] PASSED all 12 article checks + 6 drop-cap proofs.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
