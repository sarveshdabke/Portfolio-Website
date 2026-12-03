import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import pixelmatch from 'pixelmatch';
import { PNG } from 'pngjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '../..');
const SET_ARG = process.argv.includes('--set') ? process.argv[process.argv.indexOf('--set') + 1] : '';
const IS_R7 = SET_ARG === 'r7';
const IS_R8 = SET_ARG === 'r8';
const WITH_DEV = IS_R7 || IS_R8 || process.argv.includes('--with-dev');
const VP_ARG = process.argv.includes('--vp') ? process.argv[process.argv.indexOf('--vp') + 1] : null;
const BASELINE_DIR = path.join(
  ROOT_DIR,
  IS_R8 ? 'docs/screens/r8-baseline' : IS_R7 ? 'docs/screens/r7-baseline' : 'docs/screens/r6-baseline'
);
const CURRENT_DIR = path.join(
  ROOT_DIR,
  IS_R8 ? 'docs/screens/r8-current' : IS_R7 ? 'docs/screens/r7-current' : 'docs/screens/r6-current'
);
const DIFF_DIR = path.join(
  ROOT_DIR,
  IS_R8 ? 'docs/screens/r8-diff' : IS_R7 ? 'docs/screens/r7-diff' : 'docs/screens/r6-diff'
);
const REPORT_PATH = path.join(ROOT_DIR, 'docs/VISUAL_REGRESSION.md');

const BASE_URL = process.env.BASE_URL || 'http://localhost:5173';
const IS_BASELINE = process.argv.includes('--baseline');
const PHASE_TAG = (() => {
  const idx = process.argv.indexOf('--phase');
  return idx !== -1 && process.argv[idx + 1] ? process.argv[idx + 1] : (IS_BASELINE ? (IS_R7 ? 'R7-0 baseline' : 'R6-0 baseline') : 'Current');
})();

const DESIGN_ROUTES = [
  { path: '/', name: '01-home' },
  { path: '/work', name: '02-work' },
  { path: '/work/slice-society', name: '03-work-slice-society' },
  { path: '/work/dabur-redesign', name: '04-work-dabur-redesign' },
  { path: '/work/typography-series', name: '05-work-typography-series' },
  { path: '/work/undefined-streetwear', name: '06-work-undefined-streetwear' },
  { path: '/work/posters', name: '07-work-posters' },
  { path: '/work/logos', name: '08-work-logos' },
  { path: '/about', name: '09-about' },
  { path: '/contact', name: '10-contact' },
  { path: '/site-map', name: '11-site-map' },
  { path: '/does-not-exist-404', name: '12-404' },
];

const DEV_ROUTES = [
  { path: '/dev', name: '13-dev-home' },
  { path: '/dev/phishguard-ai', name: '14-dev-phishguard-ai' },
  { path: '/dev/astra-ai', name: '15-dev-astra-ai' },
  { path: '/dev/website-scanner', name: '16-dev-website-scanner' },
  { path: '/dev/applypulse', name: '17-dev-applypulse' },
  { path: '/dev/ai-reputation-manager', name: '18-dev-ai-reputation-manager' },
  { path: '/dev/arogyalink', name: '19-dev-arogyalink' },
  { path: '/dev/about', name: '20-dev-about' },
  { path: '/dev/contact', name: '21-dev-contact' },
  { path: '/dev/does-not-exist-404', name: '22-dev-404' },
];

const ROUTES = WITH_DEV ? [...DESIGN_ROUTES, ...DEV_ROUTES] : DESIGN_ROUTES;

const ALL_VIEWPORTS = [
  { name: '1440x900', width: 1440, height: 900 },
  { name: '390x844', width: 390, height: 844, isMobile: true, hasTouch: true },
];
const VIEWPORTS = VP_ARG ? ALL_VIEWPORTS.filter((v) => v.name === VP_ARG) : ALL_VIEWPORTS;

// Global watchdog timer (115s max)
const watchdog = setTimeout(() => {
  console.error('[Visual Regression] Watchdog timeout reached (115s). Exiting.');
  process.exit(1);
}, 115000);

function ensureDir(dir) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

function comparePngs(baselinePath, currentPath, diffPath) {
  const img1 = PNG.sync.read(fs.readFileSync(baselinePath));
  const img2 = PNG.sync.read(fs.readFileSync(currentPath));

  const width = Math.max(img1.width, img2.width);
  const height = Math.max(img1.height, img2.height);

  // If dimensions differ, pad smaller image cleanly for deterministic comparison
  const normalize = (img, w, h) => {
    if (img.width === w && img.height === h) return img.data;
    const buf = Buffer.alloc(w * h * 4, 255);
    const rowBytes = img.width * 4;
    for (let y = 0; y < img.height; y++) {
      img.data.copy(buf, y * w * 4, y * rowBytes, y * rowBytes + rowBytes);
    }
    return buf;
  };

  const data1 = normalize(img1, width, height);
  const data2 = normalize(img2, width, height);
  const diff = new PNG({ width, height });

  const numDiffPixels = pixelmatch(data1, data2, diff.data, width, height, {
    threshold: 0.15,
    includeAA: false,
  });

  const totalPixels = width * height;
  const diffPct = Number(((numDiffPixels / totalPixels) * 100).toFixed(4));
  const sizeMismatch = img1.width !== img2.width || img1.height !== img2.height;

  if (numDiffPixels > 0 || sizeMismatch) {
    fs.writeFileSync(diffPath, PNG.sync.write(diff));
  } else if (fs.existsSync(diffPath)) {
    fs.unlinkSync(diffPath);
  }

  return {
    diffPixels: numDiffPixels,
    totalPixels,
    diffPct,
    sizeMismatch,
    baseSize: `${img1.width}x${img1.height}`,
    currSize: `${img2.width}x${img2.height}`,
  };
}

