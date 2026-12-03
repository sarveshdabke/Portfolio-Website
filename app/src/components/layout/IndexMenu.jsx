import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { projects, siteConfig, features } from '../../data/content';
import manifest from '../../data/manifest.json';
import Crosshair from '../ui/Crosshair';
import CropMarks from '../ui/CropMarks';
import HoverPreview from '../ui/HoverPreview';
import CoinSwitch from '../ui/CoinSwitch';

export default function IndexMenu({ isOpen, onClose }) {
  const [activeProject, setActiveProject] = useState(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const menuRef = useRef(null);

  // Close on Escape & trap focus
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  const handleMouseMove = (e) => {
    setMousePos({ x: e.clientX, y: e.clientY });
  };

  if (!isOpen) return null;

  return (
    <div
      ref={menuRef}
      onMouseMove={handleMouseMove}
      className="fixed inset-0 z-[9000] bg-[var(--color-bg)] text-[var(--color-ink)] flex flex-col justify-between p-6 md:p-12 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Site Navigation Index"
    >
      <CropMarks className="absolute inset-4 md:inset-8" />

      {/* Header Bar inside Menu */}
      <div className="flex items-center justify-between pb-6 border-b border-[var(--color-hairline)]">
        <div className="flex items-center gap-3">
          <Crosshair size={14} color="var(--color-signal)" />
          <span className="text-xs uppercase tracking-wider font-bold">
            Index directory · {siteConfig.issue}
          </span>
        </div>
        <button
          onClick={onClose}
          className="text-xs font-semibold border border-[var(--color-hairline)] px-4 py-1.5 hover:border-[var(--color-signal)] hover:text-[var(--color-signal)] transition-colors"
        >
          Close (Esc)
        </button>
      </div>

      {/* Main Two-Column Navigation */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 py-12 items-start my-auto">
        {/* Left Column: Primary Sections */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          <span className="text-xs uppercase tracking-wider text-[var(--color-signal)] font-bold">
            Main directory
          </span>
          <nav className="flex flex-col gap-3 text-xl md:text-2xl font-black uppercase tracking-tight font-display">
            <Link
              to="/"
              onClick={onClose}
              className="hover:text-[var(--color-signal)] transition-colors flex items-center gap-3"
            >
              <span className="text-xs font-mono text-[var(--color-signal)]">01</span>
              <span>Home (Proof desk)</span>
            </Link>
            <Link
              to="/work"
              onClick={onClose}
              className="hover:text-[var(--color-signal)] transition-colors flex items-center gap-3"
            >
              <span className="text-xs font-mono text-[var(--color-signal)]">02</span>
              <span>Work archive</span>
            </Link>
            <Link
              to="/about"
              onClick={onClose}
              className="hover:text-[var(--color-signal)] transition-colors flex items-center gap-3"
            >
              <span className="text-xs font-mono text-[var(--color-signal)]">03</span>
              <span>About Sarvesh</span>
            </Link>
            <Link
              to="/contact"
              onClick={onClose}
              className="hover:text-[var(--color-signal)] transition-colors flex items-center gap-3"
            >
              <span className="text-xs font-mono text-[var(--color-signal)]">04</span>
              <span>Direct dispatch</span>
            </Link>
          </nav>
        </div>

        {/* Right Column: Case Studies & Projects */}
        <div className="lg:col-span-8 flex flex-col gap-4">
          <span className="text-xs uppercase tracking-wider text-[var(--color-signal)] font-bold">
            Selected work
          </span>
          <div className="divide-y divide-[var(--color-hairline)] border-y border-[var(--color-hairline)]">
            {projects.map((proj) => {
              const heroImgData = manifest[proj.heroImage];
              return (
                <Link
                  key={proj.slug}
                  to={`/work/${proj.slug}`}
                  onClick={onClose}
                  onMouseEnter={() => setActiveProject(proj)}
                  onMouseLeave={() => setActiveProject(null)}
                  className="py-4 flex items-baseline justify-between group hover:pl-4 transition-all duration-200 relative z-20"
                >
                  <div className="flex items-baseline gap-4">
                    <span className="font-mono text-xs text-[var(--color-signal)] font-bold">
                      {proj.index}
                    </span>
                    <span className="text-2xl md:text-3xl font-black uppercase tracking-tight group-hover:text-[var(--color-signal)] transition-colors font-display">
                      {proj.title}
                    </span>
                  </div>
                  <span className="text-xs opacity-75 hidden sm:inline-block">
                    {proj.category}
                  </span>
                </Link>
              );
            })}
          </div>

          {/* Primary Dev-Side Portal Entry Point inside All Projects / Mobile Drawer (§R6-7 D6) */}
          {features.devSide && (
            <div className="mt-6 p-5 border border-[var(--color-hairline)] bg-black/5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-[11px] uppercase tracking-wider font-bold text-[var(--color-signal)] block mb-1">
                  Software & Code
                </span>
                <p className="text-sm font-semibold">
                  Also builds software: 6 developer projects on GitHub.
                </p>
              </div>
              <CoinSwitch targetSide="dev" onBeforeTrigger={onClose} className="shrink-0" />
            </div>
          )}
        </div>
      </div>

      {/* Floating Image Preview on Hover */}
      {activeProject && <HoverPreview project={activeProject} mousePos={mousePos} />}

      {/* Footer Info & Social Links inside Menu (§W1 & R5-1) */}
      <div className="pt-6 lg:pl-28 border-t border-[var(--color-hairline)] flex flex-col sm:flex-row items-center justify-between text-xs gap-4">
        <div className="flex flex-wrap items-center gap-4">
          <span className="opacity-60 text-[11px] font-semibold">Direct channels:</span>
          <a
            href={`mailto:${siteConfig.email}`}
            className="hover:text-[var(--color-signal)] transition-colors underline flex items-center gap-1"
            data-cursor="Open"
            aria-label={`Email ${siteConfig.email}`}
          >
            <span>Email</span>
            <span>↗</span>
          </a>
          {siteConfig.socials.map((s) => (
            <a
              key={s.id}
              href={s.url}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[var(--color-signal)] transition-colors underline flex items-center gap-1"
              data-cursor="Open"
              aria-label={`${s.label}: ${s.handle}`}
            >
              <span>{s.label}</span>
              <span>↗</span>
            </a>
          ))}
        </div>
        <div className="opacity-60 text-right">
          <div>{siteConfig.owner} · {siteConfig.location}</div>
        </div>
      </div>
    </div>
  );
}
