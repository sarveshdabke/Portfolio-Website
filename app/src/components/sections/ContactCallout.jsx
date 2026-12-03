import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { siteConfig } from '../../data/content';
import MagneticButton from '../ui/MagneticButton';
import CropMarks from '../ui/CropMarks';

export default function ContactCallout() {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(siteConfig.email);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <section id="contact-call" className="w-full py-28 px-4 md:px-8 bg-[#FF4F12] text-[#121110] relative transition-colors">
      <CropMarks size={16} className="absolute inset-4 md:inset-8" color="#121110" />

      <div className="max-w-6xl mx-auto">
        <div className="flex items-center gap-3 text-xs uppercase tracking-wider font-bold mb-4">
          <span className="w-2 h-2 bg-[#121110]" />
          <span>Contact & inquiries</span>
        </div>

        <div className="text-xs tracking-wider text-[#121110]/95 mb-4 font-semibold uppercase">
          Available for freelance & studio roles in 2026
        </div>

        <MagneticButton strength={0.2} onClick={handleCopy}>
          <span
            data-cursor="Copy"
            className="text-3xl sm:text-5xl md:text-7xl font-black uppercase tracking-tight leading-none text-[#121110] hover:text-white transition-colors text-left block break-all cursor-pointer font-display"
          >
            {siteConfig.email}
          </span>
        </MagneticButton>

        <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-[#121110]/95 pt-6 border-t border-[#121110]/20">
          <div className="flex items-center gap-3">
            <span className="w-2 h-2 bg-[#121110]" />
            <span className="font-semibold">{copied ? '✓ Copied to clipboard' : 'Click address to copy'}</span>
            <span>·</span>
            <span>{siteConfig.location}</span>
          </div>

          <a
            href={`mailto:${siteConfig.email}`}
            className="underline hover:text-white transition-colors font-medium"
          >
            Open mail client ↗
          </a>
        </div>

        {/* Social Links Row (§W1 & R5-1) */}
        <div className="mt-8 pt-8 border-t border-[#121110]/20">
          <div className="text-xs uppercase tracking-wider text-[#121110]/95 mb-4 font-bold flex items-center gap-2">
            <span className="w-2 h-2 bg-[#121110]" />
            <span>Find me & online presence</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            {siteConfig.socials.map((s) => (
              <a
                key={s.id}
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="Open"
                aria-label={`${s.label}: ${s.handle}`}
                className="p-4 border border-[#121110]/30 bg-[#121110]/5 hover:bg-[#121110] hover:text-[#EEE7D7] transition-colors flex items-center justify-between group"
              >
                <div>
                  <span className="opacity-95 block text-[11px] font-semibold">{s.label}</span>
                  <span className="font-bold text-sm block mt-0.5">{s.handle}</span>
                </div>
                <span className="text-base group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform">↗</span>
              </a>
            ))}
          </div>
        </div>

        {/* End-of-Page Choices (§R2-4 Task 5) */}
        <div className="mt-16 pt-12 border-t border-[#121110]/25 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-semibold text-center">
          <Link
            to="/work"
            className="p-4 border border-[#121110] bg-[#121110] text-[#EEE7D7] hover:bg-white hover:text-[#121110] transition-colors"
          >
            See all work (6) →
          </Link>
          <Link
            to="/about"
            className="p-4 border border-[#121110] bg-transparent text-[#121110] hover:bg-[#121110] hover:text-white transition-colors"
          >
            About Sarvesh →
          </Link>
          <Link
            to="/contact"
            className="p-4 border border-[#121110] bg-transparent text-[#121110] hover:bg-[#121110] hover:text-white transition-colors"
          >
            Contact dispatch →
          </Link>
        </div>
      </div>
    </section>
  );
}
