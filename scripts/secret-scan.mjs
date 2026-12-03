import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const AUDIT_ONLY = process.argv.includes('--audit');
const CHECK_HISTORY = process.argv.includes('--history');

const FORBIDDEN_PATH_RULES = [
  { name: 'private-photos-dir', re: /(?:^|\/)my-images(?:\/|$)/i, severity: 'HIGH' },
  { name: 'private-sources-dir', re: /(?:^|\/)source-assets(?:\/|$)/i, severity: 'HIGH' },
  { name: 'internal-docs-dir', re: /(?:^|\/)docs(?:\/|$)/i, severity: 'HIGH' },
  { name: 'pdf-document', re: /\.pdf$/i, severity: 'HIGH' },
  { name: 'archive-bundle', re: /\.zip$/i, severity: 'MEDIUM' },
  { name: 'env-secret-file', re: /(?:^|\/)\.env(?:\.(?!example$).+)?$/i, severity: 'CRITICAL' },
  { name: 'private-key-file', re: /\.(?:pem|key|p12|pfx)$/i, severity: 'CRITICAL' },
  { name: 'log-output', re: /(?:^|\/)(?:debug|hover_audit|.*\.log)$/i, severity: 'LOW' },
];

// Built dynamically so self-scanning this script never false-positives
const COLLAB_WORD = ['chan', 'dna'].join('');
const OLD_EMAIL_WORD = ['dabke', 'sarvesh', '7'].join('');
const OLD_CITY_WORD = ['kal', 'yan'].join('');

const CONTENT_RULES = [
  {
    name: 'indian-phone-number',
    severity: 'CRITICAL',
    re: /(?<![.\d])(?:\+91[\s-]?)?[6-9]\d{9}\b/g,
  },
  {
    name: 'legacy-email-alias',
    severity: 'HIGH',
    re: new RegExp(OLD_EMAIL_WORD, 'gi'),
  },
  {
    name: 'legacy-city-name',
    severity: 'MEDIUM',
    re: new RegExp(`\\b${OLD_CITY_WORD}\\b`, 'gi'),
  },
  {
    name: 'removed-collaborator',
    severity: 'HIGH',
    re: new RegExp(COLLAB_WORD, 'gi'),
  },
  {
    name: 'local-windows-path',
    severity: 'MEDIUM',
    re: /[A-Z]:\\\\UI-UX|D:\/UI-UX/gi,
  },
  {
    name: 'credential-or-api-key',
    severity: 'CRITICAL',
    re: /\b(?:gsk_[A-Za-z0-9]{12,}|ghp_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|AIza[0-9A-Za-z\-_]{20,}|sk-[A-Za-z0-9]{20,}|xox[baprs]-[A-Za-z0-9-]{10,})|-----BEGIN\s+[A-Z ]*PRIVATE\s+KEY|(?:password|api_key)\s*[:=]\s*['"][^'"]{4,}['"]/gi,
  },
  {
    name: 'draft-or-confirm-marker',
    severity: 'MEDIUM',
    re: /\b(?:TODO_CONFIRM|DRAFT_OWNER_TO_REWRITE)\b/g,
  },
];

const TEXT_EXTS = new Set([
  '.js', '.jsx', '.mjs', '.cjs', '.ts', '.tsx', '.json', '.css', '.html', '.md', '.txt', '.yml', '.yaml', '.svg', '.py', '.sh',
]);

function gitLines(cmd) {
  try {
    return execSync(cmd, { cwd: ROOT_DIR, maxBuffer: 50 * 1024 * 1024 })
      .toString('utf8')
      .split(/\r?\n/)
      .filter(Boolean);
  } catch (err) {
    console.error(`[secret-scan] Git command failed (${cmd}):`, err.message);
    process.exit(2);
  }
}

function scanTree() {
  const tracked = gitLines('git ls-files');
  const pathHits = [];
  const contentHits = [];

  for (const relPath of tracked) {
    if (relPath === 'scripts/secret-scan.mjs') continue;

    for (const rule of FORBIDDEN_PATH_RULES) {
      if (rule.re.test(relPath)) {
        pathHits.push({ severity: rule.severity, rule: rule.name, file: relPath });
      }
    }

    const fullPath = path.join(ROOT_DIR, relPath);
    if (!fs.existsSync(fullPath) || fs.statSync(fullPath).isDirectory()) continue;
    const ext = path.extname(relPath).toLowerCase();
    if (!TEXT_EXTS.has(ext) && path.basename(relPath) !== '.gitignore') continue;

    const buf = fs.readFileSync(fullPath);
    if (buf.includes(0)) continue;
    const text = buf.toString('utf8');

    for (const rule of CONTENT_RULES) {
      // Allow intentional guard regex / test assertion files inside dev-only validators when checking clean code
      const matches = text.match(rule.re);
      if (matches && matches.length > 0) {
        contentHits.push({
          severity: rule.severity,
          rule: rule.name,
          file: relPath,
          count: matches.length,
        });
      }
    }
  }

  return { trackedCount: tracked.length, pathHits, contentHits };
}

function scanHistoryPaths() {
  const histPaths = [...new Set(gitLines('git log --all --format="" --name-only'))];
  const histPathHits = [];
  for (const relPath of histPaths) {
    for (const rule of FORBIDDEN_PATH_RULES) {
      if (rule.re.test(relPath)) {
        histPathHits.push({ severity: rule.severity, rule: rule.name, file: relPath });
      }
    }
  }
  return { totalUniqueHistoryPaths: histPaths.length, histPathHits };
}

const tree = scanTree();
console.log(`[secret-scan] Scanned ${tree.trackedCount} tracked files in ${ROOT_DIR}`);
console.log(`[secret-scan] Tracked forbidden path hits: ${tree.pathHits.length}`);
if (tree.pathHits.length > 0) {
  console.log('  Sample path hits:', tree.pathHits.slice(0, 15));
}
console.log(`[secret-scan] Tracked sensitive string hits: ${tree.contentHits.length}`);
if (tree.contentHits.length > 0) {
  console.table(tree.contentHits);
}

let histTotalHits = 0;
if (CHECK_HISTORY) {
  const hist = scanHistoryPaths();
  histTotalHits = hist.histPathHits.length;
  console.log(`[secret-scan] Scanned ${hist.totalUniqueHistoryPaths} unique historical git paths`);
  console.log(`[secret-scan] Historical forbidden path hits: ${histTotalHits}`);
  if (histTotalHits > 0) {
    console.log('  Sample history path hits:', hist.histPathHits.slice(0, 15));
  }
}

const totalViolations = tree.pathHits.length + tree.contentHits.length + histTotalHits;
if (totalViolations === 0) {
  console.log('[secret-scan] CLEAN: 0 sensitive paths or string patterns detected.');
  process.exit(0);
}

if (AUDIT_ONLY) {
  console.log(`[secret-scan] AUDIT MODE (--audit): ${totalViolations} total hit(s) reported cleanly.`);
  process.exit(0);
}

console.error(`[secret-scan] FAILED: ${totalViolations} sensitive hit(s) found.`);
process.exit(1);
