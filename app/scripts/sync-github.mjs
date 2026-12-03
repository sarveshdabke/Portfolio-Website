import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '../..');
const IMG_OUT = path.join(ROOT_DIR, 'source-assets/github-images');
const README_OUT = path.join(ROOT_DIR, 'source-assets/github-readmes');
const RAW_CACHE = path.join(ROOT_DIR, 'source-assets/github-raw-sync.json');

const REPOS = [
  { slug: 'phishguard-ai', owner: 'sarveshdabke', repo: 'PhishGuard-AI' },
  { slug: 'astra-ai', owner: 'sarveshdabke', repo: 'Astra-AI' },
  { slug: 'website-scanner', owner: 'sarveshdabke', repo: 'Website-Scanner' },
  { slug: 'applypulse', owner: 'sarveshdabke', repo: 'ApplyPulse' },
  { slug: 'ai-reputation-manager', owner: 'sarveshdabke', repo: 'Ai_Reputation_Manager' },
  { slug: 'arogyalink', owner: 'sarveshdabke', repo: 'Arogyalink-Flutter-Flask' },
];

const HEADERS = {
  'User-Agent': 'SarveshDabkePortfolioSync/1.0',
  Accept: 'application/vnd.github+json',
};

const watchdog = setTimeout(() => {
  console.error('[sync-github] Global timeout 110s reached');
  process.exit(1);
}, 110000);

async function fetchJson(url) {
  const res = await fetch(url, { headers: HEADERS });
  if (!res.ok) return { error: `${res.status} ${res.statusText}`, url };
  return await res.json();
}

async function fetchText(url) {
  const res = await fetch(url, {
    headers: { 'User-Agent': 'SarveshDabkePortfolioSync/1.0', Accept: 'application/vnd.github.raw+json' },
  });
  if (!res.ok) return null;
  return await res.text();
}

function isLikelyScreenshot(filePath, slug) {
  const lower = filePath.toLowerCase();
  if (!/\.(png|jpe?g|webp)$/i.test(lower)) return false;
  // Exclude common app icons, splash/badges/favicon
  if (lower.includes('node_modules') || lower.includes('favicon') || lower.includes('logo')) {
    if (slug !== 'website-scanner' || !lower.includes('assets/img')) return false;
  }
  if (slug === 'phishguard-ai') {
    return lower.startsWith('docs/screenshots/');
  }
  if (slug === 'astra-ai') {
    return lower.startsWith('demo images/') || lower.includes('screenshot');
  }
  if (slug === 'website-scanner') {
    return lower.startsWith('assets/');
  }
  if (slug === 'applypulse') {
    return lower.startsWith('assets/');
  }
  if (slug === 'ai-reputation-manager') {
    // Check if any non-icon image exists
    return lower.includes('screenshot') || lower.includes('asset') || lower.includes('docs/');
  }
  if (slug === 'arogyalink') {
    return lower.includes('assets/images/pictures/');
  }
  return false;
}

async function downloadFile(url, dest) {
  const res = await fetch(url, { headers: { 'User-Agent': 'SarveshDabkePortfolioSync/1.0' } });
  if (!res.ok) return false;
  const buf = Buffer.from(await res.arrayBuffer());
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, buf);
  return buf.length;
}

async function main() {
  fs.mkdirSync(IMG_OUT, { recursive: true });
  fs.mkdirSync(README_OUT, { recursive: true });

  const today = new Date().toISOString().split('T')[0];
  const synced = [];

  for (const item of REPOS) {
    console.log(`\n=== Syncing ${item.owner}/${item.repo} (${item.slug}) ===`);
    const baseApi = `https://api.github.com/repos/${item.owner}/${item.repo}`;

    const meta = await fetchJson(baseApi);
    if (meta.error) {
      console.error(`Failed meta for ${item.repo}:`, meta.error);
      synced.push({ ...item, error: meta.error });
      continue;
    }

    const defaultBranch = meta.default_branch || 'main';
    const [languages, releases, treeRes, readme] = await Promise.all([
      fetchJson(`${baseApi}/languages`),
      fetchJson(`${baseApi}/releases`),
      fetchJson(`${baseApi}/git/trees/${defaultBranch}?recursive=1`),
      fetchText(`${baseApi}/readme`),
    ]);

    if (readme) {
      fs.writeFileSync(path.join(README_OUT, `${item.slug}.md`), readme, 'utf8');
    }

    const allTreeFiles = Array.isArray(treeRes?.tree)
      ? treeRes.tree.filter((n) => n.type === 'blob').map((n) => n.path)
      : [];

    const imagePaths = allTreeFiles.filter((p) => /\.(png|jpe?g|webp|gif|svg)$/i.test(p));
    const selectedScreenshots = allTreeFiles.filter((p) => isLikelyScreenshot(p, item.slug));

    console.log(`Default branch: ${defaultBranch}, Pushed: ${meta.pushed_at}, Images found: ${selectedScreenshots.length}`);

    const downloaded = [];
    for (const imgPath of selectedScreenshots) {
      const encodedPath = imgPath.split('/').map(encodeURIComponent).join('/');
      const rawUrl = `https://raw.githubusercontent.com/${item.owner}/${item.repo}/${defaultBranch}/${encodedPath}`;
      const localName = path.basename(imgPath);
      const localDest = path.join(IMG_OUT, item.slug, localName);
      const bytes = await downloadFile(rawUrl, localDest);
      if (bytes) {
        downloaded.push({ repoPath: imgPath, localFile: localName, bytes });
        console.log(`  Downloaded ${imgPath} (${Math.round(bytes / 1024)} KB)`);
      }
    }

    const releaseAssets = Array.isArray(releases)
      ? releases.flatMap((rel) =>
          (rel.assets || []).map((a) => ({
            tag: rel.tag_name,
            name: a.name,
            url: a.browser_download_url,
            size: a.size,
          }))
        )
      : [];

    synced.push({
      slug: item.slug,
      repo: `${item.owner}/${item.repo}`,
      htmlUrl: meta.html_url,
      description: meta.description || '',
      homepage: meta.homepage || '',
      topics: meta.topics || [],
      defaultBranch,
      pushedAt: meta.pushed_at,
      license: meta.license?.spdx_id || meta.license?.name || null,
      languages: languages && !languages.error ? languages : {},
      releaseAssets,
      allTreeFiles,
      allImageFiles: imagePaths,
      downloadedScreenshots: downloaded,
      readmeLength: readme ? readme.length : 0,
    });
  }

  fs.writeFileSync(RAW_CACHE, JSON.stringify({ fetchedAt: today, repos: synced }, null, 2));
  console.log(`\nSaved raw sync JSON to ${RAW_CACHE}`);
  clearTimeout(watchdog);
}

main().catch((err) => {
  console.error('Fatal in sync-github:', err);
  clearTimeout(watchdog);
  process.exit(1);
});
