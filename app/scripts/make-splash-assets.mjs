import { chromium } from 'playwright';
import sharp from 'sharp';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const APP_DIR = path.resolve(__dirname, '..');
const OUT_DIR = path.join(APP_DIR, 'public/splash');
const BASE_URL = process.env.BASE_URL || 'http://localhost:5173';

const watchdog = setTimeout(() => {
  console.error('[make-splash-assets] Global watchdog 90s exceeded.');
  process.exit(1);
}, 90000);

const BINARY_TOKEN = 'SARVESH DABKE'
  .split('')
  .map((c) => c.charCodeAt(0).toString(2).padStart(8, '0'))
  .join('');

/**
 * Render a deterministic Floyd-Steinberg ASCII '0'/'1' binary portrait image
 * offline via Playwright headless canvas so the splash requires zero runtime <canvas> (§Z2).
 */
async function generateBinaryPortraitWebP(page, sourcePhotoPath, outPath, w = 440, h = 550) {
  const rawBuf = await sharp(sourcePhotoPath)
    .resize(w, h, { fit: 'cover', position: 'attention' })
    .grayscale()
    .removeAlpha()
    .raw()
    .toBuffer();

  // Compute grid density (64 cols)
  const cols = 52;
  const cellW = w / cols;
  const rows = Math.floor(h / (cellW * 1.12));
  const cellH = h / rows;

  const grid = new Float32Array(cols * rows);
  for (let r = 0; r < rows; r++) {
    const sy = Math.min(h - 1, Math.floor((r + 0.5) * cellH));
    for (let c = 0; c < cols; c++) {
      const sx = Math.min(w - 1, Math.floor((c + 0.5) * cellW));
      grid[r * cols + c] = rawBuf[sy * w + sx];
    }
  }

  // Floyd-Steinberg dithering to binary ink intensity
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const idx = r * cols + c;
      const oldVal = grid[idx];
      const newVal = oldVal < 138 ? 0 : 255;
      grid[idx] = newVal;
      const err = oldVal - newVal;
      if (c + 1 < cols) grid[idx + 1] += err * (7 / 16);
      if (r + 1 < rows) {
        if (c > 0) grid[idx + cols - 1] += err * (3 / 16);
        grid[idx + cols] += err * (5 / 16);
        if (c + 1 < cols) grid[idx + cols + 1] += err * (1 / 16);
      }
    }
  }

  // Paint crisp 0 / 1 glyphs onto an SVG buffer, rasterize with sharp (stripped metadata)
  let texts = '';
  let bitIdx = 0;
  for (let r = 0; r < rows; r++) {
    const y = ((r + 0.8) * cellH).toFixed(1);
    for (let c = 0; c < cols; c++) {
      const idx = r * cols + c;
      const ch = BINARY_TOKEN[bitIdx % BINARY_TOKEN.length];
      bitIdx++;
      const dark = grid[idx] === 0;
      const fill = dark ? '#121110' : 'rgba(18,17,16,0.14)';
      const weight = dark ? '700' : '400';
      const x = (c * cellW + cellW * 0.5).toFixed(1);
      texts += `<text x="${x}" y="${y}" font-size="${(cellW * 1.05).toFixed(1)}" font-weight="${weight}" fill="${fill}">${ch}</text>`;
    }
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
    <rect width="100%" height="100%" fill="#EEE7D7"/>
    <g font-family="monospace" text-anchor="middle">${texts}</g>
  </svg>`;

  await sharp(Buffer.from(svg))
    .webp({ quality: 82, effort: 5 })
    .toFile(outPath);
}

async function run() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const browser = await chromium.launch({ headless: true });

  // 1. Capture desktop and mobile real Home hero preview (static ?splash=off)
  const specs = [
    { name: 'preview-desktop.webp', width: 1440, height: 900, quality: 76, maxBytes: 150 * 1024 },
    { name: 'preview-mobile.webp', width: 390, height: 844, isMobile: true, quality: 76, maxBytes: 150 * 1024 },
  ];

  for (const s of specs) {
    const context = await browser.newContext({
      viewport: { width: s.width, height: s.height },
      deviceScaleFactor: 1,
      isMobile: Boolean(s.isMobile),
      reducedMotion: 'reduce',
    });
    const page = await context.newPage();
    page.setDefaultTimeout(12000);
    await page.addInitScript(() => {
      sessionStorage.setItem('proof_sheet_loaded', 'true');
      localStorage.setItem('portfolio_tools_hint_seen', 'true');
    });

    try {
      await page.goto(`${BASE_URL}/?splash=off`, { waitUntil: 'load', timeout: 12000 });
      await page.evaluate(async () => {
        if (document.fonts && document.fonts.ready) await document.fonts.ready;
        await Promise.all(
          Array.from(document.images)
            .filter((img) => !img.complete)
            .map(
              (img) =>
                new Promise((res) => {
                  img.addEventListener('load', res, { once: true });
                  img.addEventListener('error', res, { once: true });
                  setTimeout(res, 2500);
                })
            )
        );
      });
      await page.waitForTimeout(300);
      const rawPng = await page.screenshot({ fullPage: false, animations: 'disabled' });
      let q = s.quality;
      const targetPath = path.join(OUT_DIR, s.name);
      await sharp(rawPng).webp({ quality: q, effort: 5 }).toFile(targetPath);
      while (fs.statSync(targetPath).size > s.maxBytes && q > 42) {
        q -= 8;
        await sharp(rawPng).webp({ quality: q, effort: 5 }).toFile(targetPath);
      }
      console.log(`[make-splash-assets] Saved ${s.name}: ${(fs.statSync(targetPath).size / 1024).toFixed(1)} KB (q=${q})`);
    } finally {
      await context.close();
    }
  }

  // 2. Process tight face crop from existing processed face crop (no metadata, §Z2 / §T4)
  const sourceFace = path.join(APP_DIR, 'public/about/portrait-paper-face.webp');
  if (!fs.existsSync(sourceFace)) {
    throw new Error(`Missing source portrait asset: ${sourceFace}`);
  }

  const facePhotoOut = path.join(OUT_DIR, 'face-photo.webp');
  const faceBinaryOut = path.join(OUT_DIR, 'face-binary.webp');

  const meta = await sharp(sourceFace).metadata();
  const srcW = meta.width || 900;
  const srcH = meta.height || 1125;
  const extractBox = {
    left: Math.round(srcW * 0.16),
    top: Math.round(srcH * 0.34),
    width: Math.round(srcW * 0.68),
    height: Math.round(srcH * 0.62),
  };

  await sharp(sourceFace)
    .extract(extractBox)
    .resize(320, 380, { fit: 'cover', position: 'center' })
    .webp({ quality: 78, effort: 5 })
    .toFile(facePhotoOut);

  await generateBinaryPortraitWebP(null, facePhotoOut, faceBinaryOut, 320, 380);

  console.log(
    `[make-splash-assets] Saved face-photo.webp (${(fs.statSync(facePhotoOut).size / 1024).toFixed(1)} KB) and face-binary.webp (${(fs.statSync(faceBinaryOut).size / 1024).toFixed(1)} KB)`
  );

  await browser.close();
  clearTimeout(watchdog);
  process.exit(0);
}

run().catch((err) => {
  console.error('[make-splash-assets] Error:', err);
  clearTimeout(watchdog);
  process.exit(1);
});
