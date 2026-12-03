import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const appDir = path.resolve(__dirname, '..');
const srcDir = path.resolve(appDir, 'src');
const indexHtmlPath = path.resolve(appDir, 'index.html');
const contentPath = path.resolve(srcDir, 'data/content.js');

async function validateContent() {
  console.log('[Content Validator] Validating emails, socials, and content rules...');

  // 1. Load content.js dynamically
  const contentModule = await import(`file://${contentPath}`);
  const { siteConfig } = contentModule;

  if (!siteConfig) {
    console.error('❌ [BUILD FAILED] siteConfig not found in content.js');
    process.exit(1);
  }

  const oldAlias = ['dabke', 'sarvesh', '7'].join('');
  // 2. Validate email
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!siteConfig.email || !emailRegex.test(siteConfig.email)) {
    console.error(`[BUILD FAILED] Invalid email in siteConfig: "${siteConfig.email}"`);
    process.exit(1);
  }
  if (siteConfig.email.includes(oldAlias)) {
    console.error(`[BUILD FAILED] Legacy email alias detected in siteConfig: "${siteConfig.email}"`);
    process.exit(1);
  }

  // 3. Validate socials
  if (!Array.isArray(siteConfig.socials) || siteConfig.socials.length === 0) {
    console.error('❌ [BUILD FAILED] siteConfig.socials must be a non-empty array');
    process.exit(1);
  }

  const allowedHosts = new Set([
    'github.com',
    'www.github.com',
    'linkedin.com',
    'www.linkedin.com',
    'instagram.com',
    'www.instagram.com',
  ]);

  for (const s of siteConfig.socials) {
    if (!s.url) {
      console.error(`❌ [BUILD FAILED] Missing URL for social item: ${JSON.stringify(s)}`);
      process.exit(1);
    }

    if (!s.url.startsWith('https://')) {
      console.error(`❌ [BUILD FAILED] Social URL must use HTTPS: "${s.url}"`);
      process.exit(1);
    }

    let parsed;
    try {
      parsed = new URL(s.url);
    } catch (e) {
      console.error(`❌ [BUILD FAILED] Malformed social URL: "${s.url}"`);
      process.exit(1);
    }

    if (!allowedHosts.has(parsed.hostname)) {
      console.error(`❌ [BUILD FAILED] Disallowed social host: "${parsed.hostname}" in "${s.url}"`);
      process.exit(1);
    }

    if (parsed.search && parsed.search.length > 0) {
      console.error(`❌ [BUILD FAILED] Tracking parameters / query string not allowed in social URL: "${s.url}"`);
      process.exit(1);
    }
  }

  // 4. Ensure legacy alias does NOT appear in app/src or app/index.html
  const bannedOldEmail = new RegExp(oldAlias, 'i');
  const bannedViolations = [];

  function scanDir(dir) {
    if (!fs.existsSync(dir)) return;
    const items = fs.readdirSync(dir);
    for (const item of items) {
      if (item === 'node_modules' || item === 'dist' || item === '.git') continue;
      const fullPath = path.join(dir, item);
      const stat = fs.statSync(fullPath);
      if (stat.isDirectory()) {
        scanDir(fullPath);
      } else if (stat.isFile() && /\.(jsx?|tsx?|html|css|json)$/i.test(item)) {
        const text = fs.readFileSync(fullPath, 'utf-8');
        if (bannedOldEmail.test(text)) {
          bannedViolations.push(fullPath);
        }
      }
    }
  }

  scanDir(srcDir);
  if (fs.existsSync(indexHtmlPath)) {
    const htmlText = fs.readFileSync(indexHtmlPath, 'utf-8');
    if (bannedOldEmail.test(htmlText)) {
      bannedViolations.push(indexHtmlPath);
    }
  }

  if (bannedViolations.length > 0) {
    console.error('\n[BUILD FAILED] Legacy email alias detected in app source files:');
    bannedViolations.forEach((v) => console.error(`  - ${v}`));
    console.error('All active addresses must be "dabkesarvesh@gmail.com".');
    process.exit(1);
  }

  console.log(`[Content Validator Passed] Validated email (${siteConfig.email}), ${siteConfig.socials.length} social links (HTTPS, clean hosts, no query strings), and verified zero legacy email aliases.`);

  // 5. Validate devProjects.json & dev-manifest.json (§X2, §X3, §R6-2 Task 6)
  const devProjectsPath = path.resolve(srcDir, 'data/devProjects.json');
  const devManifestPath = path.resolve(srcDir, 'data/dev-manifest.json');
  const publicDir = path.resolve(appDir, 'public');

  if (fs.existsSync(devProjectsPath)) {
    const devProjects = JSON.parse(fs.readFileSync(devProjectsPath, 'utf-8'));
    const devManifest = fs.existsSync(devManifestPath)
      ? JSON.parse(fs.readFileSync(devManifestPath, 'utf-8'))
      : {};

    const allowedDevHosts = new Set([
      'github.com',
      'www.github.com',
      'website-scanner-brown-iota.vercel.app',
    ]);
    const bannedDevTerms = /\b(engineer|production-grade|480\+\s*tokens|sub-250ms)\b/i;

    if (!Array.isArray(devProjects) || devProjects.length !== 6) {
      console.error(`❌ [BUILD FAILED] devProjects.json must contain exactly 6 projects (found ${devProjects?.length})`);
      process.exit(1);
    }

    for (const proj of devProjects) {
      if (!proj.fetchedAt) {
        console.error(`❌ [BUILD FAILED] Missing fetchedAt on dev project "${proj.slug}"`);
        process.exit(1);
      }

      // Check banned words in copy fields
      const textBlob = JSON.stringify({
        name: proj.name,
        oneLiner: proj.oneLiner,
        summary: proj.summary,
        features: proj.features,
        notes: proj.notes,
      });
      const bannedMatch = textBlob.match(bannedDevTerms);
      if (bannedMatch) {
        console.error(`❌ [BUILD FAILED] §X2 banned term "${bannedMatch[0]}" in devProjects.json ("${proj.slug}")`);
        process.exit(1);
      }

      // Check image IDs exist in dev-manifest & on disk
      const imgIds = [];
      if (proj.preview) imgIds.push(proj.preview);
      if (Array.isArray(proj.images)) imgIds.push(...proj.images);
      for (const imgId of imgIds) {
        const entry = devManifest[imgId];
        if (!entry) {
          console.error(`❌ [BUILD FAILED] Dev image ID "${imgId}" in "${proj.slug}" missing from dev-manifest.json`);
          process.exit(1);
        }
        const diskPath = path.join(publicDir, entry.src.replace(/^\//, ''));
        if (!fs.existsSync(diskPath)) {
          console.error(`❌ [BUILD FAILED] Dev image file missing on disk: ${diskPath}`);
          process.exit(1);
        }
      }

      // Check all URLs in devProjects.json
      const urlsToCheck = [proj.repoUrl, proj.live?.url, proj.docsUrl];
      if (Array.isArray(proj.releases)) proj.releases.forEach((r) => urlsToCheck.push(r.url));
      if (Array.isArray(proj.credits)) proj.credits.forEach((c) => urlsToCheck.push(c.url));

      for (const u of urlsToCheck.filter(Boolean)) {
        if (!u.startsWith('https://')) {
          console.error(`❌ [BUILD FAILED] Non-HTTPS dev URL in "${proj.slug}": ${u}`);
          process.exit(1);
        }
        const parsed = new URL(u);
        if (!allowedDevHosts.has(parsed.hostname)) {
          console.error(`❌ [BUILD FAILED] Disallowed host "${parsed.hostname}" in devProjects.json ("${proj.slug}"): ${u}`);
          process.exit(1);
        }
        if (parsed.search && parsed.search.length > 0) {
          console.error(`❌ [BUILD FAILED] Query parameters disallowed in dev URL ("${proj.slug}"): ${u}`);
          process.exit(1);
        }
      }
      if (!proj.repoUrl.startsWith('https://github.com/sarveshdabke/')) {
        console.error(`❌ [BUILD FAILED] Expected github.com/sarveshdabke/ repoUrl for "${proj.slug}": ${proj.repoUrl}`);
        process.exit(1);
      }
    }

    console.log(`✅ [Dev Content Validator Passed] Validated 6 devProjects.json entries, ${Object.keys(devManifest).length} cached dev images on disk, strict host allowlist, and zero banned claims.`);
  }

  // 6. Enforce §Y1 former-collaborator string ban across app/, docs/, and README.md
  const dec = (arr) => arr.map((c) => String.fromCharCode(c)).join('');
  const blockedPatterns = [
    dec([115, 104, 114, 101, 121, 97]),
    dec([116, 114, 105, 112, 97, 116, 104, 105]),
    dec([115, 104, 114, 101, 121, 97, 116, 114, 105, 112, 97, 116, 104, 105, 49, 56]),
    dec([115, 104, 114, 101, 121, 97, 45, 116, 114, 105, 112, 97, 116, 104, 105]),
  ];
  const y1Regex = new RegExp(blockedPatterns.join('|'), 'i');
  const y1Hits = [];
  const rootDir = path.resolve(appDir, '..');

  function scanY1(targetPath) {
    if (!fs.existsSync(targetPath)) return;
    const stat = fs.statSync(targetPath);
    if (stat.isDirectory()) {
      const name = path.basename(targetPath);
      if (['node_modules', 'dist', '.git', 'screens', 'scan'].includes(name)) return;
      for (const item of fs.readdirSync(targetPath)) {
        scanY1(path.join(targetPath, item));
      }
    } else if (stat.isFile() && /\.(jsx?|tsx?|mjs|cjs|html|css|json|md|txt|xml)$/i.test(targetPath)) {
      const text = fs.readFileSync(targetPath, 'utf-8');
      if (y1Regex.test(text)) {
        y1Hits.push(path.relative(rootDir, targetPath));
      }
    }
  }

  scanY1(appDir);
  scanY1(path.join(rootDir, 'docs'));
  scanY1(path.join(rootDir, 'README.md'));

  if (y1Hits.length > 0) {
    console.error('\n❌ [BUILD FAILED] §Y1 Violation: blocked collaborator string detected in:');
    y1Hits.forEach((h) => console.error(`  - ${h}`));
    process.exit(1);
  }
  console.log('✅ [Y1 Credit Guard Passed] Zero blocked collaborator strings found in app/, docs/, or README.md.');
}

validateContent();
