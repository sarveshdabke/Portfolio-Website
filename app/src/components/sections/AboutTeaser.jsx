import React from 'react';
import { Link } from 'react-router-dom';
import { siteConfig } from '../../data/content';
import CropMarks from '../ui/CropMarks';
import BinaryPortrait from '../portrait/BinaryPortrait';

export default function AboutTeaser() {
  return (
    <section id="about-teaser" className="w-full py-24 px-4 md:px-8 bg-[#EEE7D7] text-[#121110] border-b border-[var(--color-hairline)] relative">
      <CropMarks size={16} className="absolute inset-4 md:inset-8" />

      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-7">
          <div className="flex items-center gap-3 text-xs uppercase tracking-wider text-[var(--color-signal)] mb-4 font-bold">
            <span className="w-2 h-2 bg-[var(--color-signal)]" />
            <span>About Sarvesh Dabke</span>
          </div>

          <h3 className="text-3xl sm:text-5xl font-black uppercase tracking-tight leading-tight mb-6 font-display">
            Design rooted in clarity, backed by code.
          </h3>

          <p className="text-base md:text-lg leading-relaxed opacity-90 max-w-2xl mb-8">
            Based in {siteConfig.location}. {siteConfig.education.degree} undergraduate at {siteConfig.education.institution} ({siteConfig.education.duration}). Designing identity systems, typographic posters, and building responsive web applications with React.
          </p>

          <Link
            to="/about"
            className="inline-flex items-center gap-3 px-6 py-2.5 bg-[#121110] text-[#EEE7D7] text-xs font-semibold hover:bg-[var(--color-signal)] hover:text-white transition-colors"
          >
            <span>About Sarvesh</span>
            <span>→</span>
          </Link>
        </div>

        <div className="lg:col-span-5 flex justify-center">
          <BinaryPortrait size="compact" interactive={true} />
        </div>
      </div>
    </section>
  );
}
