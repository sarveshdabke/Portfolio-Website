import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const publicDir = path.resolve(__dirname, '../public');
const manifestPath = path.resolve(__dirname, '../src/data/manifest.json');
const contentPath = path.resolve(__dirname, '../src/data/content.js');

function validate() {
  console.log('[Asset Validator] Validating all manifest & content assets against public/...');

  if (!fs.existsSync(manifestPath)) {
    console.error(`FATAL: manifest.json not found at ${manifestPath}`);
    process.exit(1);
  }

  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8'));
  const missingFiles = [];
  let totalChecked = 0;

  // 1. Validate manifest files
  for (const [id, entry] of Object.entries(manifest)) {
    const targets = [];
    if (entry.src) targets.push(entry.src);
    if (entry.file && entry.file !== entry.src) targets.push(entry.file);

    if (entry.srcset) {
      const parts = entry.srcset.split(',').map((s) => s.trim().split(' ')[0]);
      targets.push(...parts);
    }

    for (const rawUrl of targets) {
      if (!rawUrl || rawUrl.startsWith('http')) continue;
      totalChecked++;

      // Decode URL if encoded
      const cleanPath = decodeURI(rawUrl.replace(/^\//, ''));
      const fullPath = path.join(publicDir, cleanPath);

      if (!fs.existsSync(fullPath)) {
        missingFiles.push({
          id,
          missingPath: rawUrl,
          resolvedSystemPath: fullPath,
        });
      }
    }
  }

  // 2. Validate content.js referenced keys
  if (fs.existsSync(contentPath)) {
    const contentText = fs.readFileSync(contentPath, 'utf-8');
    const heroMatches = contentText.match(/heroImage:\s*["']([^"']+)["']/g) || [];
    for (const m of heroMatches) {
      const key = m.replace(/heroImage:\s*["']/, '').replace(/["']/, '');
      if (!manifest[key]) {
        missingFiles.push({
          id: 'content.js:heroImage',
          missingPath: key,
          resolvedSystemPath: `Missing key in manifest.json: "${key}"`,
        });
      }
    }
  }

  if (missingFiles.length > 0) {
    console.error('\n❌ [BUILD FAILED] Missing asset files detected:');
    for (const err of missingFiles) {
      console.error(`  - Key [${err.id}]: "${err.missingPath}" -> ${err.resolvedSystemPath}`);
    }
    console.error(`\nTotal missing assets: ${missingFiles.length}. Fix the manifest or copy missing assets before building.`);
    process.exit(1);
  }

  // 3. Validate Location Rule: old city prohibited in app/src, index.html
  const oldCity = String.fromCharCode(107, 97, 108, 121, 97, 110);
  const oldCityAcc = String.fromCharCode(107, 97, 108, 121, 257, 110);
  const bannedWord = new RegExp(`${oldCity}|${oldCityAcc}`, 'i');
  const bannedViolations = [];
  const checkDirs = [
    path.resolve(__dirname, '../src'),
    path.resolve(__dirname, '../index.html'),
  ];

  function scanText(itemPath) {
    if (!fs.existsSync(itemPath)) return;
    const stat = fs.statSync(itemPath);
    if (stat.isFile()) {
      const txt = fs.readFileSync(itemPath, 'utf-8');
      if (bannedWord.test(txt)) {
        bannedViolations.push(itemPath);
      }
    } else if (stat.isDirectory()) {
      for (const f of fs.readdirSync(itemPath)) {
        scanText(path.join(itemPath, f));
      }
    }
  }

  checkDirs.forEach(scanText);

  if (bannedViolations.length > 0) {
    console.error(`\n[BUILD FAILED] Prohibited location detected in:`);
    bannedViolations.forEach((v) => console.error(`  - ${v}`));
    console.error('All locations must be "Dombivli, Maharashtra, India".');
    process.exit(1);
  }

  console.log(`[Asset Validator Passed] Checked ${totalChecked} asset paths across manifest & content. Zero missing files!`);
  console.log(`[Location Rule Passed] Zero prohibited city references found in app source files.`);
}

validate();
