import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '../..');
const APP_DIR = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT_DIR, 'docs/screens/r8-scan');
const SUMMARY_PATH = path.join(OUT_DIR, 'summary.json');
const BASE_URL = process.env.BASE_URL || 'http://localhost:5173';
const AXE_SRC = fs.readFileSync(path.join(APP_DIR, 'node_modules/axe-core/axe.min.js'), 'utf8');

const ALL_VIEWPORTS = [
  { name: '390x844', width: 390, height: 844, isMobile: true, captureSlices: true },
  { name: '768x1024', width: 768, height: 1024, isMobile: false, captureSlices: false },
  { name: '1024x768', width: 1024, height: 768, isMobile: false, captureSlices: false },
  { name: '1366x768', width: 1366, height: 768, isMobile: false, captureSlices: false },
  { name: '1440x900', width: 1440, height: 900, isMobile: false, captureSlices: true },
  { name: '1920x880', width: 1920, height: 880, isMobile: false, captureSlices: false },
  { name: '1920x1080', width: 1920, height: 1080, isMobile: false, captureSlices: false },
];

const vpFilter = process.argv.includes('--vps')
  ? process.argv[process.argv.indexOf('--vps') + 1].split(',')
  : null;
const VIEWPORTS = vpFilter ? ALL_VIEWPORTS.filter((v) => vpFilter.includes(v.name)) : ALL_VIEWPORTS;
const DO_MERGE = process.argv.includes('--merge');
const DO_AXE = !process.argv.includes('--skip-axe');

const ROUTES = [
  { name: '01-home', path: '/' },
  { name: '02-work', path: '/work' },
  { name: '03-work-slice-society', path: '/work/slice-society' },
  { name: '04-work-dabur-redesign', path: '/work/dabur-redesign' },
  { name: '05-work-typography-series', path: '/work/typography-series' },
  { name: '06-work-undefined-streetwear', path: '/work/undefined-streetwear' },
  { name: '07-work-posters', path: '/work/posters' },
  { name: '08-work-logos', path: '/work/logos' },
  { name: '09-about', path: '/about' },
  { name: '10-contact', path: '/contact' },
  { name: '11-site-map', path: '/site-map' },
  { name: '12-404', path: '/does-not-exist-404' },
  { name: '13-dev-home', path: '/dev' },
  { name: '14-dev-phishguard-ai', path: '/dev/phishguard-ai' },
  { name: '15-dev-astra-ai', path: '/dev/astra-ai' },
  { name: '16-dev-website-scanner', path: '/dev/website-scanner' },
  { name: '17-dev-applypulse', path: '/dev/applypulse' },
  { name: '18-dev-ai-reputation-manager', path: '/dev/ai-reputation-manager' },
  { name: '19-dev-arogyalink', path: '/dev/arogyalink' },
  { name: '20-dev-about', path: '/dev/about' },
  { name: '21-dev-contact', path: '/dev/contact' },
  { name: '22-dev-404', path: '/dev/does-not-exist-404' },
];

const AXE_ROUTES = new Set([
  '/',
  '/work',
  '/work/slice-society',
  '/work/undefined-streetwear',
  '/about',
  '/contact',
  '/site-map',
  '/dev',
  '/dev/phishguard-ai',
  '/dev/about',
  '/dev/contact',
]);

const watchdog = setTimeout(() => {
  console.error('[r8-full-scan] Watchdog 115s reached.');
  process.exit(1);
}, 115000);

