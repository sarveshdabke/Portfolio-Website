import React from 'react';
import { Link } from 'react-router-dom';
import { projects } from '../../data/content';
import PlateMedia from '../ui/PlateMedia';
import CropMarks from '../ui/CropMarks';
import Parallax from '../motion/Parallax';

export default function SelectedPlates() {
  const flagships = projects.filter((p) => p.flagship);

  // Exact full-bleed section theme styles per §R2-2
  const plateThemes = {
    'slice-society': {
      bg: 'bg-[#F5A31A]',
      text: 'text-[#121110]',
      border: 'border-[#121110]/20',
      pill: 'bg-[#121110] text-[#F5A31A]',
      num: '01',
    },
    'dabur-redesign': {
      bg: 'bg-[#1C5D48]',
      text: 'text-[#F4EFE6]',
      border: 'border-white/20',
      pill: 'bg-[#BC9856] text-[#123328]',
      num: '02',
    },
    'typography-series': {
      bg: 'bg-[#8E1B14]',
      text: 'text-[#F4EFE6]',
      border: 'border-white/20',
      pill: 'bg-[#C43100] text-white',
      num: '03',
    },
    'undefined-streetwear': {
      bg: 'bg-[#09070C]',
      text: 'text-[#EDEDED]',
      border: 'border-white/15',
      pill: 'bg-[#B80058] text-white',
      num: '04',
    },
  };

  return (
    <section id="selected-work" className="w-full relative">
      {/* Section Signpost */}
      <div className="w-full py-5 px-4 md:px-8 border-b border-[var(--color-hairline)] bg-[var(--color-bg)] flex items-center justify-between text-xs">
        <div className="flex items-center gap-3">
          <span className="w-2 h-2 bg-[var(--color-signal)]" />
          <strong className="text-[var(--color-signal)]">Featured work</strong>
          <span className="opacity-40">·</span>
          <span className="opacity-80">4 Selected projects</span>
        </div>
        <span className="hidden sm:inline-block opacity-65">
          Scroll for projects ↓
        </span>
      </div>

      {/* Stacked Full-Screen Plates */}
      <div className="w-full">
        {flagships.map((proj, idx) => {
          const t = plateThemes[proj.slug] || plateThemes['slice-society'];

          return (
            <div
              key={proj.slug}
              className={`w-full min-h-[calc(100dvh-var(--header-h))] flex flex-col justify-between p-4 sm:p-8 md:p-12 border-b ${t.bg} ${t.text} ${t.border} relative transition-colors duration-500`}
            >
              <CropMarks size={16} className="absolute inset-3 md:inset-6" />

              {/* Plate Header Bar */}
              <div className="flex items-center justify-between pb-4 border-b border-current/15 text-xs">
                <Parallax scrollDistance={20} className="flex items-center gap-3">
                  <span className="font-semibold font-mono text-[11px]">Plate {idx + 1} of 4</span>
                  <span className="opacity-40">·</span>
                  <span className="opacity-85">{proj.category}</span>
                </Parallax>
                {proj.disclaimer && (
                  <span className="text-[11px] opacity-75 hidden md:inline-block">
                    {proj.disclaimer}
                  </span>
                )}
              </div>

              {/* Main Content Stage: Text & Artwork */}
              <div className="my-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center py-6">
                {/* Left Info Column */}
                <div className="lg:col-span-5 flex flex-col justify-between">
                  <div>
                    <h2 className="text-3xl sm:text-5xl md:text-6xl font-black uppercase tracking-tight leading-[0.92] font-display">
                      {proj.title}
                    </h2>
                    <p className="mt-4 text-base sm:text-lg leading-relaxed opacity-90 max-w-md">
                      {proj.summary}
                    </p>
                  </div>

                  {/* Single Plain Call-To-Action (§R3) */}
                  <div className="mt-8">
                    <Link
                      to={`/work/${proj.slug}`}
                      data-cursor="View"
                      className="inline-flex items-center gap-3 px-6 py-2.5 border border-current text-xs font-semibold hover:bg-current hover:text-[var(--color-bg)] transition-colors"
                    >
                      <span>View project</span>
                      <span>→</span>
                    </Link>
                  </div>
                </div>

                {/* Right Artwork Media Column (Natural Ratio, Zero Crop) */}
                <div className="lg:col-span-7 flex items-center justify-center">
                  <Link
                    to={`/work/${proj.slug}`}
                    aria-label={`View ${proj.title} project`}
                    data-cursor="View"
                    className="w-full block hover:scale-[1.01] transition-transform duration-300"
                  >
                    <PlateMedia projectSlug={proj.slug} />
                  </Link>
                </div>
              </div>

              {/* Bottom Metadata Bar */}
              <div className="pt-4 border-t border-current/15 flex items-center justify-between text-xs opacity-75">
                <span>Plate {proj.index} · Specimen</span>
                <span>Sarvesh Dabke · Proof sheet</span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
