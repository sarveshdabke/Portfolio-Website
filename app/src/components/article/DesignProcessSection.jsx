import React, { useState, useEffect, useMemo } from 'react';
import Article from './Article';
import Stage from './Stage';
import StageIndex from './StageIndex';
import {
  DESIGN_STAGES,
  isCleanOwnerNote,
  isDisplayableMetaValue,
  useProcessArticle,
} from '../../data/processLoader';

export const DEFAULT_ANALYSIS_ARTEFACTS = {
  'slice-society': [
    { src: '/work/slice-society/analysis/structure-grid.svg', title: '4-Column Packaging Grid (Derived)', caption: 'Stepped bottle bounds and baseline alignment mapped over Frame 50.', ratio: 'aspect-[4/5]' },
    { src: '/work/slice-society/analysis/greyscale-study.webp', title: 'Greyscale Value Check (Measured)', caption: 'Luminance contrast across Frame 50, Frame 51, Frame 49, and Post 19.', ratio: 'aspect-auto' },
    { src: '/work/slice-society/analysis/cvd-simulation.webp', title: 'CVD Perception Test (Measured)', caption: 'Deuteranopia, Protanopia, and Tritanopia view of the four-cup bottle line.', ratio: 'aspect-auto' },
    { src: '/work/slice-society/analysis/thumb-120px.webp', title: '120px Thumbnail Legibility (Measured)', caption: 'Small-scale clarity check on key packaging and campaign plates.', ratio: 'aspect-auto' },
    { src: '/work/slice-society/analysis/system-map.svg', title: 'Brand & Social System Map (Derived)', caption: 'Relationship between mark, 4 SKU bottles, wallpaper tile, and social templates.', ratio: 'aspect-[960/230]' },
  ],
  'dabur-redesign': [
    { src: '/work/dabur-redesign/analysis/structure-grid.svg', title: 'Bio-Geometric 8-Col Grid (Derived)', caption: 'Circular crown radius and vertical symmetry axis overlaid on Slide 5.', ratio: 'aspect-video' },
    { src: '/work/dabur-redesign/analysis/scale-legibility.webp', title: '16px–120px Scale Ladder (Measured)', caption: 'Actual Slide 5 emblem cropped and downsampled from 120px down to 16px.', ratio: 'aspect-auto' },
    { src: '/work/dabur-redesign/analysis/greyscale-study.webp', title: 'Greyscale Deck Study (Measured)', caption: 'Value clarity across cover, bio-geometric grid, palette, and Type slides.', ratio: 'aspect-auto' },
    { src: '/work/dabur-redesign/analysis/cvd-simulation.webp', title: 'CVD Perception Test (Measured)', caption: 'Deuteranopia, Protanopia, and Tritanopia view of forest green vs muted gold.', ratio: 'aspect-auto' },
    { src: '/work/dabur-redesign/analysis/system-map.svg', title: '12-Slide Architecture Map (Derived)', caption: 'Narrative structure from heritage audit to bio-geometric specs.', ratio: 'aspect-[960/230]' },
  ],
  logos: [
    { src: '/work/logos/analysis/scale-64px-row1.webp', title: '64px Scale Check — Row 1 (Measured)', caption: 'Brewleaf, Wirex/Wirey Optics, Nexit Construction, Bakers Kitchen at 64px.', ratio: 'aspect-auto' },
    { src: '/work/logos/analysis/scale-64px-row2.webp', title: '64px Scale Check — Row 2 (Measured)', caption: "Aunty Didi's Kitchen, StarTimes, Colgate Concept, Britannia Concept at 64px.", ratio: 'aspect-auto' },
    { src: '/work/logos/analysis/structure-grid.svg', title: 'Geometry Construction Breakdown (Derived)', caption: 'Isometric arrow, vector leaf arcs, lattice octagon, and shield proportions.', ratio: 'aspect-[960/500]' },
    { src: '/work/logos/analysis/greyscale-study.webp', title: 'Greyscale Silhouette Check (Measured)', caption: 'Pure luminance contrast test across the top marks without color hue.', ratio: 'aspect-auto' },
    { src: '/work/logos/analysis/cvd-simulation.webp', title: 'CVD Perception Test (Measured)', caption: 'Colorblind simulations verifying tonal separation on Nexit & marks.', ratio: 'aspect-auto' },
    { src: '/work/logos/analysis/system-map.svg', title: '8-Mark Taxonomy Map (Derived)', caption: 'Original commercial studies vs illustrative emblems vs unofficial rebrands.', ratio: 'aspect-[960/230]' },
  ],
  'typography-series': [
    { src: '/work/typography-series/analysis/structure-grid.svg', title: '4-Poster Template Anatomy (Derived)', caption: 'Shared colophon header, crosshair registration marks, and diagonal/axial splits.', ratio: 'aspect-video' },
    { src: '/work/typography-series/analysis/greyscale-study.webp', title: 'Greyscale Luminance Strip (Measured)', caption: 'Contrast test proving outline REAL and ink-slashed SILENCE hold value.', ratio: 'aspect-auto' },
    { src: '/work/typography-series/analysis/cvd-simulation.webp', title: 'CVD Split-Color Check (Measured)', caption: 'Deuteranopia, Protanopia, and Tritanopia simulation on diagonal Plate 02.', ratio: 'aspect-auto' },
    { src: '/work/typography-series/analysis/thumb-120px.webp', title: '120px Poster Readability (Measured)', caption: 'Headline survival vs body specimen collapse under small-card scaling.', ratio: 'aspect-auto' },
    { src: '/work/typography-series/analysis/system-map.svg', title: 'Series Progression Map (Derived)', caption: 'Visual devices across Plates 01 to 04.', ratio: 'aspect-[960/230]' },
  ],
  posters: [
    { src: '/work/posters/analysis/structure-grid.svg', title: 'Compositional Armatures (Derived)', caption: 'Wave band, solar axis, 3D plinth, and bilateral lung symmetry.', ratio: 'aspect-video' },
    { src: '/work/posters/analysis/greyscale-study.webp', title: 'Greyscale Value Hierarchy (Measured)', caption: 'Four-poster tonal separation across dark and bright compositions.', ratio: 'aspect-auto' },
    { src: '/work/posters/analysis/cvd-simulation.webp', title: 'CVD Simulation (Measured)', caption: 'Color-deficiency simulation checking primary blue/grey signal separation.', ratio: 'aspect-auto' },
    { src: '/work/posters/analysis/thumb-120px.webp', title: '120px Thumbnail Test (Measured)', caption: 'Display title vs fine billing line legibility at mobile feed scale.', ratio: 'aspect-auto' },
    { src: '/work/posters/analysis/system-map.svg', title: 'Four-Genre Matrix (Derived)', caption: 'Comparison across Electronic Music, Cinema, Fragrance, and Advocacy.', ratio: 'aspect-[960/230]' },
  ],
  'undefined-streetwear': [
    { src: '/work/undefined-streetwear/analysis/structure-grid.svg', title: '12-Col Screen Grid Overlay (Derived)', caption: 'Protocol header, 52/40 hero split, chamfered jacket card, and 85% loader bar.', ratio: 'aspect-[5/4]' },
    { src: '/work/undefined-streetwear/analysis/greyscale-study.webp', title: 'Greyscale Contrast Study (Measured)', caption: 'Luminance audit highlighting faint muted chip titles vs white headline.', ratio: 'aspect-auto' },
    { src: '/work/undefined-streetwear/analysis/cvd-simulation.webp', title: 'CVD Screen Check (Measured)', caption: 'Magenta accents preserved under Deuteranopia, Protanopia, and Tritanopia.', ratio: 'aspect-auto' },
    { src: '/work/undefined-streetwear/analysis/thumb-120px.webp', title: '120px Card Legibility (Measured)', caption: 'Silhouette survivability at small portfolio grid dimensions.', ratio: 'aspect-auto' },
    { src: '/work/undefined-streetwear/analysis/system-map.svg', title: 'Single-Screen Token Map (Derived)', caption: 'Component inventory of the single 1440x1152 desktop landing screen.', ratio: 'aspect-[960/230]' },
  ],
};