async function run() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const browser = await chromium.launch({ headless: true });
  const findings = [];
  const axeResults = [];
  const stats = {
    checked: 0,
    overflows: 0,
    brokenImages: 0,
    missingAlts: 0,
    badHeadings: 0,
    unnamedControls: 0,
    smallTapTargets: 0,
    visibleBadTokens: 0,
    consoleErrors: 0,
    pageErrors: 0,
    network4xx: 0,
  };

  for (const vp of VIEWPORTS) {
    const ctx = await browser.newContext({
      viewport: { width: vp.width, height: vp.height },
      hasTouch: vp.isMobile,
      isMobile: vp.isMobile,
    });
    const page = await ctx.newPage();
    page.setDefaultTimeout(12000);

    await page.addInitScript(() => {
      sessionStorage.setItem('proof_sheet_loaded', 'true');
      sessionStorage.setItem('dev_boot_done', 'true');
      localStorage.setItem('portfolio_tools_hint_seen', 'true');
    });

    const routeErrors = [];
    page.on('console', (m) => {
      if (m.type() === 'error') {
        stats.consoleErrors++;
        routeErrors.push(`console:${m.text()}`);
      }
    });
    page.on('pageerror', (e) => {
      stats.pageErrors++;
      routeErrors.push(`pageerror:${e.message}`);
    });
    page.on('response', (res) => {
      if (res.status() >= 400) {
        stats.network4xx++;
        routeErrors.push(`http${res.status()}:${res.url()}`);
      }
    });

    for (const r of ROUTES) {
      stats.checked++;
      const url = `${BASE_URL}${r.path}?splash=off`;
      await page.goto(url, { waitUntil: 'networkidle', timeout: 15000 }).catch(async () => {
        await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 12000 });
      });
      await page.waitForFunction(() => document.querySelector('h1') !== null, { timeout: 6000 }).catch(() => {});
      await page.waitForTimeout(180);

      // Scroll in ~0.8vh steps across document (or dev scroll pane) + capture primary slices
      const sliceCount = await page.evaluate(async () => {
        const scroller = document.querySelector('main.dev-scroll-pane');
        const totalH = scroller && scroller.scrollHeight > scroller.clientHeight + 20 ? scroller.scrollHeight : document.documentElement.scrollHeight;
        const step = Math.max(250, Math.round(window.innerHeight * 0.8));
        const positions = [];
        for (let y = 0; y < totalH; y += step) positions.push(y);
        if (positions.length === 0) positions.push(0);
        for (const y of positions) {
          if (scroller && scroller.scrollHeight > scroller.clientHeight + 20) scroller.scrollTop = y;
          else window.scrollTo(0, y);
          await new Promise((res) => setTimeout(res, 15));
        }
        if (scroller && scroller.scrollHeight > scroller.clientHeight + 20) scroller.scrollTop = 0;
        else window.scrollTo(0, 0);
        return Math.min(4, positions.length);
      });

      if (vp.captureSlices && (r.path === '/' || r.path === '/work' || r.path === '/work/slice-society' || r.path === '/about' || r.path === '/contact' || r.path === '/dev' || r.path === '/dev/phishguard-ai')) {
        const maxS = vp.name === '1440x900' || vp.name === '390x844' ? sliceCount : 1;
        for (let sIdx = 0; sIdx < maxS; sIdx++) {
          await page.evaluate((idx) => {
            const scroller = document.querySelector('main.dev-scroll-pane');
            const y = idx * Math.round(window.innerHeight * 0.8);
            if (scroller && scroller.scrollHeight > scroller.clientHeight + 20) scroller.scrollTop = y;
            else window.scrollTo(0, y);
          }, sIdx);
          await page.waitForTimeout(80);
          await page.screenshot({ path: path.join(OUT_DIR, `${r.name}-${vp.name}-s${sIdx}.png`) });
        }
        await page.evaluate(() => {
          const scroller = document.querySelector('main.dev-scroll-pane');
          if (scroller && scroller.scrollHeight > scroller.clientHeight + 20) scroller.scrollTop = 0;
          else window.scrollTo(0, 0);
        });
      }

      // Inspect DOM checks
      const audit = await page.evaluate((isMob) => {
        const overflow = document.documentElement.scrollWidth > window.innerWidth + 2;
        const imgs = Array.from(document.querySelectorAll('img')).filter((img) => {
          const rect = img.getBoundingClientRect();
          return rect.width > 5 && rect.height > 5;
        });
        const broken = imgs.filter((img) => !img.complete || (img.naturalWidth === 0 && !img.src.endsWith('.svg'))).map((i) => i.src);
        const missingAlt = imgs
          .filter((img) => !img.getAttribute('aria-hidden') && img.getAttribute('alt') === null)
          .map((i) => i.src);

        // Heading hierarchy order
        const headings = Array.from(document.querySelectorAll('h1, h2, h3, h4, h5, h6'))
          .filter((el) => {
            const st = getComputedStyle(el);
            return st.display !== 'none' && st.visibility !== 'hidden';
          })
          .map((el) => Number(el.tagName.slice(1)));
        const hasH1 = headings.includes(1);
        let jumpIssue = null;
        for (let i = 1; i < headings.length; i++) {
          if (headings[i] - headings[i - 1] > 1) {
            jumpIssue = `h${headings[i - 1]}->h${headings[i]}`;
            break;
          }
        }

        // Accessible names on interactive buttons & links
        const interactive = Array.from(document.querySelectorAll('a, button')).filter((el) => {
          const rect = el.getBoundingClientRect();
          const st = getComputedStyle(el);
          return rect.width > 0 && rect.height > 0 && st.display !== 'none' && st.visibility !== 'hidden';
        });
        const unnamed = interactive
          .filter((el) => {
            const txt = (el.innerText || el.textContent || '').trim();
            const aria = (el.getAttribute('aria-label') || el.getAttribute('title') || '').trim();
            return !txt && !aria;
          })
          .map((el) => el.outerHTML.slice(0, 90));

        // Mobile tap target sizing check (primary controls in header/buttons >= 36px height or width unless inline prose text link)
        const smallTaps = isMob
          ? interactive
              .filter((el) => {
                if (el.tagName === 'A' && !el.closest('header, nav')) return false;
                const rect = el.getBoundingClientRect();
                return rect.height < 32 && rect.width < 44;
              })
              .map((el) => `${el.tagName}:${(el.innerText || el.getAttribute('aria-label') || '').trim().slice(0, 25)}(${Math.round(el.getBoundingClientRect().width)}x${Math.round(el.getBoundingClientRect().height)})`)
          : [];

        // Visible forbidden tokens
        const bodyText = document.body.innerText || '';
        const badTokMatch = bodyText.match(new RegExp(`\\b(${['TODO', 'CONFIRM'].join('_')}|${['DRAFT', 'OWNER', 'TO', 'REWRITE'].join('_')}|TODO|FIXME|PLACEHOLDER|Lorem ipsum)\\b`, 'i'));

        return {
          overflow,
          scrollW: document.documentElement.scrollWidth,
          innerW: window.innerWidth,
          broken,
          missingAlt,
          hasH1,
          jumpIssue,
          unnamed,
          smallTaps,
          badToken: badTokMatch ? badTokMatch[0] : null,
        };
      }, vp.isMobile);

      if (audit.overflow) {
        stats.overflows++;
        findings.push({ severity: 'P1', type: 'overflow', route: r.path, vp: vp.name, detail: `${audit.scrollW} > ${audit.innerW}` });
      }
      if (audit.broken.length > 0) {
        stats.brokenImages += audit.broken.length;
        findings.push({ severity: 'P0', type: 'broken-img', route: r.path, vp: vp.name, detail: audit.broken.join(', ') });
      }
      if (audit.missingAlt.length > 0) {
        stats.missingAlts += audit.missingAlt.length;
        findings.push({ severity: 'P1', type: 'missing-alt', route: r.path, vp: vp.name, detail: audit.missingAlt.join(', ') });
      }
      if (!audit.hasH1 || audit.jumpIssue) {
        stats.badHeadings++;
        findings.push({ severity: 'P2', type: 'heading-order', route: r.path, vp: vp.name, detail: !audit.hasH1 ? 'missing H1' : audit.jumpIssue });
      }
      if (audit.unnamed.length > 0) {
        stats.unnamedControls += audit.unnamed.length;
        findings.push({ severity: 'P1', type: 'unnamed-control', route: r.path, vp: vp.name, detail: audit.unnamed.join(' | ') });
      }
      if (audit.smallTaps.length > 0) {
        stats.smallTapTargets += audit.smallTaps.length;
        findings.push({ severity: 'P2', type: 'small-tap-target', route: r.path, vp: vp.name, detail: audit.smallTaps.join(', ') });
      }
      if (audit.badToken) {
        stats.visibleBadTokens++;
        findings.push({ severity: 'P1', type: 'bad-token', route: r.path, vp: vp.name, detail: audit.badToken });
      }

      // Run axe-core on representative desktop + mobile routes cleanly
      if (DO_AXE && (vp.name === '1440x900' || vp.name === '390x844') && AXE_ROUTES.has(r.path)) {
        await page.evaluate(AXE_SRC);
        const axe = await page.evaluate(async () => {
          return await window.axe.run(document, {
            runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa'] },
          });
        });
        const seriousOrCrit = axe.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
        axeResults.push({
          route: r.path,
          vp: vp.name,
          totalViolations: axe.violations.length,
          seriousOrCritical: seriousOrCrit.map((v) => ({
            id: v.id,
            impact: v.impact,
            nodes: v.nodes.length,
            help: v.help,
            targets: v.nodes.slice(0, 3).map((n) => n.target.join(' ')),
          })),
        });
      }
    }

    if (routeErrors.length > 0) {
      findings.push({ severity: 'P0', type: 'runtime-error', route: vp.name, vp: vp.name, detail: routeErrors.slice(0, 5).join(' | ') });
    }
    await ctx.close();
  }

  await browser.close();

  const outData = {
    timestamp: new Date().toISOString(),
    viewports: VIEWPORTS.map((v) => v.name),
    stats,
    findings,
    axeResults,
  };

  if (DO_MERGE && fs.existsSync(SUMMARY_PATH)) {
    const prev = JSON.parse(fs.readFileSync(SUMMARY_PATH, 'utf8'));
    outData.viewports = Array.from(new Set([...(prev.viewports || []), ...outData.viewports]));
    for (const k of Object.keys(stats)) outData.stats[k] = (prev.stats?.[k] || 0) + stats[k];
    outData.findings = [...(prev.findings || []), ...findings];
    outData.axeResults = [...(prev.axeResults || []), ...axeResults];
  }

  fs.writeFileSync(SUMMARY_PATH, JSON.stringify(outData, null, 2));
  console.log(`[r8-full-scan] Checked ${outData.stats.checked} route/vp states across [${outData.viewports.join(', ')}]`);
  console.log('[r8-full-scan] Stats:', JSON.stringify(outData.stats));
  console.log(`[r8-full-scan] Findings: ${outData.findings.length} | Axe audits: ${outData.axeResults.length}`);
  clearTimeout(watchdog);
  process.exit(0);
}

run().catch((err) => {
  console.error('[r8-full-scan] Fatal:', err);
  clearTimeout(watchdog);
  process.exit(1);
});

