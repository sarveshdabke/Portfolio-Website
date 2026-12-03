import React from 'react';
import manifest from '../../data/manifest.json';
import CropMarks from './CropMarks';

/**
 * PlateMedia component
 * Renders artwork at strictly natural aspect ratios (NO object-cover, NO cropping).
 * Composes multi-artwork presentations (triptych for Slice, fan for Typography).
 */
export default function PlateMedia({ projectSlug }) {
  if (projectSlug === 'slice-society') {
    const f50 = manifest['slice-society-frame-50'];
    const f49 = manifest['slice-society-frame-49'];
    const f51 = manifest['slice-society-frame-51'];

    return (
      <div className="relative w-full h-full flex items-center justify-center p-3 sm:p-6 bg-black/5 rounded-none">
        <CropMarks size={12} className="absolute inset-2" />
        <div className="flex items-center justify-center gap-2 sm:gap-4 max-h-[50vh] lg:max-h-[60vh] w-full">
          {f49 && (
            <div className="hidden sm:block flex-1 max-w-[200px] shadow-lg border border-black/10 overflow-hidden transform -rotate-2 hover:rotate-0 transition-transform">
              <img
                src={f49.src}
                srcSet={f49.srcset}
                alt={f49.alt}
                className="w-full h-auto object-contain pointer-events-none"
              />
            </div>
          )}
          {f50 && (
            <div className="flex-[1.4] max-w-[280px] shadow-2xl border border-black/15 overflow-hidden z-10 transform scale-105">
              <img
                src={f50.src}
                srcSet={f50.srcset}
                alt={f50.alt}
                className="w-full h-auto object-contain pointer-events-none"
              />
            </div>
          )}
          {f51 && (
            <div className="hidden md:block flex-1 max-w-[200px] shadow-lg border border-black/10 overflow-hidden transform rotate-2 hover:rotate-0 transition-transform">
              <img
                src={f51.src}
                srcSet={f51.srcset}
                alt={f51.alt}
                className="w-full h-auto object-contain pointer-events-none"
              />
            </div>
          )}
        </div>
      </div>
    );
  }

  if (projectSlug === 'typography-series') {
    const p48 = manifest['typography-series-instagram-post-48'];
    const p50 = manifest['typography-series-instagram-post-50'];
    const p51 = manifest['typography-series-instagram-post-51'];
    const p52 = manifest['typography-series-instagram-post-52'];

    const items = [p48, p50, p51, p52].filter(Boolean);

    return (
      <div className="relative w-full h-full flex items-center justify-center p-3 sm:p-6 bg-black/10">
        <CropMarks size={12} className="absolute inset-2" color="#FF4F12" />
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3 max-h-[52vh] lg:max-h-[60vh] w-full items-center">
          {items.map((poster, i) => (
            <div
              key={poster.id || i}
              className="border border-white/20 shadow-xl overflow-hidden hover:scale-105 hover:z-20 transition-all duration-300 bg-black/30"
            >
              <img
                src={poster.src}
                srcSet={poster.srcset}
                alt={poster.alt}
                className="w-full h-auto object-contain pointer-events-none"
              />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (projectSlug === 'dabur-redesign') {
    const slide = manifest['dabur-redesign-8'] || manifest['dabur-redesign-1'];

    return (
      <div className="relative w-full h-full flex items-center justify-center p-3 sm:p-6 bg-black/15">
        <CropMarks size={14} className="absolute inset-2" color="#BC9856" />
        {slide && (
          <div className="w-full max-w-2xl shadow-2xl border border-white/20 overflow-hidden max-h-[52vh] lg:max-h-[60vh]">
            <img
              src={slide.src}
              srcSet={slide.srcset}
              alt={slide.alt}
              className="w-full h-auto object-contain pointer-events-none"
            />
          </div>
        )}
      </div>
    );
  }

  if (projectSlug === 'undefined-streetwear') {
    const screen = manifest['undefined-streetwear-desktop-8'];

    return (
      <div className="relative w-full h-full flex items-center justify-center p-3 sm:p-6 bg-white/5">
        <CropMarks size={14} className="absolute inset-2" color="#FF007A" />
        {screen && (
          <div className="w-full max-w-2xl shadow-2xl border border-white/15 overflow-hidden max-h-[52vh] lg:max-h-[60vh]">
            <img
              src={screen.src}
              srcSet={screen.srcset}
              alt={screen.alt}
              className="w-full h-auto object-contain pointer-events-none"
            />
          </div>
        )}
      </div>
    );
  }

  return null;
}