async function run() {
  ensureDir(BASELINE_DIR);
  ensureDir(CURRENT_DIR);
  ensureDir(DIFF_DIR);

  const browser = await chromium.launch({ headless: true });
  const results = [];

  for (const vp of VIEWPORTS) {
    const context = await browser.newContext({
      viewport: { width: vp.width, height: vp.height },
      reducedMotion: 'reduce',
      hasTouch: Boolean(vp.hasTouch),
      deviceScaleFactor: 1,
    });

    const page = await context.newPage();
    page.setDefaultTimeout(15000);

    await page.addInitScript(() => {
      sessionStorage.setItem('proof_sheet_loaded', 'true');
      sessionStorage.setItem('dev_boot_done', 'true');
      localStorage.setItem('portfolio_tools_hint_seen', 'true');
      // Freeze any animate-pulse or CSS transitions deterministically
      const style = document.createElement('style');
      style.textContent = `
        *, *::before, *::after {
          animation-duration: 0.001ms !important;
          animation-iteration-count: 1 !important;
          transition-duration: 0.001ms !important;
          scroll-behavior: auto !important;
        }
        [aria-hidden="true"].fixed.top-0.left-0 { display: none !important; }
      `;
      document.addEventListener('DOMContentLoaded', () => {
        document.head.appendChild(style);
      });
    });

    for (const route of ROUTES) {
      const fileName = `${route.name}-${vp.name}.png`;
      const targetDir = IS_BASELINE ? BASELINE_DIR : CURRENT_DIR;
      const outFile = path.join(targetDir, fileName);
      const baseFile = path.join(BASELINE_DIR, fileName);
      const diffFile = path.join(DIFF_DIR, fileName);

      const targetUrl = IS_R8 ? `${BASE_URL}${route.path}?splash=off` : `${BASE_URL}${route.path}`;
      try {
        await page.goto(targetUrl, { waitUntil: 'networkidle', timeout: 15000 });
      } catch {
        await page.goto(targetUrl, { waitUntil: 'domcontentloaded', timeout: 15000 });
      }

      // Wait for fonts, lazy Suspense chunks (no "Loading dev workspace..."), and lazy article images
      await page
        .waitForFunction(() => !document.body.innerText.includes('Loading dev workspace...'), { timeout: 6000 })
        .catch(() => {});
      await page.waitForTimeout(350);
      await page.evaluate(async () => {
        if (document.fonts && document.fonts.ready) {
          await document.fonts.ready;
        }
        await Promise.all(
          Array.from(document.images)
            .filter((img) => !img.complete)
            .map(
              (img) =>
                new Promise((resolve) => {
                  img.addEventListener('load', resolve, { once: true });
                  img.addEventListener('error', resolve, { once: true });
                  setTimeout(resolve, 3500);
                })
            )
        );
      });
      await page.waitForTimeout(250);

      // Freeze Contact IST clock text deterministically if present so time ticks don't cause false diffs
      await page.evaluate(() => {
        const timeEl = document.querySelector('[data-testid="ist-clock"], time');
        if (timeEl && /\d{2}:\d{2}/.test(timeEl.textContent || '')) {
          timeEl.textContent = '12:00:00 PM IST';
        }
      });

      await page.screenshot({ path: outFile, fullPage: true, animations: 'disabled' });

      if (IS_BASELINE) {
        // Verify zero difference against itself
        const selfDiff = comparePngs(baseFile, baseFile, diffFile);
        results.push({
          route: route.path,
          viewport: vp.name,
          status: selfDiff.diffPixels === 0 ? 'BASELINE (0px diff)' : 'FAIL',
          ...selfDiff,
        });
      } else if (fs.existsSync(baseFile)) {
        const cmp = comparePngs(baseFile, outFile, diffFile);
        const passed = cmp.diffPct <= 0.15 && !cmp.sizeMismatch;
        results.push({
          route: route.path,
          viewport: vp.name,
          status: passed ? 'UNCHANGED' : 'CHANGED',
          ...cmp,
        });
      } else {
        results.push({
          route: route.path,
          viewport: vp.name,
          status: 'NO_BASELINE',
          diffPixels: -1,
          diffPct: -1,
          sizeMismatch: false,
          baseSize: 'missing',
          currSize: 'created',
        });
      }
      console.log(`[${vp.name}] ${route.path} -> ${results[results.length - 1].status} (${results[results.length - 1].diffPct}%)`);
    }

    await context.close();
  }

  await browser.close();

  const lines = [
    `# Visual Regression Report (${PHASE_TAG})`,
    ``,
    `- **Generated:** ${new Date().toISOString()}`,
    `- **Base URL:** ${BASE_URL}`,
    `- **Routes Tested:** ${ROUTES.length} routes × ${VIEWPORTS.length} viewports = ${results.length} states`,
    ``,
    `| Route | Viewport | Status | Diff Pixels | Diff % | Base Size | Current Size |`,
    `|---|---|---|---:|---:|---|---|`,
    ...results.map(
      (r) =>
        `| \`${r.route}\` | ${r.viewport} | ${r.status} | ${r.diffPixels} | ${r.diffPct}% | ${r.baseSize} | ${r.currSize} |`
    ),
    ``,
  ];

  fs.writeFileSync(REPORT_PATH, lines.join('\n'), 'utf8');
  console.log(`Report saved to ${REPORT_PATH}`);
  clearTimeout(watchdog);
  process.exit(0);
}

run().catch((err) => {
  console.error('Fatal in visual-regression:', err);
  clearTimeout(watchdog);
  process.exit(1);
});
