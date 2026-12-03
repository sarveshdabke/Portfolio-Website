import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '../..');
const OUT_DIR = path.join(ROOT_DIR, 'docs/screens/r6-dev-pages');
const BASE_URL = process.env.BASE_URL || 'http://localhost:5173';

const DEV_ROUTES = [
  { slug: 'home', path: '/dev' },
  { slug: 'phishguard-ai', path: '/dev/phishguard-ai' },
  { slug: 'astra-ai', path: '/dev/astra-ai' },
  { slug: 'website-scanner', path: '/dev/website-scanner' },
  { slug: 'applypulse', path: '/dev/applypulse' },
  { slug: 'ai-reputation-manager', path: '/dev/ai-reputation-manager' },
  { slug: 'arogyalink', path: '/dev/arogyalink' },
];

const VIEWPORTS = [
  { name: '1440x900', width: 1440, height: 900 },
  { name: '390x844', width: 390, height: 844 },
];

const watchdog = setTimeout(() => {
  console.error('[Verify Dev Pages] Watchdog timeout 110s');
  process.exit(1);
}, 110000);

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const browser = await chromium.launch({ headless: true });
  const errors = [];

  for (const vp of VIEWPORTS) {
    const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
    const page = await ctx.newPage();
    page.setDefaultTimeout(15000);
    page.on('pageerror', (e) => errors.push(`${vp.name}: ${e.message}`));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(`${vp.name}: ${m.text()}`); });

    await page.addInitScript(() => {
      sessionStorage.setItem('dev_boot_done', 'true');
    });

    for (const r of DEV_ROUTES) {
      await page.goto(`${BASE_URL}${r.path}`, { waitUntil: 'networkidle', timeout: 15000 });
      await page.waitForTimeout(450);

      // Scroll through container incrementally so every loading="lazy" screenshot loads cleanly
      await page.evaluate(async () => {
        const scroller = document.querySelector('main.dev-scroll-pane');
        if (scroller) {
          const maxScroll = scroller.scrollHeight;
          for (const frac of [0.25, 0.5, 0.75, 1.0]) {
            scroller.scrollTop = Math.round(maxScroll * frac);
            await new Promise((res) => setTimeout(res, 180));
          }
          scroller.scrollTop = 0;
        }
      });
      await page.waitForTimeout(450);

      const audit = await page.evaluate((slug) => {
        const imgs = Array.from(document.querySelectorAll('main img'));
        const brokenImgs = imgs.filter((img) => !img.complete || img.naturalWidth === 0).map((i) => i.src);
        const croppedImgs = imgs
          .filter((img) => {
            const r = img.getBoundingClientRect();
            if (r.width === 0 || r.height === 0) return false;
            const nat = img.naturalWidth / img.naturalHeight;
            const ren = r.width / r.height;
            return Math.abs((ren - nat) / nat) > 0.08;
          })
          .map((i) => i.src);
        const overflow = document.documentElement.scrollWidth > window.innerWidth + 2;
        const text = document.body.innerText;
        const hasLiveBtn = Array.from(document.querySelectorAll('a')).some((a) => /Live demo/i.test(a.textContent));

        return { imgCount: imgs.length, brokenImgs, croppedImgs, overflow, text, hasLiveBtn, title: document.title };
      }, r.slug);

      if (audit.brokenImgs.length || audit.croppedImgs.length || audit.overflow) {
        console.error(`❌ Visual/Image failure on ${r.path} (${vp.name}):`, audit);
        process.exit(1);
      }

      // Specific rule assertions (§X2, §X4)
      if (r.slug === 'phishguard-ai' && audit.hasLiveBtn) {
        throw new Error('PhishGuard AI must NOT display a Live demo link');
      }
      if (r.slug === 'website-scanner' && (!audit.hasLiveBtn || !audit.text.includes('30 to 60 seconds'))) {
        throw new Error('Website Scanner missing live demo button or cold-start note');
      }
      if (r.slug === 'arogyalink' && (!audit.text.includes('Sarvesh Dabke') || !audit.text.includes('Pinterest'))) {
        throw new Error('Arogyalink missing README-based UI/UX credit or Pinterest imagery note');
      }
      if (r.slug === 'ai-reputation-manager' && !audit.text.includes('Pipeline diagram (drawn from the README)')) {
        throw new Error('AI Reputation Manager missing README pipeline diagram label');
      }

      await page.screenshot({ path: path.join(OUT_DIR, `dev-${r.slug}-${vp.name}.png`), fullPage: false });
      console.log(`✅ ${r.path} (${vp.name}) — ${audit.imgCount} images intact, 0 crop, 0 overflow`);
    }

    await ctx.close();
  }

  await browser.close();
  if (errors.length > 0) {
    console.error('❌ Console/Page errors:', errors);
    process.exit(1);
  }
  console.log('\n✅ All 7 Dev pages passed image integrity, rule assertions, and responsive checks!');
  clearTimeout(watchdog);
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  clearTimeout(watchdog);
  process.exit(1);
});
