import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import manifest from '../../data/manifest.json';
import { siteConfig } from '../../data/content';
import Crosshair from '../ui/Crosshair';
import CropMarks from '../ui/CropMarks';
import Parallax from '../motion/Parallax';
import ToolGlyph from '../ui/ToolGlyphs';

const ALL_POSTERS = [
  {
    id: 'posters-instagram-post-41',
    title: 'Wavelength',
    target: '/work/posters',
    desktopPos: { left: '4%', top: '6%' },
    tabletPos: { left: '4%', top: '8%' },
    mobilePos: { left: '3%', top: '6%' },
    rotate: -5,
    zIndex: 1,
  },
  {
    id: 'slice-society-frame-50',
    title: 'Slice Society',
    target: '/work/slice-society',
    desktopPos: { left: '36%', top: '12%' },
    tabletPos: { left: '28%', top: '14%' },
    mobilePos: { left: '32%', top: '16%' },
    rotate: 4,
    zIndex: 3,
  },
  {
    id: 'typography-series-instagram-post-48',
    title: 'Silence is Loud',
    target: '/work/typography-series',
    desktopPos: { left: '64%', top: '4%' },
    tabletPos: { left: '54%', top: '6%' },
    mobilePos: { left: '60%', top: '4%' },
    rotate: -4,
    zIndex: 2,
  },
  {
    id: 'posters-instagram-post-42',
    title: 'Eclipse',
    target: '/work/posters',
    desktopPos: { left: '14%', top: '38%' },
    tabletPos: { left: '74%', top: '12%' },
    mobilePos: { left: '12%', top: '24%' },
    rotate: 5,
    zIndex: 4,
  },
  {
    id: 'typography-series-instagram-post-51',
    title: 'Noise Raw Real',
    target: '/work/typography-series',
    desktopPos: { left: '46%', top: '36%' },
    tabletPos: { left: '42%', top: '20%' },
    mobilePos: { left: '40%', top: '20%' },
    rotate: -6,
    zIndex: 5,
  },
  {
    id: 'posters-instagram-post-43',
    title: 'Aura X',
    target: '/work/posters',
    desktopPos: { left: '68%', top: '34%' },
    tabletPos: { left: '62%', top: '20%' },
    mobilePos: { left: '55%', top: '18%' },
    rotate: 5,
    zIndex: 2,
  },
];

