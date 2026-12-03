import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const APP_DIR = path.join(ROOT_DIR, 'app');
const OUT_DIR = path.join(ROOT_DIR, 'readme-assets');
const PORT = 4178;
const BASE_URL = `http://localhost:${PORT}`;

const { chromium } = await import(`file://${path.join(APP_DIR, 'node_modules/playwright/index.mjs')}`);
const sharp = require(path.join(APP_DIR, 'node_modules/sharp'));

const SHOTS = [
  { name: 'home-hero.webp', path: '/?splash=off', scrollY: 0, width: 1120, quality: 78 },
  { name: 'work-index.webp', path: '/work?splash=off', scrollY: 0, width: 1120, quality: 78 },
  { name: 'slice-society-case-study.webp', path: '/work/slice-society?splash=off', scrollY: 720, width: 1120, quality: 76 },
  { name: 'about-portrait.webp', path: '/about?splash=off', scrollY: 0, width: 1120, quality: 78 },
  { name: 'dev-workspace.webp', path: '/dev?splash=off', scrollY: 0, width: 1120, quality: 78 },
  { name: 'dev-project.webp', path: '/dev/phishguard-ai?splash=off', scrollY: 0, width: 1120, quality: 78 },
  { name: 'site-map.webp', path: '/site-map?splash=off', scrollY: 0, width: 1120, quality: 76 },
];

const watchdog = setTimeout(() => {
  console.error('[make-readme-assets] Timeout 100s exceeded.');
  process.exit(1);
}, 100000);

async function waitForServer(url, maxMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < maxMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 300));
  }
  throw new Error(`Preview server did not answer at ${url}`);
}

async function run() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const isWin = process.platform === 'win32';
  const preview = spawn(isWin ? 'npx.cmd' : 'npx', ['vite', 'preview', '--port', String(PORT), '--strictPort'], {
    cwd: APP_DIR,
    stdio: 'ignore',
    shell: isWin,
  });

  let browser;
  try {
    await waitForServer(BASE_URL);
    browser = await chromium.launch({ headless: true });
    const ctx = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      reducedMotion: 'reduce',
      deviceScaleFactor: 1,
    });
    const page = await ctx.newPage();
    await page.addInitScript(() => {
      sessionStorage.setItem('proof_sheet_loaded', 'true');
      sessionStorage.setItem('dev_boot_done', 'true');
      localStorage.setItem('portfolio_tools_hint_seen', 'true');
    });

    let totalBytes = 0;
    for (const s of SHOTS) {
      await page.goto(`${BASE_URL}${s.path}`, { waitUntil: 'networkidle', timeout: 15000 }).catch(() => {});
      await page.waitForFunction(() => !document.body.innerText.includes('Loading dev workspace...'), { timeout: 6000 }).catch(() => {});
      await page.evaluate(async (y) => {
        if (document.fonts && document.fonts.ready) await document.fonts.ready;
        window.scrollTo(0, y);
        const imgs = Array.from(document.images).filter((i) => !i.complete);
        await Promise.all(imgs.map((i) => new Promise((r) => { i.onload = r; i.onerror = r; setTimeout(r, 2500); })));
      }, s.scrollY);
      await page.waitForTimeout(450);

      // Develop part of binary portrait on About page for README visual clarity
      if (s.name === 'about-portrait.webp') {
        const canvas = page.locator('canvas').first();
        if (await canvas.count()) {
          const box = await canvas.boundingBox();
          if (box) await page.mouse.move(box.x + box.width * 0.56, box.y + box.height * 0.42);
          await page.waitForTimeout(350);
        }
      }

      const rawPng = await page.screenshot({ fullPage: false, animations: 'disabled' });
      const outPath = path.join(OUT_DIR, s.name);
      await sharp(rawPng).resize({ width: s.width }).webp({ quality: s.quality, effort: 5 }).toFile(outPath);
      const sz = fs.statSync(outPath).size;
      totalBytes += sz;
      console.log(`[make-readme-assets] ${s.name}: ${(sz / 1024).toFixed(1)} KB`);
    }

    await ctx.close();
    console.log(`[make-readme-assets] Total readme-assets/ size: ${(totalBytes / 1024).toFixed(1)} KB (${(totalBytes / (1024 * 1024)).toFixed(2)} MB)`);
    if (totalBytes > 1.5 * 1024 * 1024) {
      throw new Error(`readme-assets/ exceeded 1.5 MB budget (${totalBytes} bytes)`);
    }
  } finally {
    if (browser) await browser.close();
    if (preview.pid) {
      if (process.platform === 'win32') spawn('taskkill', ['/pid', String(preview.pid), '/f', '/t']);
      else preview.kill('SIGTERM');
    }
    clearTimeout(watchdog);
  }
}

run().catch((err) => {
  console.error('[make-readme-assets] Error:', err);
  clearTimeout(watchdog);
  process.exit(1);
});
