import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = path.resolve(import.meta.dirname, '..', '..');
const APP_DIR = path.join(ROOT, 'app');
const DOCS_DIR = path.join(ROOT, 'docs');
const CONTENT_JS = path.join(APP_DIR, 'src', 'data', 'content.js');
const DEV_PROJECTS_JSON = path.join(APP_DIR, 'src', 'data', 'devProjects.json');
const PROCESS_DIR = path.join(ROOT, 'content', 'process');
const REPORT_PATH = path.join(DOCS_DIR, 'COPY_LINT.md');

// §Y1 blocked collaborator substrings built dynamically without literal spelling.
const BLOCKED_SUBSTRINGS = [
  String.fromCharCode(115, 104, 114, 101, 121, 97),
  String.fromCharCode(116, 114, 105, 112, 97, 116, 104, 105),
];
const Y1_REGEX = new RegExp(BLOCKED_SUBSTRINGS.join('|'), 'gi');

// §Y3 banned AI/brochure buzzwords and filler phrases.
const BANNED_PHRASES = [
  'leverage',
  'leverages',
  'leveraging',
  'leveraged',
  'utilize',
  'utilizes',
  'utilizing',
  'utilized',
  'delve',
  'delves',
  'delving',
  'seamless',
  'seamlessly',
  'cutting-edge',
  'cutting edge',
  'holistic',
  'synergy',
  'passionate about',
  'craftsmanship',
  'pixel-perfect',
  'pixel perfect',
  'elevate',
  'elevates',
  'elevating',
  'reimagine',
  'reimagines',
  'reimagining',
  'robust',
  'game-changer',
  'game changer',
  'tapestry',
  'unlock',
  'unlocks',
  'unlocking',
  'empower',
  'empowers',
  'empowering',
  'streamline',
  'streamlines',
  'streamlining',
  'spearhead',
  'spearheads',
  'spearheaded',
  'testament',
  'meticulous',
  'meticulously',
  'intricate',
  'bespoke',
  'curate',
  'curated',
  'curating',
  'endeavor',
  'realm',
  'pivotal',
  'foster',
  'fosters',
  'fostering',
  'underscore',
  'underscores',
  'moreover',
  'furthermore',
  'additionally',
  'in conclusion',
  "it's worth noting",
  'it is worth noting',
  "in today's",
];

