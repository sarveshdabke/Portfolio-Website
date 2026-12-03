import { spawn } from 'child_process';
import { chromium } from 'playwright';
import lighthouse from 'lighthouse';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const APP_DIR = path.resolve(__dirname, '..');
const ROOT_DIR = path.resolve(APP_DIR, '..');

const PREVIEW_PORT = 4173;
const PREVIEW_URL = `http://localhost:${PREVIEW_PORT}`;

const ALL_ROUTES = [
  { path: '/', name: 'Home' },
  { path: '/work', name: 'Work Index' },
  { path: '/work/slice-society', name: 'Slice Society' },
  { path: '/about', name: 'About' },
  { path: '/contact', name: 'Contact' },
  { path: '/dev', name: 'Dev Home' },
  { path: '/dev/phishguard-ai', name: 'Dev PhishGuard' },
];

const routeFilterArg = process.argv.includes('--routes') ? process.argv[process.argv.indexOf('--routes') + 1] : null;
const ROUTES = routeFilterArg
  ? routeFilterArg.split(',').map((p) => ALL_ROUTES.find((r) => r.path === p) || { path: p, name: p })
  : ALL_ROUTES.slice(0, process.argv.includes('--with-dev') ? 7 : 5);

const watchdog = setTimeout(() => {
  console.error('[Lighthouse Runner] Global timeout 120s exceeded.');
  process.exit(1);
}, 120000);

async function waitForServer(url, maxMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < maxMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return true;
    } catch {}
    await new Promise((r) => setTimeout(r, 400));
  }
  throw new Error(`Preview server did not start at ${url} within ${maxMs}ms`);
}

async function runAudit(url, chromePort, formFactor) {
  const flags = {
    logLevel: 'error',
    output: 'json',
    onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'],
    port: chromePort,
    formFactor,
    screenEmulation:
      formFactor === 'desktop'
        ? { mobile: false, width: 1440, height: 900, deviceScaleFactor: 1, disabled: false }
        : { mobile: true, width: 390, height: 844, deviceScaleFactor: 2, disabled: false },
    throttlingMethod: 'simulate',
  };
  const config =
    formFactor === 'desktop'
      ? {
          extends: 'lighthouse:default',
          settings: { formFactor: 'desktop', screenEmulation: flags.screenEmulation },
        }
      : { extends: 'lighthouse:default' };

  const runnerResult = await lighthouse(url, flags, config);
  const cats = runnerResult.lhr.categories;
  const audits = runnerResult.lhr.audits;
  const metrics = {
    fcp: audits['first-contentful-paint']?.displayValue,
    lcp: audits['largest-contentful-paint']?.displayValue,
    si: audits['speed-index']?.displayValue,
    tbt: audits['total-blocking-time']?.displayValue,
    cls: audits['cumulative-layout-shift']?.displayValue,
    lcpEl: audits['largest-contentful-paint-element']?.details?.items?.[0]?.items?.[0]?.node?.snippet || null,
  };
  return {
    perf: Math.round((cats.performance?.score || 0) * 100),
    a11y: Math.round((cats.accessibility?.score || 0) * 100),
    bp: Math.round((cats['best-practices']?.score || 0) * 100),
    seo: Math.round((cats.seo?.score || 0) * 100),
    ...(process.argv.includes('--metrics') ? { metrics } : {}),
  };
}

async function main() {
  const isWin = process.platform === 'win32';
  const previewProc = spawn(isWin ? 'npx.cmd' : 'npx', ['vite', 'preview', '--port', String(PREVIEW_PORT), '--strictPort'], {
    cwd: APP_DIR,
    stdio: 'ignore',
    shell: isWin,
  });

  let browser;
  try {
    await waitForServer(PREVIEW_URL);
    const chromePort = 9229;
    browser = await chromium.launch({
      headless: true,
      args: [`--remote-debugging-port=${chromePort}`, '--no-sandbox'],
    });

    const rows = [];
    for (const r of ROUTES) {
      const url = `${PREVIEW_URL}${r.path}`;
      const desktop = await runAudit(url, chromePort, 'desktop');
      const mobile = await runAudit(url, chromePort, 'mobile');
      rows.push({ name: r.name, path: r.path, desktop, mobile });
      console.log(`${r.name} (${r.path}) | Desktop: P=${desktop.perf} A=${desktop.a11y} | Mobile: P=${mobile.perf} A=${mobile.a11y}`);
    }

    const outJson = process.argv.includes('--out') ? process.argv[process.argv.indexOf('--out') + 1] : null;
    if (outJson) {
      const target = path.resolve(ROOT_DIR, outJson);
      let finalRows = rows;
      if (process.argv.includes('--merge') && fs.existsSync(target)) {
        const prev = JSON.parse(fs.readFileSync(target, 'utf8'));
        const map = new Map(prev.map((p) => [p.path, p]));
        for (const r of rows) map.set(r.path, r);
        finalRows = Array.from(map.values());
      }
      fs.writeFileSync(target, JSON.stringify(finalRows, null, 2));
    }
  } finally {
    if (browser) await browser.close();
    if (previewProc.pid) {
      if (process.platform === 'win32') {
        spawn('taskkill', ['/pid', String(previewProc.pid), '/f', '/t']);
      } else {
        previewProc.kill('SIGTERM');
      }
    }
    clearTimeout(watchdog);
  }
}

main().catch((err) => {
  console.error('Lighthouse audit error:', err);
  clearTimeout(watchdog);
  process.exit(1);
});
