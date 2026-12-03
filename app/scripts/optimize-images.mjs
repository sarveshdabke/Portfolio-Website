import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '../..');
const sourceDir = path.join(ROOT_DIR, 'source-assets/UIUXdesigns');
const outputDir = path.join(ROOT_DIR, 'app/public/work');
const manifestPath = path.join(ROOT_DIR, 'app/src/data/manifest.json');

// Target width breakpoints (never upscale beyond original)
const TARGET_WIDTHS = [480, 960, 1600];

function walk(dir) {
  let files = [];
  for (const item of fs.readdirSync(dir)) {
    const full = path.join(dir, item);
    if (fs.statSync(full).isDirectory()) files = files.concat(walk(full));
    else files.push(full);
  }
  return files;
}

// Map files to projects and readable metadata
function categorizeFile(relPath) {
  const norm = relPath.replace(/\\/g, '/');
  if (norm.startsWith('Slice juice brand identity/')) {
    return { project: 'slice-society', folder: 'slice-society' };
  }
  if (norm.startsWith('Logo case study/')) {
    return { project: 'dabur-redesign', folder: 'dabur-redesign' };
  }
  if (norm.startsWith('Logos/')) {
    return { project: 'logos', folder: 'logos' };
  }
  if (norm.startsWith('Webdesign/')) {
    return { project: 'undefined-streetwear', folder: 'undefined-streetwear' };
  }
  // Posters at root
  if (norm.includes('Instagram post - 48') || norm.includes('Instagram post - 50') || 
      norm.includes('Instagram post - 51') || norm.includes('Instagram post - 52')) {
    return { project: 'typography-series', folder: 'typography-series' };
  }
  if (norm.includes('Instagram post - 41') || norm.includes('Instagram post - 42') || 
      norm.includes('Instagram post - 43') || norm.includes('Instagram post - 44')) {
    return { project: 'posters', folder: 'posters' };
  }
  return { project: 'other', folder: 'other' };
}

