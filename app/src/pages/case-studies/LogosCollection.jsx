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

export default function LogosCollection() {
  const project = projects.find((p) => p.slug === 'logos');
  const [bgMode, setBgMode] = useState('paper'); // 'paper' | 'ink' | 'orange'
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [notesItemId, setNotesItemId] = useState(null);

  const logoItems = project?.items || [];
  const lightboxImages = logoItems.map((item) => manifest[item.id]).filter(Boolean);

  const openLightbox = (idx) => {
    setLightboxIndex(idx);
    setLightboxOpen(true);
  };

  const bgStyles = {
    paper: 'bg-[#EEE7D7] text-[#121110] border-[#121110]/20',
    ink: 'bg-[#121110] text-[#EEE7D7] border-white/20',
    orange: 'bg-[#FF4F12] text-white border-white/30',
  };

  const stageSlots = {
    execution: (
      <div className="space-y-8">
        {/* Scalability Background Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-4 border border-[var(--color-hairline)] p-4">
          <span className="font-mono text-xs uppercase tracking-wider text-[var(--color-muted)]">
            Scalability Substrate Test:
          </span>
          <div className="flex flex-wrap gap-2 font-mono text-xs">
            {[
              { id: 'paper', label: 'Paper Stock' },
              { id: 'ink', label: 'Carbon Ink' },
              { id: 'orange', label: 'Signal Orange' },
            ].map((btn) => (
              <button
                key={btn.id}
                type="button"
                onClick={() => setBgMode(btn.id)}
                className={`px-3 py-1.5 border uppercase tracking-wider transition-colors cursor-pointer ${
                  bgMode === btn.id
                    ? 'border-[#121110] bg-[#121110] text-[#EEE7D7] font-bold'
                    : 'border-[var(--color-hairline)] hover:border-[var(--color-ink)] bg-transparent text-[var(--color-ink)]'
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>
        </div>

        {/* Logo Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {logoItems.map((item, idx) => {
            const data = manifest[item.id];
            if (!data) return null;

            return (
              <div
                key={item.id}
                onClick={() => openLightbox(idx)}
                data-cursor="View"
                className={`p-6 border transition-all duration-300 relative group cursor-pointer flex flex-col justify-between ${bgStyles[bgMode]}`}
              >
                <CropMarks size={10} className="absolute inset-2" />

                <div>
                  <div className="flex items-center justify-between pb-3 mb-4 border-b border-current/20 font-mono text-[10px] uppercase">
                    <span>{item.type.toUpperCase()} MARK</span>
                    {item.isRealBrand && (
                      <span className="font-bold underline">CONCEPT</span>
                    )}
                  </div>

                  {/* Mark Render Area: capped at native size per §2.1 */}
                  <div className="h-44 flex items-center justify-center p-4 overflow-hidden">
                    <img
                      src={data.src || data.file}
                      alt={data.alt}
                      className={`max-h-36 max-w-full object-contain ${
                        item.type === 'png' ? 'mix-blend-multiply bg-white p-2' : ''
                      }`}
                    />
                  </div>

                  <h3 className="text-xl font-black uppercase tracking-tight mt-4">
                    {item.name}
                  </h3>
                </div>

                {item.disclaimer && (
                  <div className="mt-4 pt-2 border-t border-current/20 font-mono text-[9px] uppercase tracking-wider opacity-85">
                    {item.disclaimer}
                  </div>
                )}

                <div className="mt-4 pt-3 border-t border-current/20 flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] uppercase opacity-70">Plate view</span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setNotesItemId(item.id);
                    }}
                    className="font-mono text-[10px] uppercase tracking-wider px-2.5 py-1 border border-current hover:bg-[var(--color-signal)] hover:text-white hover:border-[var(--color-signal)] transition-colors cursor-pointer"
                  >
                    Design notes
                  </button>
                </div>
              </div>
            );
          })}
        </div>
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
        <Plate n="06" total="06" />
        <Label>LOGOMARKS &amp; MARKS ARCHIVE</Label>
        <span className="font-mono text-xs opacity-65 hidden sm:inline-block">SCALABILITY TEST</span>
      </div>

      {/* Hero */}
      <div className="py-16 md:py-24 max-w-4xl">
        <h1 className="text-5xl sm:text-7xl md:text-9xl font-black uppercase tracking-tight leading-[0.88]">
          LOGOS &amp;<br />
          <span className="italic font-normal font-serif text-[var(--color-signal)]">MARKS</span>
        </h1>
        <p className="mt-8 font-mono text-sm md:text-lg max-w-2xl leading-relaxed opacity-85">
          {project?.summary}
        </p>
      </div>

      <DesignProcessSection slug="logos" project={project} stageSlots={stageSlots} />

      <NextProject currentSlug="logos" />
    </article>
  );
}
