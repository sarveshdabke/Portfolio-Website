import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import manifest from '../../data/manifest.json';
import { projects } from '../../data/content';
import Plate from '../../components/ui/Plate';
import CropMarks from '../../components/ui/CropMarks';
import PaletteBlock from '../../components/sections/blocks/PaletteBlock';
import NextProject from '../../components/sections/blocks/NextProject';
import Lightbox from '../../components/ui/Lightbox';
import ItemNotesPanel from '../../components/ui/ItemNotesPanel';
import DesignProcessSection from '../../components/article/DesignProcessSection';

export default function SliceSociety() {
  const project = projects.find((p) => p.slug === 'slice-society');
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [notesItemId, setNotesItemId] = useState(null);

  const availableImages = [
    manifest['slice-society-frame-50'],
    manifest['slice-society-frame-51'],
    manifest['slice-society-frame-49'],
    manifest['slice-society-instagram-post-19'],
    manifest['slice-society-instagram-post-20'],
    manifest['slice-society-instagram-post-21'],
  ].filter(Boolean);

  const colors = [
    { name: 'Juice Orange', hex: '#FF7A00', note: 'Primary citrus signal color' },
    { name: 'Warm Cream', hex: '#FBF6EE', note: 'Paper background and packaging substrate' },
    { name: 'Lemon Citrus', hex: '#FFC700', note: 'Secondary accent for flavor accents' },
    { name: 'Deep Roast Coffee', hex: '#1F1914', note: 'High-contrast typographic ink' },
  ];

  const flavours = [
    { name: 'Grape', color: '#6A368A', note: 'Concord Grape Cold-Pressed' },
    { name: 'Orange', color: '#FF7A00', note: 'Valencia Citrus' },
    { name: 'Mango', color: '#FFB800', note: 'Alphonso Puree' },
    { name: 'Pineapple', color: '#FFDC00', note: 'Tropical Golden Blend' },
  ];

  const openLightbox = (index) => {
    setLightboxIndex(index);
    setLightboxOpen(true);
  };

  const stageSlots = {
    strategy: (
      <div id="system" className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div
          onClick={() => openLightbox(1)}
          data-cursor="View"
          className="border border-[#1F1914]/20 p-4 bg-white/60 relative group cursor-pointer"
        >
          <CropMarks size={12} className="absolute inset-2" />
          <div className="overflow-hidden bg-black/5 flex items-center justify-center p-2">
            <img
              src={manifest['slice-society-frame-51']?.src}
              srcSet={manifest['slice-society-frame-51']?.srcset}
              alt={manifest['slice-society-frame-51']?.alt}
              className="max-h-96 w-auto object-contain group-hover:scale-105 transition-transform duration-500"
            />
          </div>
          <div className="mt-3 flex items-center justify-between gap-2 text-xs">
            <span className="opacity-80">Repeating fruit icon pattern &amp; wordmark lockup</span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setNotesItemId('slice-society-frame-51');
              }}
              className="font-mono text-[10px] uppercase tracking-wider px-2 py-1 border border-[#1F1914] hover:bg-[#1F1914] hover:text-[#FBF6EE] transition-colors cursor-pointer shrink-0"
            >
              Design notes
            </button>
          </div>
        </div>

        <div
          onClick={() => openLightbox(2)}
          data-cursor="View"
          className="border border-[#1F1914]/20 p-4 bg-white/60 relative group cursor-pointer"
        >
          <CropMarks size={12} className="absolute inset-2" />
          <div className="overflow-hidden bg-black/5 flex items-center justify-center p-2">
            <img
              src={manifest['slice-society-frame-49']?.src}
              srcSet={manifest['slice-society-frame-49']?.srcset}
              alt={manifest['slice-society-frame-49']?.alt}
              className="max-h-96 w-auto object-contain group-hover:scale-105 transition-transform duration-500"
            />
          </div>
          <div className="mt-3 flex items-center justify-between gap-2 text-xs">
            <span className="opacity-80">Display typography system &amp; geometric accents</span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setNotesItemId('slice-society-frame-49');
              }}
              className="font-mono text-[10px] uppercase tracking-wider px-2 py-1 border border-[#1F1914] hover:bg-[#1F1914] hover:text-[#FBF6EE] transition-colors cursor-pointer shrink-0"
            >
              Design notes
            </button>
          </div>
        </div>
      </div>
    ),

    execution: (
      <div className="space-y-12">
        <div id="lineup">
          <div
            onClick={() => openLightbox(0)}
            data-cursor="View"
            className="relative border border-[#1F1914]/20 p-6 md:p-10 bg-white/50 cursor-pointer group"
          >
            <CropMarks size={16} className="absolute inset-4" />
            <div className="overflow-hidden bg-black/5 flex items-center justify-center p-4">
              <img
                src={manifest['slice-society-frame-50']?.src}
                srcSet={manifest['slice-society-frame-50']?.srcset}
                alt={manifest['slice-society-frame-50']?.alt}
                className="max-h-[60vh] w-auto object-contain group-hover:scale-[1.02] transition-transform duration-500"
              />
            </div>
            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setNotesItemId('slice-society-frame-50');
                }}
                className="font-mono text-[10px] uppercase tracking-wider px-2.5 py-1 border border-[#1F1914] hover:bg-[#1F1914] hover:text-[#FBF6EE] transition-colors cursor-pointer"
              >
                Design notes · Frame 50
              </button>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-4">
            {flavours.map((f, i) => (
              <div
                key={i}
                className="p-4 border border-[#1F1914]/15 bg-white/70 flex flex-col justify-between"
              >
                <div className="flex items-center gap-2">
                  <span
                    className="w-3 h-3 rounded-none inline-block border border-[#1F1914]/30"
                    style={{ backgroundColor: f.color }}
                  />
                  <span className="text-xs font-semibold">{f.name}</span>
                </div>
                <span className="text-[11px] opacity-75 mt-2">{f.note}</span>
              </div>
            ))}
          </div>
        </div>

        <div id="campaign">
          <div className="text-xs uppercase tracking-wider text-[#B44800] mb-4 font-bold">
            Social media campaign specimens
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              manifest['slice-society-instagram-post-19'],
              manifest['slice-society-instagram-post-20'],
              manifest['slice-society-instagram-post-21'],
            ].map((item, idx) => (
              <div
                key={idx}
                onClick={() => openLightbox(idx + 3)}
                data-cursor="View"
                className="border border-[#1F1914]/20 p-4 bg-white/70 group cursor-pointer relative"
              >
                <CropMarks size={10} className="absolute inset-2" />
                <div className="overflow-hidden bg-black/5 flex items-center justify-center p-2">
                  <img
                    src={item?.src}
                    srcSet={item?.srcset}
                    alt={item?.alt}
                    className="max-h-96 w-auto object-contain group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="mt-3 flex items-center justify-between gap-2 px-1">
                  <span className="text-xs opacity-75 truncate">{item?.alt}</span>
                  {item?.id && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setNotesItemId(item.id);
                      }}
                      className="font-mono text-[10px] uppercase tracking-wider px-2 py-1 border border-[#1F1914] hover:bg-[#1F1914] hover:text-[#FBF6EE] transition-colors cursor-pointer shrink-0"
                    >
                      Notes
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    ),

    handoff: (
      <div id="palette">
        <PaletteBlock colors={colors} />
      </div>
    ),
  };

  return (
    <article
      style={{
        '--color-bg': '#FBF6EE',
        '--color-ink': '#1F1914',
        '--color-muted': 'rgba(31, 25, 20, 0.68)',
        '--color-hairline': 'rgba(31, 25, 20, 0.18)',
        '--dropcap-color': '#B44800',
      }}
      className="max-w-[1920px] mx-auto px-4 md:px-8 py-10 bg-[#FBF6EE] text-[#1F1914] min-h-screen"
    >
      <ItemNotesPanel
        itemId={notesItemId}
        isOpen={Boolean(notesItemId)}
        onClose={() => setNotesItemId(null)}
      />
      <Lightbox
        images={availableImages}
        currentIndex={lightboxIndex}
        isOpen={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        onNavigate={(i) => setLightboxIndex(i)}
      />

      {/* Breadcrumb Header Bar */}
      <div className="flex items-center justify-between pb-6 border-b border-[#1F1914]/15 text-xs">
        <div className="flex items-center gap-3">
          <Link to="/work" className="hover:text-[#B44800] font-semibold flex items-center gap-1.5">
            <span>← All work</span>
          </Link>
          <span className="opacity-40">/</span>
          <span>Slice Society</span>
        </div>
        <div className="flex items-center gap-4">
          <Plate n="01" total="06" />
          <button
            type="button"
            onClick={() => openLightbox(0)}
            className="text-xs px-3 py-1 border border-[#1F1914]/30 hover:border-[#B44800] hover:text-[#B44800] transition-colors font-semibold cursor-pointer"
          >
            View Plates ({availableImages.length})
          </button>
        </div>
      </div>

      {/* 01. Cover & Hero */}
      <section id="intro" className="py-16 md:py-24 max-w-5xl">
        <div className="text-xs uppercase tracking-wider text-[#B44800] mb-4 font-bold">
          Plate 1 of 6 · Brand identity &amp; packaging
        </div>
        <h1 className="text-5xl sm:text-7xl md:text-9xl font-black uppercase tracking-tight leading-[0.88] text-[#1F1914] font-display">
          SLICE<br />
          <span className="text-[#B44800]">SOCIETY</span>
        </h1>
        <p className="mt-8 text-base md:text-lg max-w-2xl leading-relaxed opacity-90 text-[#1F1914]">
          {project?.summary}
        </p>
      </section>

      <DesignProcessSection slug="slice-society" project={project} stageSlots={stageSlots} />

      {/* Next/Prev Navigation */}
      <NextProject currentSlug="slice-society" />
    </article>
  );
}
