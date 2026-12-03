import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '../..');
const OUT_DIR = path.join(ROOT_DIR, 'docs/screens/r6-hero');
const REPORT_PATH = path.join(ROOT_DIR, 'docs/HERO_CHECK.md');

const BASE_URL = process.env.BASE_URL || 'http://localhost:5173';

const VIEWPORTS = [
  { name: '1920x880', width: 1920, height: 880 },
  { name: '1440x900', width: 1440, height: 900 },
  { name: '1366x768', width: 1366, height: 768 },
  { name: '1024x768', width: 1024, height: 768 },
  { name: '800x700', width: 800, height: 700 },
  { name: '768x1024', width: 768, height: 1024 },
  { name: '390x844', width: 390, height: 844, isMobile: true },
];

const watchdog = setTimeout(() => {
  console.error('[Hero Check] Global timeout reached.');
  process.exit(1);
}, 115000);

function intersects(a, b) {
  if (!a || !b) return false;
  return !(
    a.x + a.width <= b.x + 1 ||
    b.x + b.width <= a.x + 1 ||
    a.y + a.height <= b.y + 1 ||
    b.y + b.height <= a.y + 1
  );
}

async function checkHeroState(page, vp) {
  return await page.evaluate((vw) => {
    const getBox = (sel) => {
      const el = document.querySelector(sel);
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { x: r.x, y: r.y, width: r.width, height: r.height, right: r.right, bottom: r.bottom };
    };

    const nameBox = getBox('#hero h1');
    const headingBox = getBox('[data-hero-heading]');
    const paraBox = getBox('[data-hero-paragraph]');
    const btn1Box = getBox('[data-hero-cta="primary"]');
    const btn2Box = getBox('[data-hero-cta="secondary"]');
    const tickerEl = document.querySelector('#hero')?.nextElementSibling;
    const tickerBox = tickerEl
      ? (() => {
          const r = tickerEl.getBoundingClientRect();
          return { x: r.x, y: r.y, width: r.width, height: r.height };
        })()
      : null;

    const posterEls = Array.from(document.querySelectorAll('[data-hero-poster]'));
    const posters = posterEls.map((el) => {
      const r = el.getBoundingClientRect();
      return {
        id: el.getAttribute('data-hero-poster'),
        x: r.x,
        y: r.y,
        width: r.width,
        height: r.height,
        right: r.right,
        bottom: r.bottom,
      };
    });

    const boxIntersects = (a, b) =>
      a && b && !(a.x + a.width <= b.x + 1 || b.x + b.width <= a.x + 1 || a.y + a.height <= b.y + 1 || b.y + b.height <= a.y + 1);

    const intersections = [];
    const textTargets = [
      { key: 'name', box: nameBox },
      { key: 'heading', box: headingBox },
      { key: 'paragraph', box: paraBox },
      { key: 'btnViewWork', box: btn1Box },
      { key: 'btnAboutMe', box: btn2Box },
    ];

    const outOfBounds = [];
    const tickerCollisions = [];

    for (const p of posters) {
      for (const t of textTargets) {
        if (boxIntersects(p, t.box)) {
          intersections.push(`${p.id} <-> ${t.key}`);
        }
      }
      if (p.x < -1 || p.right > vw + 1) {
        outOfBounds.push(`${p.id} (x=${Math.round(p.x)}, right=${Math.round(p.right)}, vw=${vw})`);
      }
      if (tickerBox && p.bottom > tickerBox.y + 2) {
        tickerCollisions.push(`${p.id} (bottom=${Math.round(p.bottom)} > tickerY=${Math.round(tickerBox.y)})`);
      }
    }

    return {
      posterCount: posters.length,
      intersections,
      outOfBounds,
      tickerCollisions,
      posters,
    };
  }, vp.width);
}

