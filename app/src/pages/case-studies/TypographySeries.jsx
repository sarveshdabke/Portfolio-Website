import React, { useState } from 'react';
import manifest from '../../data/manifest.json';
import { projects } from '../../data/content';
import Plate from '../../components/ui/Plate';
import Label from '../../components/ui/Label';
import CropMarks from '../../components/ui/CropMarks';
import NextProject from '../../components/sections/blocks/NextProject';
import Lightbox from '../../components/ui/Lightbox';
import ItemNotesPanel from '../../components/ui/ItemNotesPanel';
import DesignProcessSection from '../../components/article/DesignProcessSection';

export default function TypographySeries() {
  const project = projects.find((p) => p.slug === 'typography-series');
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [notesItemId, setNotesItemId] = useState(null);

  // Ordered strictly according to printed issue numbering
  const posters = [
    { id: 'typography-series-instagram-post-48', number: '01', title: 'Silence is Loud' },
    { id: 'typography-series-instagram-post-50', number: '02', title: 'Think Fast' },
    { id: 'typography-series-instagram-post-51', number: '03', title: 'Noise / Raw / Real' },
    { id: 'typography-series-instagram-post-52', number: '04', title: 'Contrast' },
  ];

  const lightboxImages = posters.map((p) => manifest[p.id]).filter(Boolean);

  const openLightbox = (idx) => {
    setLightboxIndex(idx);
    setLightboxOpen(true);
  };

  const stageSlots = {
    execution: (
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {posters.map((poster, idx) => {
          const data = manifest[poster.id];
          if (!data) return null;

          return (
            <div
              key={poster.id}
              onClick={() => openLightbox(idx)}
              data-cursor="View"
              className="border border-[var(--color-hairline)] p-4 bg-[var(--color-bg)] cursor-pointer group relative flex flex-col justify-between hover:border-[var(--color-signal)] transition-colors"
            >
              <CropMarks size={12} className="absolute inset-2" />

              <div>
                <div className="flex items-center justify-between pb-3 mb-3 border-b border-[var(--color-hairline)] text-xs font-semibold">
                  <span className="text-[var(--color-ink)]">Series {poster.number}</span>
                  <span className="opacity-70 font-mono text-[11px]">1080×1350</span>
                </div>

                <div className="aspect-[4/5] overflow-hidden bg-black/5 mb-4">
                  <img
                    src={data.src}
                    srcSet={data.srcset}
                    alt={data.alt}
                    className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500 misregister-hover"
                  />
                </div>

                <h3 className="text-2xl font-black uppercase tracking-tight transition-colors font-display">
                  {poster.title}
                </h3>
              </div>

              <div className="mt-4 pt-3 border-t border-[var(--color-hairline)] text-xs flex items-center justify-between gap-2">
                <span className="opacity-80">Inspect specimen →</span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setNotesItemId(poster.id);
                  }}
                  className="font-mono text-[10px] uppercase tracking-wider px-2.5 py-1 border border-[var(--color-ink)] hover:bg-[var(--color-ink)] hover:text-[var(--color-bg)] transition-colors cursor-pointer"
                >
                  Design notes
                </button>
              </div>
            </div>
          );
        })}
      </div>
    ),
  };

  return (
    <article className="max-w-[1920px] mx-auto px-4 md:px-8 py-12">
      <ItemNotesPanel
        itemId={notesItemId}
        isOpen={Boolean(notesItemId)}
        onClose={() => setNotesItemId(null)}
      />
      <Lightbox
        images={lightboxImages}
        currentIndex={lightboxIndex}
        isOpen={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        onNavigate={(i) => setLightboxIndex(i)}
      />

      <div className="flex items-center justify-between pb-8 border-b border-[var(--color-hairline)]">
        <Plate n="03" total="06" />
        <Label>TYPOGRAPHIC EXPERIMENTS / 4-PRINT SPREAD</Label>
        <span className="font-mono text-xs opacity-75 hidden sm:inline-block">ORDER: 01 TO 04</span>
      </div>

      <div className="py-16 md:py-24 max-w-5xl">
        <h1 className="text-5xl sm:text-7xl md:text-9xl font-black uppercase tracking-tight leading-[0.88] font-display">
          TYPOGRAPHY<br />
          <span className="text-[var(--color-signal)]">SERIES</span>
        </h1>
        <p className="mt-8 text-base md:text-lg max-w-2xl leading-relaxed opacity-90">
          {project?.summary}
        </p>
      </div>

      <DesignProcessSection slug="typography-series" project={project} stageSlots={stageSlots} />

      <NextProject currentSlug="typography-series" />
    </article>
  );
}
