import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const opentype = require('opentype.js');

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const APP_DIR = path.resolve(__dirname, '..');
const OUT_FILE = path.join(APP_DIR, 'src/assets/signature.js');

const TEXT = 'Sarvesh Dabke';
const FONT_SIZE = 128;

const CANDIDATE_DEFS = [
  {
    id: 'mrs-saint-delafield',
    label: 'Mrs Saint Delafield',
    license: 'OFL-1.1',
    pkg: '@fontsource/mrs-saint-delafield',
    woffPath: path.join(
      APP_DIR,
      'node_modules/@fontsource/mrs-saint-delafield/files/mrs-saint-delafield-latin-400-normal.woff'
    ),
  },
];

function extractCandidate(def) {
  const buf = fs.readFileSync(def.woffPath);
  const ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
  const font = opentype.parse(ab);
  const scale = FONT_SIZE / (font.unitsPerEm || 1000);
  const glyphs = font.stringToGlyphs(TEXT);

  const baselineY = 170;
  let cursorX = 24;
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  const letters = [];
  let firstDabkeX = null;
  let lastDabkeX = null;

  for (let i = 0; i < glyphs.length; i++) {
    const g = glyphs[i];
    const ch = TEXT[i];
    const adv = (g.advanceWidth || 0) * scale;
    const kern =
      i < glyphs.length - 1 ? font.getKerningValue(g, glyphs[i + 1]) * scale : 0;

    if (ch !== ' ') {
      const p = g.getPath(0, 0, FONT_SIZE);
      const d = p.commands
        .map((cmd) => {
          const fx = (v) => Number((v + cursorX).toFixed(2));
          const fy = (v) => Number((v + baselineY).toFixed(2));
          if (cmd.type === 'M' && Number.isFinite(cmd.x) && Number.isFinite(cmd.y)) {
            return `M${fx(cmd.x)} ${fy(cmd.y)}`;
          }
          if (cmd.type === 'L' && Number.isFinite(cmd.x) && Number.isFinite(cmd.y)) {
            return `L${fx(cmd.x)} ${fy(cmd.y)}`;
          }
          if (
            cmd.type === 'Q' &&
            Number.isFinite(cmd.x1) &&
            Number.isFinite(cmd.y1) &&
            Number.isFinite(cmd.x) &&
            Number.isFinite(cmd.y)
          ) {
            return `Q${fx(cmd.x1)} ${fy(cmd.y1)} ${fx(cmd.x)} ${fy(cmd.y)}`;
          }
          if (
            cmd.type === 'C' &&
            Number.isFinite(cmd.x1) &&
            Number.isFinite(cmd.y1) &&
            Number.isFinite(cmd.x2) &&
            Number.isFinite(cmd.y2) &&
            Number.isFinite(cmd.x) &&
            Number.isFinite(cmd.y)
          ) {
            return `C${fx(cmd.x1)} ${fy(cmd.y1)} ${fx(cmd.x2)} ${fy(cmd.y2)} ${fx(cmd.x)} ${fy(cmd.y)}`;
          }
          if (cmd.type === 'Z') return 'Z';
          return '';
        })
        .join('');
      const rawBb = p.getBoundingBox();
      const bb = {
        x1: rawBb.x1 + cursorX,
        y1: rawBb.y1 + baselineY,
        x2: rawBb.x2 + cursorX,
        y2: rawBb.y2 + baselineY,
      };

      if (d && d.length > 0) {
        minX = Math.min(minX, bb.x1);
        minY = Math.min(minY, bb.y1);
        maxX = Math.max(maxX, bb.x2);
        maxY = Math.max(maxY, bb.y2);

        if (i >= 8) {
          if (firstDabkeX === null) firstDabkeX = bb.x1;
          lastDabkeX = bb.x2;
        }

        letters.push({
          char: ch,
          index: i,
          d,
          x1: Number(bb.x1.toFixed(1)),
          y1: Number(bb.y1.toFixed(1)),
          x2: Number(bb.x2.toFixed(1)),
          y2: Number(bb.y2.toFixed(1)),
        });
      }
    }

    cursorX += adv + kern;
  }

  // Signal orange handwritten flourish curving gently under "Dabke"
  const fStart = Number((firstDabkeX ?? minX + (maxX - minX) * 0.55).toFixed(1));
  const fEnd = Number(((lastDabkeX ?? maxX) + 18).toFixed(1));
  const fY = Number((baselineY + 26).toFixed(1));
  const fMidX = Number(((fStart + fEnd) * 0.52).toFixed(1));
  const flourishPath = `M ${fStart} ${fY} Q ${fMidX} ${(fY - 12).toFixed(1)} ${fEnd} ${(fY - 4).toFixed(1)}`;

  const padX = 24;
  const padTop = 22;
  const padBottom = 42;
  const vbX = Number((minX - padX).toFixed(1));
  const vbY = Number((minY - padTop).toFixed(1));
  const vbW = Number((maxX - minX + padX * 2).toFixed(1));
  const vbH = Number((Math.max(maxY, fY + 6) - minY + padTop + padBottom).toFixed(1));

  // Derive visual guide lines relative to viewBox
  const ascenderY = Number((font.tables.os2?.sTypoAscender ? baselineY - font.tables.os2.sTypoAscender * scale : minY).toFixed(1));
  const xHeightY = Number((font.tables.os2?.sxHeight ? baselineY - font.tables.os2.sxHeight * scale : baselineY - FONT_SIZE * 0.34).toFixed(1));

  return {
    id: def.id,
    label: def.label,
    license: def.license,
    pkg: def.pkg,
    text: TEXT,
    viewBox: `${vbX} ${vbY} ${vbW} ${vbH}`,
    width: Math.round(vbW),
    height: Math.round(vbH),
    guides: {
      baselineY: Number(baselineY.toFixed(1)),
      xHeightY,
      ascenderY,
      inkMinX: Number(minX.toFixed(1)),
      inkMinY: Number(minY.toFixed(1)),
      inkMaxX: Number(maxX.toFixed(1)),
      inkMaxY: Number(maxY.toFixed(1)),
    },
    flourishPath,
    letters,
    fullPath: letters.map((l) => l.d).join(' '),
  };
}

function main() {
  const candidates = CANDIDATE_DEFS.map(extractCandidate);
  // Winner chosen after visual comparison on desktop & 390px mobile: Mrs Saint Delafield
  const chosenId = 'mrs-saint-delafield';
  const chosen = candidates.find((c) => c.id === chosenId) || candidates[0];

  const banner = `// Auto-generated at build time by app/scripts/make-signature.mjs
// Source script font: ${chosen.label} (${chosen.license}, via ${chosen.pkg})
// Zero runtime font loaded for signature strokes (§Z2).
`;

  const out = `${banner}
export const SIGNATURE_SPEC = ${JSON.stringify(chosen, null, 2)};

export default SIGNATURE_SPEC;
`;

  fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
  fs.writeFileSync(OUT_FILE, out, 'utf8');
  console.log(
    `[make-signature] Generated runtime spec -> ${OUT_FILE} (${(Buffer.byteLength(out) / 1024).toFixed(1)} KB, chosen: ${chosen.id}, letters: ${chosen.letters.length}, viewBox: "${chosen.viewBox}")`
  );
}

main();