async function main() {
  if (!fs.existsSync(OUT_DIR)) fs.mkdirSync(OUT_DIR, { recursive: true });

  const browser = await chromium.launch({ headless: true });
  const rows = [];
  let allPassed = true;

  for (const vp of VIEWPORTS) {
    const context = await browser.newContext({
      viewport: { width: vp.width, height: vp.height },
      deviceScaleFactor: 1,
    });
    const page = await context.newPage();
    page.setDefaultTimeout(15000);
    await page.addInitScript(() => {
      sessionStorage.setItem('proof_sheet_loaded', 'true');
      localStorage.setItem('portfolio_tools_hint_seen', 'true');
    });

    await page.goto(`${BASE_URL}/`, { waitUntil: 'networkidle', timeout: 15000 });
    await page.waitForTimeout(500);

    // 1. Check resting state
    const restState = await checkHeroState(page, vp);
    await page.screenshot({ path: path.join(OUT_DIR, `hero-after-${vp.name}.png`), fullPage: false });

    // 2. Drag each poster toward all 4 extremes (top-left toward text zone, bottom-right toward ticker/edge)
    const dragIssues = [];
    for (let i = 0; i < restState.posterCount; i++) {
      const posterLoc = page.locator('[data-hero-poster]').nth(i);
      const box = await posterLoc.boundingBox();
      if (!box) continue;
      const cx = box.x + box.width / 2;
      const cy = box.y + box.height / 2;

      // Attempt drag far left & up (toward text zone / header)
      await page.mouse.move(cx, cy);
      await page.mouse.down();
      await page.mouse.move(Math.max(10, cx - 450), Math.max(20, cy - 300), { steps: 6 });
      await page.mouse.up();
      await page.waitForTimeout(120);

      const afterDragUL = await checkHeroState(page, vp);
      if (afterDragUL.intersections.length || afterDragUL.outOfBounds.length || afterDragUL.tickerCollisions.length) {
        dragIssues.push(...afterDragUL.intersections, ...afterDragUL.outOfBounds, ...afterDragUL.tickerCollisions);
      }

      // Grab current position again & attempt drag far right & down (toward edge / ticker)
      const box2 = await posterLoc.boundingBox();
      if (box2) {
        const cx2 = box2.x + box2.width / 2;
        const cy2 = box2.y + box2.height / 2;
        await page.mouse.move(cx2, cy2);
        await page.mouse.down();
        await page.mouse.move(vp.width - 10, vp.height - 10, { steps: 6 });
        await page.mouse.up();
        await page.waitForTimeout(120);

        const afterDragBR = await checkHeroState(page, vp);
        if (afterDragBR.intersections.length || afterDragBR.outOfBounds.length || afterDragBR.tickerCollisions.length) {
          dragIssues.push(...afterDragBR.intersections, ...afterDragBR.outOfBounds, ...afterDragBR.tickerCollisions);
        }
      }
    }

    const restOk =
      restState.intersections.length === 0 &&
      restState.outOfBounds.length === 0 &&
      restState.tickerCollisions.length === 0;
    const dragOk = dragIssues.length === 0;
    const passed = restOk && dragOk;
    if (!passed) allPassed = false;

    const details = passed
      ? 'Zero intersections, inside viewport & above ticker'
      : [...restState.intersections, ...restState.outOfBounds, ...restState.tickerCollisions, ...dragIssues].slice(0, 3).join('; ');

    rows.push({
      viewport: vp.name,
      posters: restState.posterCount,
      restOk,
      dragOk,
      passed,
      details,
    });
    console.log(`[${vp.name}] Posters=${restState.posterCount} | Rest=${restOk ? 'PASS' : 'FAIL'} | ExtremeDrag=${dragOk ? 'PASS' : 'FAIL'} | ${details}`);

    await context.close();
  }

  await browser.close();

  const md = [
    `# Hero Overlap & Bounds Check Report (Phase R6-1)`,
    ``,
    `- **Date:** ${new Date().toISOString()}`,
    `- **Target:** Zero overlap with Nameplate, Heading, Paragraph, or Buttons; zero horizontal clipping; zero bottom ticker overlap — both at rest and after extreme drag in all directions.`,
    `- **Overall Status:** ${allPassed ? 'PASS (All 7 Viewports Clean)' : 'FAIL'}`,
    ``,
    `| Viewport | Posters | At Rest | Extreme Drag Test | Details |`,
    `|---|---:|:---:|:---:|---|`,
    ...rows.map(
      (r) =>
        `| ${r.viewport} | ${r.posters} | ${r.restOk ? '✅ PASS' : '❌ FAIL'} | ${r.dragOk ? '✅ PASS' : '❌ FAIL'} | ${r.details} |`
    ),
    ``,
  ].join('\n');

  fs.writeFileSync(REPORT_PATH, md, 'utf8');
  console.log(`Saved report to ${REPORT_PATH}`);
  clearTimeout(watchdog);
  process.exit(allPassed ? 0 : 1);
}

main().catch((err) => {
  console.error('Fatal in check-hero:', err);
  clearTimeout(watchdog);
  process.exit(1);
});
