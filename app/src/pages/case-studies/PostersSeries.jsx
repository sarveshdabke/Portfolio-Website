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

export default function PostersSeries() {
  const project = projects.find((p) => p.slug === 'posters');
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [notesItemId, setNotesItemId] = useState(null);

  const posters = [
    {
      id: 'posters-instagram-post-41',
      title: 'Wavelength',
      subtitle: 'Underground Electronic Music Festival',
      format: '1080 × 1350 Print',
    },
    {
      id: 'posters-instagram-post-42',
      title: 'Eclipse',
      subtitle: 'Cinematic Film Festival One-Sheet',
      format: '1080 × 1350 Print',
    },
    {
      id: 'posters-instagram-post-43',
      title: 'Aura X',
      subtitle: 'Luxury Fragrance Campaign Poster',
      format: '1080 × 1350 Print',
    },
    {
      id: 'posters-instagram-post-44',
      title: "Earth Can't Breathe",
      subtitle: 'Environmental Awareness Print',
      format: '1080 × 1350 Print',
    },
  ];

  const lightboxImages = posters.map((p) => manifest[p.id]).filter(Boolean);

  const openLightbox = (idx) => {
    setLightboxIndex(idx);
    setLightboxOpen(true);
  };

  const stageSlots = {
    execution: (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {posters.map((poster, idx) => {
          const data = manifest[poster.id];
          if (!data) return null;

          return (
            <div
              key={poster.id}
              onClick={() => openLightbox(idx)}
              data-cursor="View"
              className="border border-[var(--color-hairline)] p-4 bg-[var(--color-bg)] cursor-pointer group relative flex flex-col justify-between"
            >
              <CropMarks size={12} className="absolute inset-2" />

              <div>
                <div className="flex items-center justify-between pb-3 mb-3 border-b border-[var(--color-hairline)] font-mono text-[10px] uppercase">
                  <span className="text-[var(--dropcap-color,#8E1B14)] font-bold">PLATE 0{idx + 1}</span>
                  <span className="opacity-70">{poster.format}</span>
                </div>

                <div className="aspect-[4/5] overflow-hidden bg-black/5 mb-4">
                  <img
                    src={data.src}
                    srcSet={data.srcset}
                    alt={data.alt}
                    className="w-full h-full object-contain misregister-hover"
                  />
                </div>

                <h3 className="text-2xl font-black uppercase tracking-tight group-hover:text-[var(--dropcap-color,#8E1B14)] transition-colors">
                  {poster.title}
                </h3>
              </div>

              <div className="mt-4 pt-3 border-t border-[var(--color-hairline)] flex items-center justify-between gap-2 font-mono text-xs">
                <span className="opacity-75">{poster.subtitle}</span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setNotesItemId(poster.id);
                  }}
                  className="text-[10px] uppercase tracking-wider px-2.5 py-1 border border-[var(--color-ink)] hover:bg-[var(--color-ink)] hover:text-[var(--color-bg)] transition-colors cursor-pointer shrink-0"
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
        <Plate n="05" total="06" />
        <Label>POSTER SERIES / CINEMATIC &amp; ADVERTISING</Label>
        <span className="font-mono text-xs opacity-65 hidden sm:inline-block">THEME: PAPER</span>
      </div>

      <div className="py-16 md:py-24 max-w-5xl">
        <h1 className="text-5xl sm:text-7xl md:text-9xl font-black uppercase tracking-tight leading-[0.88]">
          POSTER<br />
          <span className="italic font-normal font-serif text-[var(--color-signal)]">SERIES</span>
        </h1>
        <p className="mt-8 font-mono text-sm md:text-lg max-w-2xl leading-relaxed opacity-85">
          {project?.summary}
        </p>
      </div>

      <DesignProcessSection slug="posters" project={project} stageSlots={stageSlots} />

      <NextProject currentSlug="posters" />
    </article>
  );
}
