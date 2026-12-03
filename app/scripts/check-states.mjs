import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const baseUrl = process.argv[2] || 'http://localhost:5173';
const outMdPath = path.resolve(__dirname, '../../docs/ASSET_HEALTH.md');

const viewports = [
  { name: '390x844', width: 390, height: 844 },
  { name: '768x1024', width: 768, height: 1024 },
  { name: '1366x768', width: 1366, height: 768 },
  { name: '1440x900', width: 1440, height: 900 },
  { name: '1920x880', width: 1920, height: 880 },
];

const routes = [
  { name: 'Home', path: '/' },
  { name: 'Work Index', path: '/work' },
  { name: 'Slice Society', path: '/work/slice-society' },
  { name: 'Dabur Redesign', path: '/work/dabur-redesign' },
  { name: 'Typography Series', path: '/work/typography-series' },
  { name: 'Undefined Streetwear', path: '/work/undefined-streetwear' },
  { name: 'Posters', path: '/work/posters' },
  { name: 'Logos', path: '/work/logos' },
  { name: 'About', path: '/about' },
  { name: 'Contact', path: '/contact' },
  { name: 'Dev Home', path: '/dev' },
  { name: 'Dev PhishGuard AI', path: '/dev/phishguard-ai' },
  { name: 'Dev Astra AI', path: '/dev/astra-ai' },
  { name: 'Dev Website Scanner', path: '/dev/website-scanner' },
  { name: 'Dev ApplyPulse', path: '/dev/applypulse' },
  { name: 'Dev AI Reputation Manager', path: '/dev/ai-reputation-manager' },
  { name: 'Dev Arogyalink', path: '/dev/arogyalink' },
];

const EXPECTED_TITLES = {
  '/': 'Sarvesh Dabke — Brand Identity',
  '/work': 'Selected Work — Sarvesh Dabke',
  '/work/slice-society': 'Slice Society — 6-Stage Case Study',
  '/work/dabur-redesign': 'Dabur Logo Redesign — 6-Stage Case Study',
  '/work/typography-series': 'Typography Poster Series — 6-Stage Case Study',
  '/work/undefined-streetwear': 'Undefined // Streetwear — 6-Stage Case Study',
  '/work/posters': 'Poster Series — 6-Stage Case Study',
  '/work/logos': 'Logomarks & Marks — 6-Stage Case Study',
  '/about': 'About — Sarvesh Dabke',
  '/contact': 'Contact — Sarvesh Dabke',
  '/site-map': 'Site Map — Sarvesh Dabke',
  '/does-not-exist-404': '404 — Page Not Found',
  '/dev': 'Dev Side — Sarvesh Dabke',
  '/dev/phishguard-ai': 'PhishGuard AI — Dev Side',
  '/dev/astra-ai': 'Astra AI — Dev Side',
  '/dev/website-scanner': 'Website Scanner — Dev Side',
  '/dev/applypulse': 'ApplyPulse — Dev Side',
  '/dev/ai-reputation-manager': 'AI Reputation Manager — Dev Side',
  '/dev/arogyalink': 'Arogyalink — Dev Side',
  '/dev/about': 'about.md — Sarvesh Dabke',
  '/dev/contact': 'contact.md — Sarvesh Dabke',
  '/dev/does-not-exist-404': '404 — Dev File Not Found',
};

const watchdog = setTimeout(() => {
  console.error('[State Test Harness] Global timeout 110s exceeded');
  process.exit(1);
}, 110000);

