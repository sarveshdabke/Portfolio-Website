/**
 * Central Typography Configuration (§V3, §R4-5)
 * All font families are defined here in one place so the owner can swap them with one line.
 *
 * Current Pairing (Candidate 1 - Chosen per TYPE_CHOICES.md):
 * - Display: "Anybody Variable" (Condensed, punchy, high-character grotesk matching owner's poster titles like "Silence is Loud" and "Think Fast")
 * - Body: "Hanken Grotesk Variable" (Refined, personality grotesk with excellent legibility at text sizes, free from generic AI/template look)
 * - Mono (Numerals/Labels): "JetBrains Mono Variable" (Technical coordinates & captions only, <10% of text)
 * - Specimen only: "Poppins" (Preserved strictly inside Dabur redesign case study specimen)
 */

export const typographyConfig = {
  display: {
    name: 'Anybody Variable',
    cssFamily: "'Anybody Variable', -apple-system, BlinkMacSystemFont, sans-serif",
    importPath: '@fontsource-variable/anybody',
    license: 'OFL-1.1 (Open Font License)',
  },
  body: {
    name: 'Hanken Grotesk Variable',
    cssFamily: "'Hanken Grotesk Variable', -apple-system, BlinkMacSystemFont, sans-serif",
    importPath: '@fontsource-variable/hanken-grotesk',
    license: 'OFL-1.1 (Open Font License)',
  },
  mono: {
    name: 'JetBrains Mono Variable',
    cssFamily: "'JetBrains Mono Variable', monospace",
    importPath: '@fontsource-variable/jetbrains-mono',
    license: 'Apache-2.0',
  },
  specimen: {
    name: 'Poppins',
    cssFamily: "'Poppins', sans-serif",
    importPath: '@fontsource/poppins',
    license: 'OFL-1.1',
  },
};
