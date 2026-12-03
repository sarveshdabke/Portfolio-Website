import React from 'react';
import { Link } from 'react-router-dom';
import { siteConfig, features } from '../../data/content';
import { useSmoothScroll } from './SmoothScroll';
import { usePortal, prefetchDevWorkspace } from '../motion/PortalContext';

export default function Footer() {
  const { scrollTo } = useSmoothScroll();
  const portal = usePortal();

  const handleOpenDev = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    portal?.triggerPortal({
      targetPath: '/dev',
      direction: 'to-dev',
      origin: { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) },
    });
  };

  const handleBackToTop = () => {
    if (scrollTo) {
      scrollTo(0, { duration: 1.2 });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <footer className="w-full border-t border-[var(--color-hairline)] bg-[var(--color-bg)] transition-colors duration-500 pt-16 pb-12 px-4 md:px-8 mt-24">
      <div className="max-w-[1920px] mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 items-end">
        {/* Left: Barcode SVG and Issue Code */}
        <div className="md:col-span-5 flex flex-col gap-4">
          <svg
            className="w-48 h-10 text-[var(--color-ink)]"
            viewBox="0 0 180 32"
            fill="currentColor"
            aria-hidden="true"
          >
            {/* Authentic decorative barcode pattern */}
            <rect x="0" y="0" width="3" height="32" />
            <rect x="5" y="0" width="1" height="32" />
            <rect x="8" y="0" width="4" height="32" />
            <rect x="15" y="0" width="2" height="32" />
            <rect x="20" y="0" width="1" height="32" />
            <rect x="23" y="0" width="5" height="32" />
            <rect x="31" y="0" width="2" height="32" />
            <rect x="36" y="0" width="3" height="32" />
            <rect x="42" y="0" width="1" height="32" />
            <rect x="46" y="0" width="4" height="32" />
            <rect x="53" y="0" width="2" height="32" />
            <rect x="58" y="0" width="3" height="32" />
            <rect x="64" y="0" width="1" height="32" />
            <rect x="68" y="0" width="6" height="32" />
            <rect x="77" y="0" width="2" height="32" />
            <rect x="82" y="0" width="1" height="32" />
            <rect x="86" y="0" width="4" height="32" />
            <rect x="93" y="0" width="2" height="32" />
            <rect x="98" y="0" width="3" height="32" />
            <rect x="104" y="0" width="5" height="32" />
            <rect x="112" y="0" width="1" height="32" />
            <rect x="116" y="0" width="4" height="32" />
            <rect x="123" y="0" width="2" height="32" />
            <rect x="128" y="0" width="3" height="32" />
            <rect x="134" y="0" width="1" height="32" />
            <rect x="138" y="0" width="5" height="32" />
            <rect x="146" y="0" width="2" height="32" />
            <rect x="151" y="0" width="3" height="32" />
            <rect x="157" y="0" width="4" height="32" />
            <rect x="164" y="0" width="2" height="32" />
            <rect x="170" y="0" width="1" height="32" />
            <rect x="174" y="0" width="4" height="32" />
          </svg>
          <div className="text-xs flex items-center gap-3 flex-wrap">
            <span>Sarvesh Dabke · 2026</span>
            <span>·</span>
            <Link to="/site-map" className="underline hover:text-[var(--color-signal)]">
              Site Map
            </Link>
            {features.devSide && (
              <>
                <span>·</span>
                <button
                  type="button"
                  data-portal-trigger="to-dev"
                  onClick={handleOpenDev}
                  onMouseEnter={() => prefetchDevWorkspace().catch(() => {})}
                  onFocus={() => prefetchDevWorkspace().catch(() => {})}
                  className="underline hover:text-[var(--color-signal)] cursor-pointer font-semibold"
                >
                  Dev side
                </button>
              </>
            )}
          </div>
        </div>

        {/* Center: Unofficial Concept Disclaimer, Trademark Notice (§Z3) & Diagnostic hints */}
        <div className="md:col-span-4 flex flex-col gap-2 text-xs opacity-95 leading-relaxed">
          <p>Unofficial concept redesigns (Dabur, Colgate, Britannia) are independent exercises and not affiliated with the respective brands.</p>
          <p className="text-[11px]">{siteConfig.trademarkNotice}</p>
          <div className="flex gap-4 pt-1 text-[11px]">
            <span>Press <kbd className="font-mono text-[var(--color-signal)] font-bold">G</kbd> for grid</span>
            <span>·</span>
            <span>Press <kbd className="font-mono text-[var(--color-signal)] font-bold">P</kbd> for print</span>
          </div>
        </div>

        {/* Right: Back to top button */}
        <div className="md:col-span-3 flex justify-start md:justify-end">
          <button
            onClick={handleBackToTop}
            className="group flex items-center gap-2 text-xs font-semibold border border-[var(--color-hairline)] px-4 py-2 hover:border-[var(--color-signal)] hover:text-[var(--color-signal)] transition-colors"
          >
            <span>Back to top</span>
            <span className="transform -rotate-45 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 transition-transform">
              ↑
            </span>
          </button>
        </div>

        {/* Bottom Socials Row (§W1 & R5-1) */}
        <div className="col-span-1 md:col-span-12 pt-6 border-t border-[var(--color-hairline)] flex flex-wrap items-center justify-between gap-4 text-xs">
          <div className="flex flex-wrap items-center gap-6">
            <span className="font-semibold text-[var(--color-signal)]">Connect:</span>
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
          <div className="opacity-95">
            {siteConfig.location}
          </div>
        </div>
      </div>
    </footer>
  );
}
