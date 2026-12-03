import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Plate from '../components/ui/Plate';
import CropMarks from '../components/ui/CropMarks';
import MagneticButton from '../components/ui/MagneticButton';
import Parallax from '../components/motion/Parallax';
import ToolGlyph from '../components/ui/ToolGlyphs';
import { siteConfig } from '../data/content';

export default function Contact() {
  const [copied, setCopied] = useState(false);
  const [istTime, setIstTime] = useState('');

  // Live IST Clock (Asia/Kolkata)
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const timeStr = now.toLocaleTimeString('en-US', {
        timeZone: 'Asia/Kolkata',
        hour12: false,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });
      setIstTime(`${timeStr} IST`);
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(siteConfig.email);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="w-full min-h-screen bg-[#FF4F12] text-[#121110] px-4 md:px-8 py-10 transition-colors flex flex-col justify-between">
      <div className="max-w-[1920px] mx-auto w-full">
        {/* Top Header */}
        <div className="flex items-center justify-between pb-6 border-b border-[#121110]/20 text-xs">
          <div className="flex items-center gap-3 font-bold">
            <Plate n="03" total="03" />
            <span>Direct dispatch & inquiries</span>
          </div>
          <span className="font-semibold opacity-95 hidden sm:inline-block">Live clock: {istTime}</span>
        </div>

        {/* Main Inquiries Stage */}
        <div className="py-20 md:py-28 max-w-5xl">
          <div className="flex items-center gap-3 text-xs uppercase tracking-wider text-[#121110] mb-4 font-bold">
            <span className="w-2.5 h-2.5 bg-[#121110] animate-pulse" />
            <span>{siteConfig.location} · {istTime}</span>
          </div>

          <h1 className="text-4xl sm:text-7xl md:text-8xl font-black uppercase tracking-tight leading-[0.92] mb-8 font-display">
            Open to conversations about design & web projects.
          </h1>

          <p className="text-base md:text-lg opacity-90 max-w-2xl mb-12 leading-relaxed">
            Available for brand identity commissions, typography systems, and web development roles.
          </p>

          {/* Magnetic Email Address Box */}
          <Parallax axis="x" scrollDistance={40} className="p-8 md:p-14 border-2 border-[#121110] bg-[#121110]/5 relative mb-12">
            <CropMarks size={16} className="absolute inset-3" color="#121110" />

            {/* Floating Tool Glyphs in Contact (§T5) */}
            <div className="hidden md:block pointer-events-none absolute inset-0 z-10">
              <ToolGlyph tool="EYEDROPPER" className="absolute -top-5 right-8" />
              <ToolGlyph tool="MOVE" className="absolute -bottom-5 left-12" />
            </div>

            <MagneticButton strength={0.25} onClick={handleCopyEmail}>
              <span
                data-cursor="Copy"
                className="text-3xl sm:text-5xl md:text-7xl font-black uppercase tracking-tight text-left block text-[#121110] hover:text-white transition-colors break-all cursor-pointer leading-none font-display"
              >
                {siteConfig.email}
              </span>
            </MagneticButton>

            <div className="mt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-6 border-t border-[#121110]/20 text-xs font-semibold">
              <span>{copied ? '✓ Copied address to clipboard' : 'Click address to copy email'}</span>
              <a
                href={`mailto:${siteConfig.email}`}
                className="underline hover:text-white transition-colors"
              >
                Open in mail client ↗
              </a>
            </div>
          </Parallax>

          {/* Verified Social Links (§W1) */}
          <div className="flex flex-wrap items-center gap-6 sm:gap-8 text-xs font-semibold">
            <span className="opacity-95">Socials:</span>
            {siteConfig.socials.map((s) => (
              <a
                key={s.id}
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${s.label}, opens in a new tab`}
                data-cursor="Open"
                className="hover:text-white underline inline-flex items-center gap-1.5"
              >
                <span>{s.label === 'LinkedIn' ? 'LinkedIn' : `${s.label} · ${s.handle}`}</span>
                <span className="text-[11px] font-normal opacity-70">↗</span>
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* End-of-Page Navigation Choices (§R2-4 Task 5) */}
      <div className="w-full pt-12 border-t border-[#121110]/20">
        <div className="max-w-4xl mx-auto grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-semibold text-center">
          <Link
            to="/work"
            className="p-4 border border-[#121110] bg-[#121110] text-[#EEE7D7] hover:bg-white hover:text-[#121110] transition-colors"
          >
            Explore all work (6) →
          </Link>
          <Link
            to="/about"
            className="p-4 border border-[#121110] bg-transparent text-[#121110] hover:bg-[#121110] hover:text-white transition-colors"
          >
            About Sarvesh →
          </Link>
          <Link
            to="/"
            className="p-4 border border-[#121110] bg-transparent text-[#121110] hover:bg-[#121110] hover:text-white transition-colors"
          >
            Return to proof desk →
          </Link>
        </div>
      </div>
    </div>
  );
}