// Generate descriptive honest alt texts per §B and §H
function getAltText(relPath, baseName) {
  const norm = relPath.replace(/\\/g, '/');
  if (norm.includes('Instagram post - 22')) return 'Mockup collage for Slice Society juice packaging with red reviewer markings.';
  if (norm.includes('Instagram post - 21')) return 'Slice Society social post featuring cold-pressed orange juice bottle on warm cream background with typography.';
  if (norm.includes('Instagram post - 20')) return 'Slice Society social post showing juice glass with fresh sliced ingredients and brand badge.';
  if (norm.includes('Instagram post - 19')) return 'Slice Society promotional graphic with cold-pressed juice bottle and citrus geometric pattern.';
  if (norm.includes('Frame 49')) return 'Slice Society typography and fruit icon pattern specimen in yellow and orange.';
  if (norm.includes('Frame 50')) return 'Slice Society bottled fruit juice line mockup with flavors Grape, Orange, Mango, Pineapple.';
  if (norm.includes('Frame 51')) return 'Slice Society brand identity lockup and repeating fruit icon pattern.';
  
  if (norm.includes('Logo case study/1.png')) return 'Dabur logo redesign case study cover slide by Sarvesh Dabke.';
  if (norm.includes('Logo case study/2.png')) return 'Dabur brand history and background overview slide.';
  if (norm.includes('Logo case study/3.png')) return 'Why redesign Dabur logo analysis slide.';
  if (norm.includes('Logo case study/4.png')) return 'Dabur redesign objectives slide: Simplify, Modernize, Versatility, Heritage.';
  if (norm.includes('Logo case study/5.png')) return 'Dabur Bio-Geometric Tree circular grid construction slide.';
  if (norm.includes('Logo case study/6.png')) return 'Dabur color system slide showing forest green, muted gold, and slate grey.';
  if (norm.includes('Logo case study/7.png')) return 'Dabur typography specimen slide showing Poppins typeface.';
  if (norm.includes('Logo case study/8.png')) return 'Dabur old logo versus new redesign comparison slide.';
  if (norm.includes('Logo case study/9.png')) return 'Dabur redesign improvements and structure analysis slide.';
  if (norm.includes('Logo case study/10.png')) return 'Dabur identity applications mockup slide showing app icon, product packaging, and apparel.';
  if (norm.includes('Logo case study/11.png')) return 'Dabur redesign project conclusion slide.';
  if (norm.includes('Logo case study/12.png')) return 'Dabur redesign contact and thank you slide.';

  if (norm.includes('Instagram post - 41')) return 'Wavelength poster design for underground electronic music festival.';
  if (norm.includes('Instagram post - 42')) return 'Eclipse cinematic film festival poster design with lunar motif.';
  if (norm.includes('Instagram post - 43')) return 'Aura X luxury fragrance promotional advertising poster.';
  if (norm.includes('Instagram post - 44')) return 'Earth Can Not Breathe environmental awareness poster.';

  if (norm.includes('Instagram post - 48')) return 'Silence is Loud typography poster design with large condensed lettering.';
  if (norm.includes('Instagram post - 50')) return 'Think Fast typography poster with energetic layout and kinetic text.';
  if (norm.includes('Instagram post - 51')) return 'Noise Raw Real typographic poster exploring editorial contrast and texture.';
  if (norm.includes('Instagram post - 52')) return 'Contrast typography poster showing bold black and white type scales.';

  if (norm.includes('A4 - 1')) return 'Nexit Construction logo design mark on white background.';
  if (norm.includes('A4 - 6')) return 'Bakers Kitchen logo design mark on white background.';
  if (norm.includes('A4 - 7')) return 'Aunty Didis Kitchen logo design mark on white background.';
  if (norm.includes('A4 - 9')) return 'StarTimes logo design mark on white background.';
  if (norm.includes('Frame 11')) return 'Colgate concept logo redesign mark on white background.';
  if (norm.includes('Frame 8')) return 'Britannia concept logo redesign mark on white background.';
  if (norm.includes('Frame 20')) return 'Brewleaf vector brand logo mark.';
  if (norm.includes('Frame 28')) return 'Wirey Optics vector brand logo mark.';

  if (norm.includes('Desktop - 8')) return 'Undefined Streetwear e-commerce desktop landing page design with dark aesthetic and electric magenta accent.';

  return `Design asset ${baseName}`;
}