export default function HeroDesk() {
  const navigate = useNavigate();
  const [topZ, setTopZ] = useState(10);
  const heroRef = useRef(null);
  const deskBoundsRef = useRef(null);
  const [viewportMode, setViewportMode] = useState('desktop'); // 'mobile' | 'tablet' | 'desktop'

  useEffect(() => {
    const updateMode = () => {
      const w = window.innerWidth;
      if (w < 640) setViewportMode('mobile');
      else if (w < 1100) setViewportMode('tablet');
      else setViewportMode('desktop');
    };
    updateMode();
    window.addEventListener('resize', updateMode);
    return () => window.removeEventListener('resize', updateMode);
  }, []);

  const [posters, setPosters] = useState(ALL_POSTERS);

  const bringToFront = (id) => {
    setTopZ((prev) => {
      const nextZ = prev + 1;
      setPosters((list) =>
        list.map((p) => (p.id === id ? { ...p, zIndex: nextZ } : p))
      );
      return nextZ;
    });
  };

  // Determine active subset by viewport so small screens stay clean & uncrowded
  const visiblePosters =
    viewportMode === 'mobile'
      ? posters.slice(0, 3)
      : viewportMode === 'tablet'
      ? posters.slice(0, 4)
      : posters;

  return (
    <section
      id="hero"
      ref={heroRef}
      className="relative min-h-[calc(100dvh-var(--header-h)-42px)] flex flex-col justify-between pt-3 pb-3 px-4 md:px-8 bg-[#EEE7D7] text-[#121110] border-b border-[var(--color-hairline)] overflow-x-clip"
    >
      {/* Top Metadata Strip */}
      <div className="flex items-center justify-between pb-3 border-b border-[var(--color-hairline)] text-xs shrink-0">
        <div className="flex items-center gap-3">
          <Crosshair size={14} color="var(--color-signal)" />
          <strong className="text-[var(--color-signal)]">Selected work</strong>
          <span className="opacity-40">·</span>
          <span className="opacity-80">6 Projects</span>
        </div>
        <div className="text-[var(--color-signal)] font-semibold hidden sm:inline-block">
          Drag posters · Scroll down ↓
        </div>
        <div className="hidden md:block opacity-75">
          {siteConfig.location}
        </div>
      </div>

      {/* Main Two-Zone CSS Grid (§R6-1 H1): Text Zone never overlapped by Desk Zone */}
      <div className="flex-1 grid grid-cols-1 min-[1100px]:grid-cols-12 gap-5 min-[1100px]:gap-8 items-center py-3 min-[1100px]:py-4 relative">
        {/* ZONE 1: Text Zone (Isolated high stacking context z-30, completely clear of posters) */}
        <div
          data-hero-zone="text"
          className="min-[1100px]:col-span-6 relative z-30 flex flex-col justify-center"
        >
          <Parallax scrollDistance={14} pointerFactor={0}>
            <h1 className="text-[12.5vw] sm:text-[9.5vw] min-[1100px]:text-[clamp(3.7rem,6.4vw,7.4rem)] font-black uppercase tracking-tight leading-[0.88] select-none text-[#121110] font-display">
              SARVESH
              <br />
              <span className="text-[var(--color-signal)]">DABKE</span>
            </h1>

            <div className="mt-4 md:mt-5 max-w-xl">
              <p
                data-hero-heading
                className="text-base md:text-lg font-bold text-[#121110]"
              >
                Brand identity, typography and web interfaces
              </p>
              <p
                data-hero-paragraph
                className="text-sm md:text-base opacity-85 mt-1.5 leading-relaxed"
              >
                {siteConfig.aboutIntro}
              </p>
            </div>

            {/* Two Clear Action Buttons with highest z-index & AA borders */}
            <div className="mt-5 flex flex-wrap items-center gap-3 text-xs relative z-40">
              <Link
                to="/work"
                data-hero-cta="primary"
                className="px-6 py-2.5 bg-[#121110] text-[#EEE7D7] font-semibold hover:bg-[var(--color-signal)] hover:text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-signal)]"
              >
                View work
              </Link>
              <Link
                to="/about"
                data-hero-cta="secondary"
                className="px-5 py-2.5 bg-[#EEE7D7] border-2 border-[#121110] text-[#121110] font-semibold hover:border-[var(--color-signal)] hover:text-[var(--color-signal)] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-signal)]"
              >
                About me
              </Link>
            </div>
          </Parallax>
        </div>

        {/* ZONE 2: Desk Zone (Bounded grid cell, drag constraints clamped strictly inside) */}
        <div
          data-hero-zone="desk"
          className="min-[1100px]:col-span-6 relative z-10 w-full h-[270px] sm:h-[320px] min-[1100px]:h-[420px] xl:h-[480px] 2xl:h-[520px] max-h-[calc(100dvh-var(--header-h)-145px)] border border-[#121110]/15 bg-[#E6DEC8]/45 p-4 sm:p-6 flex flex-col"
        >
          <CropMarks size={10} className="pointer-events-none" />

          {/* Corner Desk Label & Tool Hints strictly outside poster collision bounds */}
          <div className="flex items-center justify-between text-[11px] font-medium text-[#121110]/70 mb-1 shrink-0 pointer-events-none xl:pr-10">
            <span>Print & layout desk</span>
            <span>Drag prints · Double-click to open</span>
          </div>

          {/* Subtle Decorative Glyphs on Outer Corners of Desk Zone only */}
          <div className="hidden xl:block pointer-events-none absolute -top-3 -right-3 z-20">
            <ToolGlyph tool="MOVE" />
          </div>
          <div className="hidden xl:block pointer-events-none absolute -bottom-3 -right-3 z-20">
            <ToolGlyph tool="EYEDROPPER" />
          </div>

          {/* Bounded Drag Arena with clamped pointer parallax (max ±8px < 16-24px padding gutter) */}
          <Parallax
            scrollDistance={0}
            pointerFactor={8}
            className="relative flex-1 w-full h-full"
          >
            <div ref={deskBoundsRef} className="relative w-full h-full">
              {visiblePosters.map((poster) => {
                const data = manifest[poster.id];
                if (!data) return null;

                const pos =
                  viewportMode === 'mobile'
                    ? poster.mobilePos
                    : viewportMode === 'tablet'
                    ? poster.tabletPos
                    : poster.desktopPos;

                return (
                  <motion.div
                    key={poster.id}
                    data-hero-poster={poster.id}
                    drag
                    dragConstraints={deskBoundsRef}
                    dragElastic={0}
                    dragMomentum={false}
                    onMouseDown={() => bringToFront(poster.id)}
                    onTouchStart={() => bringToFront(poster.id)}
                    onDoubleClick={() => navigate(poster.target)}
                    data-cursor="Drag"
                    style={{
                      left: pos.left,
                      top: pos.top,
                      zIndex: poster.zIndex,
                    }}
                    className="absolute pointer-events-auto cursor-grab active:cursor-grabbing w-24 sm:w-28 min-[1100px]:w-32 xl:w-36 2xl:w-44 select-none touch-none"
                  >
                    <div
                      className="p-1.5 sm:p-2 bg-[#EEE7D7] border border-[#121110]/25 shadow-[0_14px_30px_rgba(18,17,16,0.16)] transition-transform duration-300 hover:scale-[1.03]"
                      style={{
                        transform: `rotate(${poster.rotate}deg)`,
                      }}
                    >
                      <CropMarks size={8} className="absolute inset-1" />
                      <div
                        className="relative bg-black/5"
                        style={{ aspectRatio: data.aspectRatio || '4 / 5' }}
                      >
                        <img
                          src={data.src}
                          srcSet={data.srcset}
                          sizes="(max-width: 640px) 96px, (max-width: 1280px) 144px, 180px"
                          alt={data.alt}
                          width={data.width}
                          height={data.height}
                          decoding="async"
                          className="w-full h-full object-contain pointer-events-none"
                          draggable="false"
                        />
                      </div>
                      <div className="mt-1 flex items-center justify-between text-[10px] font-medium opacity-85 px-0.5">
                        <span className="truncate max-w-[95px]">{poster.title}</span>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </Parallax>
        </div>
      </div>

      {/* Bottom Scroll Cue */}
      <div className="flex items-center justify-between pt-2.5 pl-28 sm:pl-32 border-t border-[var(--color-hairline)] text-xs shrink-0">
        <span className="opacity-90">Sarvesh Dabke · Selected work</span>
        <div className="flex items-center gap-1.5 text-[var(--color-signal)] font-semibold">
          <span>Scroll</span>
          <span>↓</span>
        </div>
      </div>
    </section>
  );
}
