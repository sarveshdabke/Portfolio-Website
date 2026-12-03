import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '../..');
const BASE_URL = process.env.BASE_URL || 'http://localhost:5173';

const watchdog = setTimeout(() => {
  console.error('[Dev Isolation Check] Global timeout 90s reached.');
  process.exit(1);
}, 90000);

function luminance(hex) {
  const clean = hex.replace('#', '');
  const [r, g, b] = [0, 2, 4].map((i) => {
    const v = parseInt(clean.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(fg, bg) {
  const l1 = luminance(fg);
  const l2 = luminance(bg);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return Number(((lighter + 0.05) / (darker + 0.05)).toFixed(2));
}

async function main() {
  // 1. Verify WCAG AA Contrast on all Dev tokens
  const bgs = { bg: '#121110', panel: '#191716', surface: '#211E1C' };
  const fgs = {
    text: '#EEE7D7',
    muted: '#B8B0A0',
    dim: '#968E7F',
    accent: '#FF6B35',
    synOrange: '#FF7849',
    synSand: '#E6C78A',
    synSage: '#9DC183',
    synRose: '#E0919E',
    synPaper: '#D8CFC0',
  };

  console.log('=== Dev Token WCAG AA Contrast Matrix ===');
  const contrastFailures = [];
  for (const [bgName, bgHex] of Object.entries(bgs)) {
    for (const [fgName, fgHex] of Object.entries(fgs)) {
      const ratio = contrastRatio(fgHex, bgHex);
      const pass = ratio >= 4.5;
      if (!pass) contrastFailures.push(`${fgName}(${fgHex}) on ${bgName}(${bgHex}) = ${ratio}:1`);
      console.log(`  ${fgName} on ${bgName}: ${ratio}:1 (${pass ? 'PASS AA' : 'FAIL'})`);
    }
  }
  if (contrastFailures.length > 0) {
    console.error('Contrast failures:', contrastFailures);
    process.exit(1);
  }

  // 2. Network & DOM Isolation Check in Chromium
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  page.setDefaultTimeout(15000);

  const consoleErrors = [];
  page.on('pageerror', (err) => consoleErrors.push(err.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });

  const designRequests = [];
  page.on('request', (req) => designRequests.push(req.url()));

  await page.addInitScript(() => sessionStorage.setItem('proof_sheet_loaded', 'true'));
  await page.goto(`${BASE_URL}/`, { waitUntil: 'networkidle', timeout: 15000 });
  await page.waitForTimeout(400);

  const designSideAttr = await page.evaluate(() => document.documentElement.getAttribute('data-side'));
  const devChunksOnHome = designRequests.filter(
    (u) => u.includes('/src/dev/') || u.includes('DevApp') || u.includes('dev.css') || u.includes('dev-manifest') || u.includes('ibm-plex-mono')
  );

  console.log(`\n[Home /] data-side="${designSideAttr}", devRequests=${devChunksOnHome.length}`);
  if (designSideAttr !== 'design' || devChunksOnHome.length > 0) {
    console.error('Isolation breach on Home:', { designSideAttr, devChunksOnHome });
    process.exit(1);
  }

  // Navigate to /dev
  await page.goto(`${BASE_URL}/dev`, { waitUntil: 'networkidle', timeout: 15000 });
  await page.waitForTimeout(500);

  const devState = await page.evaluate(() => {
    return {
      side: document.documentElement.getAttribute('data-side'),
      hasDevRoot: Boolean(document.querySelector('[data-dev-root]')),
      hasToolbarAside: Boolean(document.querySelector('aside button[aria-label="Open design tools"]')),
      hasDesignFooter: Boolean(document.querySelector('footer')),
      text: document.body.innerText,
    };
  });

  console.log(`[Dev /dev] side="${devState.side}", devRoot=${devState.hasDevRoot}, toolbarMounted=${devState.hasToolbarAside}`);
  if (devState.side !== 'dev' || !devState.hasDevRoot || devState.hasToolbarAside) {
    console.error('Dev isolation check failed:', devState);
    process.exit(1);
  }

  // Sub-route checks & return to design
  for (const r of ['/dev/phishguard-ai', '/dev/about', '/dev/contact', '/dev/unknown-404']) {
    await page.goto(`${BASE_URL}${r}`, { waitUntil: 'networkidle', timeout: 15000 });
    await page.waitForTimeout(200);
  }
  await page.goto(`${BASE_URL}/`, { waitUntil: 'networkidle', timeout: 15000 });
  await page.waitForTimeout(300);
  const restoredSide = await page.evaluate(() => document.documentElement.getAttribute('data-side'));

  console.log(`[Restored /] side="${restoredSide}", consoleErrors=${consoleErrors.length}`);
  await browser.close();

  if (restoredSide !== 'design' || consoleErrors.length > 0) {
    console.error('Errors or restore failure:', { restoredSide, consoleErrors });
    process.exit(1);
  }

  console.log('\n✅ [R6-3 Architecture & Isolation Check] PASSED');
  clearTimeout(watchdog);
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  clearTimeout(watchdog);
  process.exit(1);
});