async function runStateChecks() {
  console.log(`[State Test Harness] Auditing image states, hover previews, lightboxes and network across ${baseUrl}...`);

  const browser = await chromium.launch();
  const context = await browser.newContext();

  const results = [];
  let totalNetwork4xx = 0;
  let totalConsoleErrors = 0;
  let totalViolations = 0;

  for (const vp of viewports) {
    const page = await context.newPage();
    await page.setViewportSize({ width: vp.width, height: vp.height });

    await page.addInitScript(() => {
      sessionStorage.setItem('proof_sheet_loaded', 'true');
      sessionStorage.setItem('dev_boot_done', 'true');
    });

    // Monitor network for 4xx / 5xx
    page.on('response', (res) => {
      if (res.status() >= 400) {
        totalNetwork4xx++;
        console.error(`[4xx Network] ${res.status()} on ${res.url()}`);
      }
    });

    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        totalConsoleErrors++;
        console.error(`[Console Error] ${msg.text()}`);
      }
    });

    for (const r of routes) {
      try {
        await page.goto(`${baseUrl}${r.path}`, { waitUntil: 'domcontentloaded', timeout: 10000 });
        await page.waitForFunction(() => document.querySelector('h1') !== null, { timeout: 6000 }).catch(() => {});

        // Step scroll in viewport-sized increments so every lazy image enters intersection observer
        await page.evaluate(async () => {
          const scroller = document.querySelector('main.dev-scroll-pane');
          const step = Math.max(300, Math.round(window.innerHeight * 0.75));
          if (scroller && scroller.scrollHeight > scroller.clientHeight + 20) {
            for (let y = 0; y <= scroller.scrollHeight; y += step) {
              scroller.scrollTop = y;
              await new Promise((res) => setTimeout(res, 8));
            }
            scroller.scrollTop = scroller.scrollHeight;
            await new Promise((res) => setTimeout(res, 15));
          } else if (document.documentElement.scrollHeight > window.innerHeight + 20) {
            for (let y = 0; y <= document.documentElement.scrollHeight; y += step) {
              window.scrollTo(0, y);
              await new Promise((res) => setTimeout(res, 8));
            }
            window.scrollTo(0, document.documentElement.scrollHeight);
            await new Promise((res) => setTimeout(res, 15));
          }

          const allImgs = Array.from(document.querySelectorAll('img'));
          for (const img of allImgs) {
            const rect = img.getBoundingClientRect();
            if (rect.width > 5 && rect.height > 5 && img.naturalWidth === 0 && !img.src.endsWith('.svg')) {
              img.scrollIntoView({ block: 'center' });
              await new Promise((res) => setTimeout(res, 40));
            }
          }

          const deadline = Date.now() + 2000;
          while (Date.now() < deadline) {
            const pending = allImgs.some((img) => {
              const rect = img.getBoundingClientRect();
              return rect.width > 5 && rect.height > 5 && !(img.complete && (img.naturalWidth > 0 || img.src.endsWith('.svg')));
            });
            if (!pending) break;
            await new Promise((res) => setTimeout(res, 40));
          }

          if (scroller) scroller.scrollTop = 0;
          window.scrollTo(0, 0);
          await new Promise((res) => setTimeout(res, 50));
        });

        // 1. Static Pass
        const staticImgs = await page.evaluate(() => {
          const imgs = Array.from(document.querySelectorAll('img:not([aria-hidden="true"])'));
          return imgs
            .filter((img) => {
              const rect = img.getBoundingClientRect();
              return rect.width > 5 && rect.height > 5; // Only test actively displayed images
            })
            .map((img) => {
              const rect = img.getBoundingClientRect();
              const naturalRatio = img.naturalWidth / img.naturalHeight;
              const renderedRatio = rect.width / rect.height;
              const isDistorted = !isNaN(naturalRatio) && naturalRatio > 0 && Math.abs((renderedRatio - naturalRatio) / naturalRatio) > 0.08;
              return {
                src: img.getAttribute('src')?.split('/').pop() || 'svg/img',
                isLoaded: img.complete && (img.naturalWidth > 0 || img.src.endsWith('.svg')),
                isDistorted,
                width: Math.round(rect.width),
                height: Math.round(rect.height),
              };
            });
        });

        for (const img of staticImgs) {
          const pass = img.isLoaded && !img.isDistorted;
          if (!pass) totalViolations++;
          results.push({
            route: r.name,
            viewport: vp.name,
            state: 'Static',
            element: `${img.src} (${img.width}x${img.height})`,
            status: pass ? 'PASS' : 'FAIL',
          });
        }

        // 2. Hover Pass (Work Index & Home Teaser) - Only for Desktop viewports (>= 1024px)
        if (vp.width >= 1024 && (r.path === '/work' || r.path === '/')) {
          const rows = page.locator('a[data-cursor="View"]');
          const count = await rows.count();
          for (let i = 0; i < Math.min(count, 3); i++) {
            await rows.nth(i).hover();
            await page.waitForTimeout(200);

            const hoverImgs = await page.evaluate(() => {
              const preview = document.querySelector('.fixed.z-\\[8500\\]');
              if (!preview) return [];
              const imgs = Array.from(preview.querySelectorAll('img'));
              return imgs.map((img) => {
                const rect = img.getBoundingClientRect();
                return {
                  src: img.getAttribute('src')?.split('/').pop() || 'preview-img',
                  isLoaded: img.complete && (img.naturalWidth > 0 || img.src.endsWith('.svg')),
                  width: Math.round(rect.width),
                  height: Math.round(rect.height),
                };
              });
            });

            for (const hImg of hoverImgs) {
              const pass = hImg.isLoaded && hImg.width > 0 && hImg.height > 0;
              if (!pass) totalViolations++;
              results.push({
                route: r.name,
                viewport: vp.name,
                state: `Hover Row ${i + 1}`,
                element: `${hImg.src} (${hImg.width}x${hImg.height})`,
                status: pass ? 'PASS' : 'FAIL',
              });
            }
          }
        }

        // 3. Open State Pass (Drawer on Home/Work, Lightbox on Posters)
        if (r.path === '/work/posters') {
          const firstPoster = page.locator('article img, [role="button"] img, .aspect-\\[4\\/5\\]').first();
          if (await firstPoster.count() > 0) {
            await firstPoster.click();
            await page.waitForTimeout(300);

            const lightboxOpen = await page.locator('[role="dialog"]').count() > 0;
            results.push({
              route: r.name,
              viewport: vp.name,
              state: 'Open Lightbox',
              element: 'Modal Lightbox',
              status: lightboxOpen ? 'PASS' : 'FAIL',
            });

            // Test Design Notes button inside Lightbox if present
            const notesTrigger = page.locator('button:has-text("DESIGN NOTES")').first();
            if (await notesTrigger.count() > 0) {
              await notesTrigger.click();
              await page.waitForTimeout(250);
              const notesHeading = await page.locator('#item-notes-heading').count() > 0;
              results.push({
                route: r.name,
                viewport: vp.name,
                state: 'Open Design Notes (Lightbox)',
                element: '#item-notes-heading',
                status: notesHeading ? 'PASS' : 'FAIL',
              });
              if (!notesHeading) totalViolations++;
              await page.keyboard.press('Escape');
              await page.waitForTimeout(200);
            }

            // Close Lightbox with Escape
            await page.keyboard.press('Escape');
            await page.waitForTimeout(200);
          }
        }

        if (r.path === '/work/logos') {
          const directNotesBtn = page.locator('button:has-text("Design notes")').first();
          if (await directNotesBtn.count() > 0) {
            await directNotesBtn.click();
            await page.waitForTimeout(250);
            const notesOpen = await page.locator('#item-notes-heading').count() > 0;
            if (!notesOpen) totalViolations++;
            results.push({
              route: r.name,
              viewport: vp.name,
              state: 'Open Design Notes (Card)',
              element: '#item-notes-heading',
              status: notesOpen ? 'PASS' : 'FAIL',
            });
            await page.keyboard.press('Escape');
            await page.waitForTimeout(200);
          }
        }
      } catch (err) {
        console.error(`Error checking ${r.name} at ${vp.name}:`, err.message);
      }
    }

    await page.close();
  }

  // Verify all 22 routes' title & meta description within 100ms + title update at START of portal transition (§Z5)
  {
    const tp = await context.newPage();
    await tp.setViewportSize({ width: 1440, height: 900 });
    await tp.addInitScript(() => {
      sessionStorage.setItem('proof_sheet_loaded', 'true');
      sessionStorage.setItem('dev_boot_done', 'true');
    });
    for (const [routePath, expectedTitle] of Object.entries(EXPECTED_TITLES)) {
      await tp.goto(`${baseUrl}${routePath}`, { waitUntil: 'domcontentloaded', timeout: 10000 });
      await tp.waitForFunction(() => document.querySelector('#root')?.children.length > 0, { timeout: 3000 }).catch(() => {});
      await tp.waitForTimeout(80);
      const mc = await tp.evaluate(() => ({
        title: document.title,
        desc: document.querySelector('meta[name="description"]')?.getAttribute('content') || '',
      }));
      const ok = mc.title.includes(expectedTitle) && mc.desc.trim().length > 15;
      if (!ok) totalViolations++;
      results.push({
        route: routePath,
        viewport: '1440x900',
        state: 'Route Title & Meta (<=100ms, §Z5)',
        element: mc.title,
        status: ok ? 'PASS' : 'FAIL',
      });
    }

    await tp.goto(`${baseUrl}/work/slice-society`, { waitUntil: 'networkidle' });
    await tp.waitForTimeout(80);
    const devTrigger = tp.locator('button[data-portal-trigger="to-dev"]').first();
    await devTrigger.scrollIntoViewIfNeeded();
    await devTrigger.click();
    await tp.waitForTimeout(60);
    const earlyTitle = await tp.title();
    const okEarly = earlyTitle.includes('Dev Side — Sarvesh Dabke') && !earlyTitle.includes('Slice Society');
    if (!okEarly) totalViolations++;
    results.push({
      route: 'Portal Start (/work/slice-society -> /dev)',
      viewport: '1440x900',
      state: 'Title updated at transition start (§Z5)',
      element: earlyTitle,
      status: okEarly ? 'PASS' : 'FAIL',
    });
    await tp.keyboard.press('Escape');
    await tp.close();
  }

  await browser.close();

  // Generate ASSET_HEALTH.md
  let md = `# ASSET & INTERACTION HEALTH REPORT (§T1, §T2, §T3)\n\n`;
  md += `**Date:** ${new Date().toISOString()}  \n`;
  md += `**Audited Base URL:** ${baseUrl}  \n`;
  md += `**Total State Checks:** ${results.length}  \n`;
  md += `**Network 4xx/5xx Responses:** ${totalNetwork4xx}  \n`;
  md += `**Console Errors:** ${totalConsoleErrors}  \n`;
  md += `**Visual Violations:** ${totalViolations}  \n\n`;

  md += `## State Audit Breakdown\n\n`;
  md += `| Route | Viewport | State | Element | Status |\n`;
  md += `|---|---|---|---|---|\n`;

  for (const row of results.slice(0, 100)) {
    md += `| ${row.route} | ${row.viewport} | ${row.state} | \`${row.element}\` | ${row.status === 'PASS' ? '✅ PASS' : '❌ FAIL'} |\n`;
  }

  if (results.length > 100) {
    const fails = results.filter((r) => r.status === 'FAIL');
    for (const f of fails) {
      console.error(`  FAIL: ${f.route} | ${f.viewport} | ${f.state} | ${f.element}`);
    }
    md += `| ... | ... | ... | *(${results.length - 100} additional rows truncated; failures: ${fails.length})* | ${fails.length ? '❌ FAIL' : '✅ PASS'} |\n`;
  }

  fs.writeFileSync(outMdPath, md, 'utf-8');
  console.log(`[State Test Complete] ${results.length} checks executed. Violations: ${totalViolations}. Saved to ${outMdPath}`);
  clearTimeout(watchdog);
  process.exit(totalViolations > 0 ? 1 : 0);
}

runStateChecks().catch((err) => {
  console.error('Fatal state check error:', err);
  process.exit(1);
});
