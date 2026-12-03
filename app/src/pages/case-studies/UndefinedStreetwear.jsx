import React, { useState, useRef } from 'react';
import manifest from '../../data/manifest.json';
import { projects } from '../../data/content';
import Plate from '../../components/ui/Plate';
import Label from '../../components/ui/Label';
import CropMarks from '../../components/ui/CropMarks';
import NextProject from '../../components/sections/blocks/NextProject';
import ItemNotesPanel from '../../components/ui/ItemNotesPanel';
import DesignProcessSection from '../../components/article/DesignProcessSection';

export default function UndefinedStreetwear() {
  const project = projects.find((p) => p.slug === 'undefined-streetwear');
  const desktopImg = manifest['undefined-streetwear-desktop-8'];
  const [notesOpen, setNotesOpen] = useState(false);

  // Magnifier Loupe State
  const [lensPos, setLensPos] = useState({ x: 0, y: 0, visible: false, bgX: 0, bgY: 0 });
  const imgRef = useRef(null);

  const handleMouseMove = (e) => {
    if (!imgRef.current) return;
    const { left, top, width, height } = imgRef.current.getBoundingClientRect();
    const x = e.clientX - left;
    const y = e.clientY - top;

    if (x >= 0 && x <= width && y >= 0 && y <= height) {
      const bgX = (x / width) * 100;
      const bgY = (y / height) * 100;
      setLensPos({ x, y, visible: true, bgX, bgY });
    } else {
      setLensPos((p) => ({ ...p, visible: false }));
    }
  };

  const handleMouseLeave = () => {
    setLensPos((p) => ({ ...p, visible: false }));
  };

  const stageSlots = {
    execution: (
      <div>
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-4 text-xs uppercase tracking-wider text-white/70">
          <span>Desktop specimen (1440px native width — single landing screen only)</span>
          <div className="flex items-center gap-4">
            <span className="text-[#FF007A] font-semibold">Hover to activate 2x detail loupe</span>
            <button
              type="button"
              onClick={() => setNotesOpen(true)}
              className="font-mono text-[10px] uppercase tracking-wider px-2.5 py-1 border border-[#FF5CB0] text-[#FF5CB0] hover:bg-[#FF5CB0] hover:text-[#0B0B0D] transition-colors cursor-pointer"
            >
              Design notes
            </button>
          </div>
        </div>

        <div
          ref={imgRef}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          className="relative border border-white/20 p-2 md:p-6 bg-[#16161A] overflow-hidden select-none cursor-crosshair group shadow-2xl"
        >
          <CropMarks size={16} className="absolute inset-2" color="#FF007A" />

          {desktopImg && (
            <div className="relative">
              <img
                src={desktopImg.src}
                srcSet={desktopImg.srcset}
                alt={desktopImg.alt}
                className="w-full h-auto object-contain pointer-events-none"
              />

              {/* 2x Magnifier Loupe */}
              {lensPos.visible && (
                <div
                  className="hidden lg:block absolute pointer-events-none w-56 h-56 rounded-none border-2 border-[#FF007A] shadow-[0_0_30px_rgba(255,0,122,0.4)] z-40"
                  style={{
                    top: `${lensPos.y - 112}px`,
                    left: `${lensPos.x - 112}px`,
                    backgroundImage: `url(${desktopImg.src})`,
                    backgroundPosition: `${lensPos.bgX}% ${lensPos.bgY}%`,
                    backgroundSize: '200%',
                  }}
                >
                  <div className="absolute bottom-1 right-1 font-mono text-[9px] bg-black/80 text-[#FF007A] px-1 py-0.5">
                    2X LOUPE
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    ),

    validation: (
      <div>
        <div className="text-xs uppercase tracking-wider text-[#FF5CB0] mb-6 font-bold">
          Interface anatomy &amp; key visual elements
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {(project?.hotspots || []).map((h) => (
            <div key={h.id} className="p-6 border border-white/15 bg-white/5 relative">
              <CropMarks size={8} className="absolute inset-1" color="#FF007A" />
              <div className="font-mono text-xs uppercase text-[#FF5CB0] font-bold mb-2">
                {h.id.toUpperCase()}
              </div>
              <h3 className="text-xl font-bold uppercase tracking-tight font-display">{h.label}</h3>
              <p className="mt-2 text-xs sm:text-sm opacity-85 leading-relaxed">
                {h.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    ),
  };

  return (
    <article
      style={{
        '--color-bg': '#0B0B0D',
        '--color-ink': '#EDEDED',
        '--color-muted': 'rgba(237, 237, 237, 0.74)',
        '--color-hairline': 'rgba(255, 255, 255, 0.18)',
        '--dropcap-color': '#FF5CB0',
      }}
      className="max-w-[1920px] mx-auto px-4 md:px-8 py-12 text-[#EDEDED] bg-[#0B0B0D]"
    >
      <ItemNotesPanel
        itemId="undefined-streetwear-desktop-8"
        isOpen={notesOpen}
        onClose={() => setNotesOpen(false)}
      />
      <div className="flex items-center justify-between pb-8 border-b border-white/15">
        <Plate n="04" total="06" />
        <Label className="text-[#FF007A]">INTERFACE DESIGN SPECIMEN</Label>
        <span className="font-mono text-xs opacity-65 hidden sm:inline-block">THEME: UNDEFINED</span>
      </div>

      <div className="py-16 md:py-24 max-w-5xl">
        <div className="text-xs uppercase tracking-wider text-[#FF007A] mb-3 font-semibold">
          1440 × 1152 Single desktop landing screen specimen
        </div>
        <h1 className="text-5xl sm:text-7xl md:text-9xl font-black uppercase tracking-tight leading-[0.88] font-display">
          UNDEFINED<br />
          <span className="text-[#FF007A]">STREETWEAR</span>
        </h1>
        <p className="mt-8 text-base md:text-lg max-w-2xl leading-relaxed opacity-90">
          {project?.summary} This case study documents the single static desktop screen preserved in the archive rather than inventing extra mobile or checkout flows.
        </p>
      </div>

      <DesignProcessSection slug="undefined-streetwear" project={project} stageSlots={stageSlots} />

      <NextProject currentSlug="undefined-streetwear" />
    </article>
  );
}
