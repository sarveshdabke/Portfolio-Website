import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DOCS_DIR = path.resolve(__dirname, '../../docs');

function parseHex(hex) {
  let c = hex.replace('#', '');
  if (c.length === 3) c = c.split('').map(x => x + x).join('');
  const num = parseInt(c, 16);
  return [num >> 16, (num >> 8) & 255, num & 255];
}

function getLuminance([r, g, b]) {
  const [rs, gs, bs] = [r, g, b].map(v => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

function getContrast(hex1, hex2) {
  const l1 = getLuminance(parseHex(hex1));
  const l2 = getLuminance(parseHex(hex2));
  const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  return Number(ratio.toFixed(2));
}

const pairs = [
  { theme: 'Paper Default', bg: '#EEE7D7', text: '#121110', min: 4.5, type: 'Normal Text' },
  { theme: 'Paper Signal', bg: '#EEE7D7', text: '#C93200', min: 3.0, type: 'Large/Accent' },
  { theme: 'Slice Saturated', bg: '#F5A31A', text: '#121110', min: 4.5, type: 'Normal Text' },
  { theme: 'Dabur Forest', bg: '#1C5D48', text: '#F4EFE6', min: 4.5, type: 'Normal Text' },
  { theme: 'Dabur Gold', bg: '#1C5D48', text: '#E5C478', min: 3.0, type: 'Large/Accent' },
  { theme: 'Typography Oxblood', bg: '#8E1B14', text: '#F4EFE6', min: 4.5, type: 'Normal Text' },
  { theme: 'Undefined Dark', bg: '#09070C', text: '#EDEDED', min: 4.5, type: 'Normal Text' },
  { theme: 'Undefined Magenta', bg: '#09070C', text: '#FF007A', min: 3.0, type: 'Large/Accent' },
  { theme: 'Contact Signal', bg: '#FF4F12', text: '#121110', min: 4.5, type: 'Normal Text' },
  { theme: 'Work Ink', bg: '#121110', text: '#EEE7D7', min: 4.5, type: 'Normal Text' },
  { theme: 'Ticker Strip', bg: '#121110', text: '#EEE7D7', min: 4.5, type: 'Normal Text' },
];

let md = '# WCAG AA CONTRAST AUDIT REPORT (§R5)\n\n';
md += '| Theme / Section | Background | Text | Contrast Ratio | Minimum Req | WCAG AA Status |\n';
md += '|---|---|---|---|---|---|\n';

let failures = 0;
for (const p of pairs) {
  const ratio = getContrast(p.bg, p.text);
  const pass = ratio >= p.min;
  if (!pass) failures++;
  md += `| ${p.theme} (${p.type}) | \`${p.bg}\` | \`${p.text}\` | **${ratio}:1** | ${p.min}:1 | ${pass ? '✅ PASS' : '❌ FAIL'} |\n`;
}

md += `\n**Total Tests:** ${pairs.length} | **Failures:** ${failures}\n`;
if (fs.existsSync(DOCS_DIR)) {
  fs.writeFileSync(path.join(DOCS_DIR, 'CONTRAST.md'), md, 'utf-8');
}
console.log(`Contrast check complete with ${failures} failures.`);
if (failures > 0) process.exit(1);