const BANNED_REGEXES = BANNED_PHRASES.map((phrase) => ({
  phrase,
  re: new RegExp(`\\b${phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'gi'),
}));

const EMOJI_REGEX = /(?!©|®|™)\p{Extended_Pictographic}/gu;
const TODO_MARKER = ['TODO', 'CONFIRM'].join('_');
const DRAFT_MARKER = ['DRAFT', 'OWNER', 'TO', 'REWRITE'].join('_');
const VISIBLE_TODO_REGEX = new RegExp(`\\b(TODO|${TODO_MARKER}|DRAFT|${DRAFT_MARKER}|PLACEHOLDER|TBD)\\b`);

function countSyllables(word) {
  const w = word.toLowerCase().replace(/[^a-z]/g, '');
  if (!w) return 0;
  if (w.length <= 3) return 1;
  const trimmed = w.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '').replace(/^y/, '');
  const groups = trimmed.match(/[aeiouy]{1,2}/g);
  return Math.max(1, groups ? groups.length : 1);
}

function splitSentences(text) {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (!cleaned) return [];
  // Protect decimals and common abbreviations before splitting on sentence terminators.
  const masked = cleaned
    .replace(/(\d)\.(\d)/g, '$1<DOT>$2')
    .replace(/\b(e\.g|i\.e|vs|Dr|Mr|Ms|No|Fig)\./gi, '$1<DOT>');
  return masked
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.replace(/<DOT>/g, '.').trim())
    .filter((s) => /[a-zA-Z0-9]/.test(s));
}

function getWords(text) {
  return (text.match(/[A-Za-z0-9]+(?:['’-][A-Za-z0-9]+)*/g) || []);
}

function detectRepeatedOpeners(sentences) {
  const openers = sentences.map((s) => {
    const m = s.match(/^[“"'\(\[]*([A-Za-z0-9]+)/);
    return m ? m[1].toLowerCase() : '';
  });
  const runs = [];
  let i = 0;
  while (i < openers.length) {
    let j = i + 1;
    while (j < openers.length && openers[j] && openers[j] === openers[i]) {
      j++;
    }
    if (j - i >= 3) {
      runs.push({ word: openers[i], count: j - i, startSentence: i + 1 });
    }
    i = j;
  }
  return runs;
}

function computeStats(paragraphs) {
  const paragraphLengths = paragraphs.map((p) => p.trim().length);
  const fullText = paragraphs.join('\n\n');
  const sentences = splitSentences(fullText);
  const sentenceWordCounts = sentences.map((s) => getWords(s).length).filter((n) => n > 0);
  const totalWords = sentenceWordCounts.reduce((a, b) => a + b, 0);
  const totalSentences = sentenceWordCounts.length;
  const totalSyllables = getWords(fullText).reduce((acc, w) => acc + countSyllables(w), 0);

  const avgSentenceLen = totalSentences > 0 ? +(totalWords / totalSentences).toFixed(1) : 0;
  const maxSentenceLen = sentenceWordCounts.length > 0 ? Math.max(...sentenceWordCounts) : 0;
  const fleschReadingEase =
    totalSentences > 0 && totalWords > 0
      ? +(206.835 - 1.015 * (totalWords / totalSentences) - 84.6 * (totalSyllables / totalWords)).toFixed(1)
      : 0;
  const repeatedOpeners = detectRepeatedOpeners(sentences);

  return {
    wordCount: totalWords,
    sentenceCount: totalSentences,
    avgSentenceLen,
    maxSentenceLen,
    paragraphLengths,
    repeatedOpeners,
    fleschReadingEase,
  };
}

function lintTextUnit(unitId, paragraphs, options = {}) {
  const errors = [];
  const warnings = [];
  const joined = paragraphs.join('\n');

  // 1. Banned §Y3 phrases
  const bannedHits = [];
  for (const { phrase, re } of BANNED_REGEXES) {
    re.lastIndex = 0;
    const matches = joined.match(re);
    if (matches && matches.length > 0) {
      bannedHits.push(`${phrase} (${matches.length})`);
    }
  }
  if (bannedHits.length > 0) {
    errors.push(`[${unitId}] Banned phrase(s): ${bannedHits.join(', ')}`);
  }

  // 2. Emojis
  EMOJI_REGEX.lastIndex = 0;
  const emojis = joined.match(EMOJI_REGEX) || [];
  if (emojis.length > 0) {
    errors.push(`[${unitId}] Emoji character(s) found: ${[...new Set(emojis)].join(' ')}`);
  }

  // 3. Em dashes (max 2 per page/entry)
  const emDashes = (joined.match(/—/g) || []).length;
  const maxEmDashes = options.maxEmDashes ?? 2;
  if (emDashes > maxEmDashes) {
    errors.push(`[${unitId}] Too many em dashes (${emDashes} > ${maxEmDashes})`);
  }

  // 4. Visible TODO / DRAFT strings in prose/UI
  const todoMatch = joined.match(VISIBLE_TODO_REGEX);
  if (todoMatch) {
    errors.push(`[${unitId}] Visible placeholder/TODO marker found: ${todoMatch[0]}`);
  }

  // 5. §Y1 strings
  Y1_REGEX.lastIndex = 0;
  if (Y1_REGEX.test(joined)) {
    errors.push(`[${unitId}] §Y1 forbidden collaborator reference detected`);
  }

  const stats = computeStats(paragraphs);
  if (stats.avgSentenceLen > 18 && options.enforceAvgSentenceLen) {
    warnings.push(`[${unitId}] Average sentence length ${stats.avgSentenceLen} > 18 words`);
  }
  if (stats.repeatedOpeners.length > 0 && options.enforceOpeners) {
    errors.push(
      `[${unitId}] Repeated sentence openers: ${stats.repeatedOpeners
        .map((r) => `"${r.word}" x${r.count} @S${r.startSentence}`)
        .join(', ')}`
    );
  }

  return { unitId, stats, emDashes, errors, warnings };
}

function collectStrings(value, skipKeys = new Set(['status', 'ownerNotes', 'ownerQuestions', 'verifiedWith', 'rawEvidence', 'provenance'])) {
  const out = [];
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (trimmed) out.push(trimmed);
  } else if (Array.isArray(value)) {
    for (const item of value) {
      out.push(...collectStrings(item, skipKeys));
    }
  } else if (value && typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) {
      if (skipKeys.has(k)) continue;
      out.push(...collectStrings(v, skipKeys));
    }
  }
  return out;
}

function normalizeSentence(s) {
  return s.toLowerCase().replace(/[^a-z0-9\s]/g, '').replace(/\s+/g, ' ').trim();
}

async function loadRepoUnits() {
  const units = [];

  // 1. Site-wide copy from content.js
  const contentMod = await import(pathToFileURL(CONTENT_JS).href);
  const { siteConfig, projects, aboutContent } = contentMod;

  if (siteConfig) {
    units.push({
      id: 'site:intro',
      paragraphs: [siteConfig.aboutIntro, siteConfig.howIWork].filter(Boolean),
      enforceAvgSentenceLen: true,
    });
  }
  if (aboutContent) {
    const paras = collectStrings({
      headline: aboutContent.headline,
      bio: aboutContent.bio,
      approach: aboutContent.approach,
    });
    if (paras.length) {
      units.push({ id: 'site:about', paragraphs: paras, enforceAvgSentenceLen: true });
    }
  }
  if (Array.isArray(projects)) {
    for (const p of projects) {
      const paras = collectStrings({
        summary: p.summary,
        outcome: p.outcome,
        problem: p.problem,
        insight: p.insight,
        system: p.system,
        overview: p.overview,
        narrative: p.narrative,
      });
      if (paras.length) {
        units.push({ id: `design:${p.slug}`, paragraphs: paras, enforceAvgSentenceLen: false });
      }
    }
  }

  // 2. Developer projects from devProjects.json
  const devRaw = JSON.parse(fs.readFileSync(DEV_PROJECTS_JSON, 'utf8'));
  const devList = Array.isArray(devRaw) ? devRaw : devRaw.projects || [];
  for (const dp of devList) {
    const paras = collectStrings({
      oneLiner: dp.oneLiner,
      summary: dp.summary,
      stages: dp.stages,
      credits: dp.credits,
      notes: dp.notes,
    });
    if (paras.length) {
      units.push({
        id: `dev:${dp.slug}`,
        paragraphs: paras,
        enforceAvgSentenceLen: Boolean(dp.stages),
        enforceOpeners: Boolean(dp.stages),
      });
    }
  }

  // 3. Process articles & item notes from content/process/*.json (if present yet)
  const itemUnits = [];
  if (fs.existsSync(PROCESS_DIR)) {
    const files = fs.readdirSync(PROCESS_DIR).filter((f) => f.endsWith('.json')).sort();
    for (const f of files) {
      const full = path.join(PROCESS_DIR, f);
      const data = JSON.parse(fs.readFileSync(full, 'utf8'));
      if (f === 'items.json') {
        const entries = Array.isArray(data) ? data : Object.entries(data).map(([id, v]) => ({ id, ...v }));
        for (const item of entries) {
          const itemId = item.id || item.itemId || 'unknown';
          const paras = collectStrings(item.stages || item.notes || item);
          if (paras.length) {
            const u = {
              id: `item:${itemId}`,
              paragraphs: paras,
              enforceAvgSentenceLen: true,
              enforceOpeners: true,
            };
            units.push(u);
            itemUnits.push(u);
          }
        }
      } else {
        const slug = data.slug || path.basename(f, '.json');
        const paras = [];
        if (data.hook) paras.push(...collectStrings(data.hook));
        if (Array.isArray(data.stages)) {
          for (const st of data.stages) {
            if (Array.isArray(st.paragraphs)) {
              for (const p of st.paragraphs) {
                paras.push(typeof p === 'string' ? p : p.text || '');
              }
            }
            if (Array.isArray(st.bullets)) {
              for (const b of st.bullets) {
                paras.push(typeof b === 'string' ? b : b.text || '');
              }
            }
          }
        }
        if (paras.filter(Boolean).length) {
          units.push({
            id: `article:${slug}`,
            paragraphs: paras.filter(Boolean),
            enforceAvgSentenceLen: true,
            enforceOpeners: true,
          });
        }
      }
    }
  }

  return { units, itemUnits };
}

function checkDuplicateItemSentences(itemUnits) {
  const seen = new Map();
  const errors = [];
  for (const unit of itemUnits) {
    const sents = splitSentences(unit.paragraphs.join(' '));
    for (const s of sents) {
      if (getWords(s).length < 5) continue;
      const norm = normalizeSentence(s);
      if (seen.has(norm) && seen.get(norm) !== unit.id) {
        errors.push(`[items.json] Duplicate sentence between "${seen.get(norm)}" and "${unit.id}": "${s}"`);
      } else if (!seen.has(norm)) {
        seen.set(norm, unit.id);
      }
    }
  }
  return errors;
}

// Check visible UI string literals in JSX files for bare TODO / DRAFT markers (ignoring comments and JSON metadata keys)
function scanJsxVisibleTodos() {
  const errors = [];
  const srcDir = path.join(APP_DIR, 'src');
  function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.name.endsWith('.jsx') || entry.name.endsWith('.js')) {
        const raw = fs.readFileSync(full, 'utf8');
        // Strip single-line and multi-line JS/JSX comments before checking string literals/JSX text
        const noComments = raw
          .replace(/\/\*[\s\S]*?\*\//g, '')
          .replace(/\/\/.*$/gm, '');
        // Check JSX text >...< for visible draft or unconfirmed markers
        const jsxMarkerRe = new RegExp(`>\\s*[^<]*\\b(${TODO_MARKER}|${DRAFT_MARKER})\\b[^<]*<`);
        const lines = noComments.split('\n');
        lines.forEach((line, idx) => {
          if (line.includes('status:') || line.includes('status ===')) return;
          const m = line.match(jsxMarkerRe);
          if (m) {
            errors.push(`[${path.relative(ROOT, full)}:${idx + 1}] Visible draft/todo token in JSX: ${m[1]}`);
          }
        });
      }
    }
  }
  walk(srcDir);
  return errors;
}

function formatReport(results, errors, warnings) {
  const lines = [
    '# Copy Lint Report (§Y3)',
    '',
    `Generated: ${new Date().toISOString()}`,
    `Units scanned: ${results.length}`,
    `Errors: ${errors.length}`,
    `Warnings: ${warnings.length}`,
    '',
    '| Unit | Words | Sentences | Avg Sent | Max Sent | Em Dashes | Flesch RE | Repeated Openers | Status |',
    '| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- | --- |',
  ];

  for (const r of results) {
    const s = r.stats;
    const openers = s.repeatedOpeners.length
      ? s.repeatedOpeners.map((o) => `${o.word} x${o.count}`).join(', ')
      : 'None';
    const status = r.errors.length ? `FAIL (${r.errors.length})` : r.warnings.length ? 'WARN' : 'PASS';
    lines.push(
      `| \`${r.unitId}\` | ${s.wordCount} | ${s.sentenceCount} | ${s.avgSentenceLen} | ${s.maxSentenceLen} | ${r.emDashes} | ${s.fleschReadingEase} | ${openers} | ${status} |`
    );
  }

  lines.push('', '## Paragraph Lengths (chars)', '');
  for (const r of results) {
    lines.push(`- \`${r.unitId}\`: [${r.stats.paragraphLengths.join(', ')}]`);
  }

  if (errors.length) {
    lines.push('', '## Errors', '');
    for (const e of errors) lines.push(`- ${e}`);
  }
  if (warnings.length) {
    lines.push('', '## Warnings', '');
    for (const w of warnings) lines.push(`- ${w}`);
  }
  lines.push('');
  return lines.join('\n');
}

function runSelfTest() {
  const cases = [
    {
      name: 'banned-phrase',
      paras: ['We leverage cutting-edge synergy to elevate the user journey.'],
      expectFail: true,
    },
    {
      name: 'emoji',
      paras: ['The layout works reliably in mobile view 🚀.'],
      expectFail: true,
    },
    {
      name: 'em-dashes',
      paras: ['First point — clarify scope — then ship — without fluff.'],
      expectFail: true,
    },
    {
      name: 'visible-todo',
      paras: ['This section needs TODO before publishing.'],
      expectFail: true,
    },
    {
      name: 'y1-string',
      paras: [`Design credit listed as ${BLOCKED_SUBSTRINGS[0]} here.`],
      expectFail: true,
    },
    {
      name: 'duplicate-item-sentence',
      items: [
        { id: 'a', paragraphs: ['White ink sits centered over the dark background square.'] },
        { id: 'b', paragraphs: ['White ink sits centered over the dark background square.'] },
      ],
      expectFail: true,
    },
  ];

  let allPassed = true;
  for (const c of cases) {
    let errs = [];
    if (c.items) {
      errs = checkDuplicateItemSentences(c.items);
    } else {
      errs = lintTextUnit(`self-test:${c.name}`, c.paras).errors;
    }
    const failedAsExpected = errs.length > 0;
    console.log(`[self-test] ${c.name}: caught=${failedAsExpected} (${errs[0] || 'none'})`);
    if (failedAsExpected !== c.expectFail) allPassed = false;
  }
  if (!allPassed) {
    console.error('[self-test] FAILED: One or more lint rules did not catch bad input.');
    process.exit(1);
  }
  console.log('[self-test] PASSED: All 6 copy-lint traps triggered as expected.');
  process.exit(0);
}

async function main() {
  const args = process.argv.slice(2);
  if (args.includes('--self-test')) {
    runSelfTest();
    return;
  }

  const testFailIdx = args.indexOf('--test-fail');
  if (testFailIdx !== -1 && args[testFailIdx + 1]) {
    const samplePath = path.resolve(process.cwd(), args[testFailIdx + 1]);
    const raw = fs.readFileSync(samplePath, 'utf8');
    let paras = [raw];
    if (samplePath.endsWith('.json')) {
      const parsed = JSON.parse(raw);
      paras = collectStrings(parsed);
    }
    const res = lintTextUnit(`test-fail:${path.basename(samplePath)}`, paras, {
      enforceAvgSentenceLen: true,
      enforceOpeners: true,
    });
    if (res.errors.length > 0) {
      console.error(res.errors.join('\n'));
      process.exit(1);
    }
    console.log('[test-fail] No errors detected in sample.');
    process.exit(0);
  }

  const { units, itemUnits } = await loadRepoUnits();
  const results = [];
  const allErrors = [];
  const allWarnings = [];

  for (const unit of units) {
    const res = lintTextUnit(unit.id, unit.paragraphs, {
      enforceAvgSentenceLen: unit.enforceAvgSentenceLen,
      enforceOpeners: unit.enforceOpeners,
    });
    results.push(res);
    allErrors.push(...res.errors);
    allWarnings.push(...res.warnings);
  }

  const dupErrors = checkDuplicateItemSentences(itemUnits);
  const jsxErrors = scanJsxVisibleTodos();
  allErrors.push(...dupErrors, ...jsxErrors);

  if (fs.existsSync(DOCS_DIR) || args.includes('--write-report')) {
    fs.mkdirSync(DOCS_DIR, { recursive: true });
    fs.writeFileSync(REPORT_PATH, formatReport(results, allErrors, allWarnings), 'utf8');
  }

  if (allWarnings.length > 0) {
    console.warn(`[lint-copy] ${allWarnings.length} warning(s) found`);
  }

  if (allErrors.length > 0) {
    console.error(`[lint-copy] FAILED with ${allErrors.length} error(s):`);
    for (const e of allErrors) console.error(`  - ${e}`);
    process.exit(1);
  }

  console.log(`[lint-copy] PASSED (${results.length} units)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