async function run() {
  console.log('--- Starting Image Pipeline & Optimization ---');
  if (!fs.existsSync(sourceDir)) {
    console.log('[images] Private source-assets/UIUXdesigns folder is not present in this repository.');
    console.log('[images] Pre-optimized WebP/SVG artwork is already committed under app/public/work/. Skipping.');
    return;
  }
  if (!fs.existsSync(outputDir)) fs.mkdirSync(outputDir, { recursive: true });

  const allFiles = walk(sourceDir);
  const manifest = {};
  let totalOrigBytes = 0;
  let totalOptBytes = 0;

  for (const filePath of allFiles) {
    const rel = path.relative(sourceDir, filePath);
    const ext = path.extname(filePath).toLowerCase();
    const baseName = path.basename(filePath, ext);
    const { project, folder } = categorizeFile(rel);
    const destProjectDir = path.join(outputDir, folder);
    if (!fs.existsSync(destProjectDir)) fs.mkdirSync(destProjectDir, { recursive: true });

    const stats = fs.statSync(filePath);
    totalOrigBytes += stats.size;

    // Handle SVG files: copy directly
    if (ext === '.svg') {
      const destSvg = path.join(destProjectDir, `${baseName}.svg`);
      fs.copyFileSync(filePath, destSvg);
      totalOptBytes += stats.size;

      const id = `${project}-${baseName.toLowerCase().replace(/\s+/g, '-')}`;
      manifest[id] = {
        id,
        project,
        file: `/work/${folder}/${baseName}.svg`,
        originalFile: rel,
        isSvg: true,
        width: 585,
        height: 775,
        aspectRatio: 585 / 775,
        alt: getAltText(rel, baseName),
      };
      console.log(`[SVG Copied] ${rel} -> /work/${folder}/${baseName}.svg`);
      continue;
    }

    if (ext !== '.png' && ext !== '.jpg' && ext !== '.jpeg') continue;

    // Process Raster with Sharp
    const img = sharp(filePath);
    const meta = await img.metadata();
    const origWidth = meta.width;
    const origHeight = meta.height;
    const aspectRatio = origWidth / origHeight;

    // Check for known issue: Slice Post 22
    const needsFix = rel.includes('Instagram post - 22');

    // Dominant color extraction
    const { dominant } = await img.stats();
    const dominantHex = `#${((1 << 24) + (dominant.r << 16) + (dominant.g << 8) + dominant.b).toString(16).slice(1)}`;

    // Generate 24px blurred base64 placeholder
    const placeholderBuffer = await sharp(filePath)
      .resize(24, Math.round(24 / aspectRatio), { fit: 'inside' })
      .webp({ quality: 20 })
      .toBuffer();
    const placeholder = `data:image/webp;base64,${placeholderBuffer.toString('base64')}`;

    // Available widths (never upscale)
    const availableWidths = TARGET_WIDTHS.filter(w => w <= origWidth);
    if (availableWidths.length === 0 || !availableWidths.includes(origWidth)) {
      availableWidths.push(origWidth);
    }
    availableWidths.sort((a, b) => a - b);

    const safeBase = baseName.toLowerCase().replace(/[^a-z0-9_-]/g, '-').replace(/-+/g, '-');
    const widthMap = {};

    for (const w of availableWidths) {
      const targetHeight = Math.round(w / aspectRatio);
      const outFileName = `${safeBase}-${w}w.webp`;
      const outPath = path.join(destProjectDir, outFileName);

      await sharp(filePath)
        .resize(w, targetHeight, { fit: 'inside' })
        .webp({ quality: 82, effort: 4 })
        .toFile(outPath);

      const outStat = fs.statSync(outPath);
      totalOptBytes += outStat.size;
      widthMap[w] = `/work/${folder}/${outFileName}`;
    }

    // Default primary WebP
    const defaultWidth = availableWidths[availableWidths.length - 1];
    const defaultSrc = widthMap[defaultWidth];

    // Build srcset string
    const srcset = availableWidths.map(w => `${widthMap[w]} ${w}w`).join(', ');

    const id = `${project}-${safeBase}`;
    manifest[id] = {
      id,
      project,
      src: defaultSrc,
      srcset,
      widthMap,
      availableWidths,
      width: origWidth,
      height: origHeight,
      aspectRatio: Number(aspectRatio.toFixed(4)),
      dominantColor: dominantHex,
      placeholder,
      alt: getAltText(rel, baseName),
      needsFix,
      originalSizeKB: Number((stats.size / 1024).toFixed(1)),
    };

    console.log(`[Optimized] ${rel} -> ${availableWidths.length} sizes (Orig: ${(stats.size/1024).toFixed(0)}KB)`);
  }

  // Write manifest.json
  const manifestDir = path.dirname(manifestPath);
  if (!fs.existsSync(manifestDir)) fs.mkdirSync(manifestDir, { recursive: true });
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2), 'utf-8');

  console.log('--- Optimization Complete ---');
  console.log(`Total original size: ${(totalOrigBytes / (1024 * 1024)).toFixed(2)} MB`);
  console.log(`Total optimized size: ${(totalOptBytes / (1024 * 1024)).toFixed(2)} MB`);
  console.log(`Manifest written to: ${manifestPath} with ${Object.keys(manifest).length} items.`);
}

run().catch(err => {
  console.error('Pipeline error:', err);
  process.exit(1);
});