export const HANDOFF_PALETTE_BAR = {
  'slice-society': '/work/slice-society/analysis/palette-bar.svg',
  'dabur-redesign': '/work/dabur-redesign/analysis/palette-bar.svg',
  logos: '/work/logos/analysis/palette-bar.svg',
  'typography-series': '/work/typography-series/analysis/palette-bar.svg',
  posters: '/work/posters/analysis/palette-bar.svg',
  'undefined-streetwear': '/work/undefined-streetwear/analysis/palette-bar.svg',
};

function AnalysisGalleryGrid({ items = [], heading }) {
  if (!items || items.length === 0) return null;
  return (
    <div className="mt-8 pt-6 border-t border-[var(--color-hairline)]">
      <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-[var(--color-muted)] mb-4">
        {heading}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {items.map((item) => (
          <figure
            key={item.src}
            className="border border-[var(--color-hairline)] p-3 bg-black/10 flex flex-col justify-between m-0"
          >
            <div className="w-full overflow-hidden flex items-center justify-center bg-[#191716] p-2">
              <img
                src={item.src}
                alt={item.title}
                loading={item.src.endsWith('.svg') ? 'eager' : 'lazy'}
                decoding="async"
                className="w-auto max-w-full max-h-80 h-auto object-contain mx-auto"
              />
            </div>
            <figcaption className="mt-3 text-xs leading-relaxed">
              <div className="font-mono font-semibold text-[var(--color-ink)]">{item.title}</div>
              <div className="text-[var(--color-muted)] mt-0.5">{item.caption}</div>
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}

export default function DesignProcessSection({
  slug,
  project,
  stageSlots = {},
  className = '',
}) {
  const processDoc = useProcessArticle(slug);
  const [activeStageId, setActiveStageId] = useState('stage-discovery');

  const metaItems = useMemo(() => {
    const items = [];
    if (project?.isRealBrandConcept && project?.disclaimer) {
      items.push({ label: 'Classification', value: project.disclaimer });
    }
    if (isDisplayableMetaValue(project?.role)) {
      items.push({ label: 'Role', value: project.role });
    }
    if (isDisplayableMetaValue(project?.year)) {
      items.push({ label: 'Year', value: project.year });
    }
    if (isDisplayableMetaValue(project?.tools)) {
      items.push({ label: 'Tools', value: project.tools });
    }
    return items;
  }, [project]);

  const ownerNotes = processDoc?.ownerNotes || {};
  const stagesFromDoc = Array.isArray(processDoc?.stages) ? processDoc.stages : [];
  const docByKey = Object.fromEntries(stagesFromDoc.map((st) => [st.key, st]));

  const renderedStages = DESIGN_STAGES.map((canon) => {
    const docStage = docByKey[canon.key] || {};
    const ownerNote = ownerNotes[canon.key] || docStage.ownerNote || '';
    const slotContent = stageSlots[canon.key] || null;
    const analysisGallery =
      canon.key === 'validation' ? (
        <AnalysisGalleryGrid
          items={DEFAULT_ANALYSIS_ARTEFACTS[slug] || []}
          heading="Measured & Derived Visual Evidence (A1 Analysis Pipeline)"
        />
      ) : null;
    const paletteStrip =
      canon.key === 'handoff' && HANDOFF_PALETTE_BAR[slug] ? (
        <figure className="mt-8 border border-[var(--color-hairline)] p-3 bg-[#191716] m-0">
          <img
            src={HANDOFF_PALETTE_BAR[slug]}
            alt={`${project?.title || slug} measured palette and WCAG contrast table`}
            width={960}
            height={230}
            loading="eager"
            decoding="async"
            className="w-full h-auto object-contain"
          />
          <figcaption className="mt-2 font-mono text-[11px] text-[#B8B0A0]">
            Measured HEX, RGB, approximate CMYK separation, and WCAG 2.1 luminance ratios from primary artwork pixels.
          </figcaption>
        </figure>
      ) : null;

    const paragraphs = Array.isArray(docStage.paragraphs) ? docStage.paragraphs : [];
    const bullets = Array.isArray(docStage.bullets) ? docStage.bullets : [];
    const hasContent =
      paragraphs.length > 0 ||
      bullets.length > 0 ||
      isCleanOwnerNote(ownerNote) ||
      Boolean(slotContent) ||
      Boolean(analysisGallery) ||
      Boolean(paletteStrip);

    return {
      ...canon,
      id: `stage-${canon.key}`,
      docStage,
      ownerNote,
      slotContent,
      analysisGallery,
      paletteStrip,
      hasContent,
    };
  }).filter((s) => s.hasContent);

  useEffect(() => {
    const ids = renderedStages.map((s) => s.id);
    if (ids.length === 0) return;

    const onScroll = () => {
      for (let i = ids.length - 1; i >= 0; i--) {
        const el = document.getElementById(ids[i]);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= window.innerHeight * 0.42) {
            setActiveStageId(ids[i]);
            break;
          }
        }
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [renderedStages]);

  if (renderedStages.length === 0) return null;

  const navStages = renderedStages.map((s) => ({ id: s.id, title: s.title }));
  const firstProseIdx = renderedStages.findIndex(
    (s) => Array.isArray(s.docStage.paragraphs) && s.docStage.paragraphs.length > 0
  );

  return (
    <div className={`py-12 border-t border-[var(--color-hairline)] ${className}`}>
      {metaItems.length > 0 && (
        <div className="mb-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {metaItems.map((m) => (
            <div key={m.label} className="border border-[var(--color-hairline)] p-3">
              <div className="font-mono text-[10px] uppercase tracking-widest text-[var(--color-muted)]">
                {m.label}
              </div>
              <div className="text-xs font-medium mt-1 text-[var(--color-ink)]">{m.value}</div>
            </div>
          ))}
        </div>
      )}

      <Article
        showProvenanceLegend={Boolean(processDoc)}
        sidebar={<StageIndex stages={navStages} activeId={activeStageId} heading="Case Study Stages" />}
      >
        {renderedStages.map((st, idx) => (
          <Stage
            key={st.id}
            id={st.id}
            number={st.number}
            title={st.title}
            provenance={st.docStage.provenance || (st.analysisGallery ? ['measured', 'derived'] : ['design'])}
            paragraphs={st.docStage.paragraphs || []}
            bullets={st.docStage.bullets || []}
            ownerNote={st.ownerNote}
            isFirstStage={idx === firstProseIdx}
          >
            {st.slotContent}
            {st.analysisGallery}
            {st.paletteStrip}
          </Stage>
        ))}
      </Article>
    </div>
  );
}
