import React, { useEffect, useRef, useState, useCallback } from 'react';
import gsap from 'gsap';
import SIGNATURE_SPEC from '../../assets/signature';
import ToolTile3D from './ToolTile3D';
import { features } from '../../data/content';

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

export function detectSplashMode() {
  if (typeof window === 'undefined') return 'off';
  if (!features.splash?.enabled) return 'off';
  if (import.meta.env.VITE_SPLASH === 'off') return 'off';

  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get('splash') === 'off') return 'off';
    if (sessionStorage.getItem('proof_sheet_loaded') === 'true') return 'off';
  } catch {
    // Ignore storage access errors in private browsing
  }

  try {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return 'reduced';
    }
  } catch {
    // Ignore matchMedia fallback
  }

  try {
    const lastSeenRaw = localStorage.getItem('proof_sheet_last_seen');
    if (lastSeenRaw) {
      const elapsed = Date.now() - Number(lastSeenRaw);
      if (Number.isFinite(elapsed) && elapsed >= 0 && elapsed < SEVEN_DAYS_MS) {
        return 'returning';
      }
    }
  } catch {
    // Ignore localStorage restrictions
  }

  return 'first';
}

function preloadImage(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(true);
    img.onerror = () => resolve(false);
    img.src = src;
    setTimeout(() => resolve(false), 3000);
  });
}

export default function Splash({ onActiveChange, onComplete }) {
  const [initialMode] = useState(() => detectSplashMode());
  const [active, setActive] = useState(() => initialMode !== 'off');
  const [sizeLabel, setSizeLabel] = useState(`${SIGNATURE_SPEC.width} × ${SIGNATURE_SPEC.height}`);
  const [assetsFailed, setAssetsFailed] = useState(false);

  const rootRef = useRef(null);
  const heroPreviewRef = useRef(null);
  const paperVeilRef = useRef(null);
  const guidesRef = useRef(null);
  const sigBoxRef = useRef(null);
  const selectionRef = useRef(null);
  const tilesRef = useRef([]);
  const dividerRef = useRef(null);
  const tilesWrapRef = useRef(null);
  const faceWrapRef = useRef(null);
  const loupeClipRef = useRef(null);
  const loupeRingRef = useRef(null);
  const letterPathsRef = useRef([]);
  const flourishRef = useRef(null);
  const nibRef = useRef(null);

  const canBackdropSkipRef = useRef(false);
  const completedRef = useRef(false);
  const tlRef = useRef(null);

  const finishSplash = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;

    try {
      sessionStorage.setItem('proof_sheet_loaded', 'true');
      localStorage.setItem('proof_sheet_last_seen', String(Date.now()));
    } catch {
      // Ignore storage errors
    }

    if (tlRef.current) {
      tlRef.current.kill();
      tlRef.current = null;
    }

    setActive(false);
    onActiveChange?.(false);
    onComplete?.();

    // Move focus to main heading cleanly once underlying app is un-inerted
    requestAnimationFrame(() => {
      setTimeout(() => {
        const h1 = document.querySelector('main h1, h1');
        if (h1 && typeof h1.focus === 'function') {
          if (!h1.hasAttribute('tabindex')) h1.setAttribute('tabindex', '-1');
          h1.focus({ preventScroll: true });
        }
      }, 40);
    });
  }, [onActiveChange, onComplete]);

  // Report initial inactive state when splash is skipped/off
  useEffect(() => {
    onActiveChange?.(active);
    if (initialMode === 'off') {
      onComplete?.();
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Skip via Escape key at any moment
  useEffect(() => {
    if (!active) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        finishSplash();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [active, finishSplash]);

  // Measure real rendered signature box for Figma-style dimension pill
  useEffect(() => {
    if (!active || !sigBoxRef.current) return;
    const rect = sigBoxRef.current.getBoundingClientRect();
    if (rect.width > 10 && rect.height > 10) {
      setSizeLabel(`${Math.round(rect.width)} × ${Math.round(rect.height)}`);
    }
  }, [active]);

  // Master GSAP entrance choreography + real preloading underneath
  useEffect(() => {
    if (!active) return;

    const isMobile = window.innerWidth < 640;
    const previewSrc = isMobile ? '/splash/preview-mobile.webp' : '/splash/preview-desktop.webp';

    let criticalAssetsReady = false;
    const preloadPromise = Promise.all([
      document.fonts?.ready?.catch(() => {}),
      preloadImage(previewSrc),
      preloadImage('/splash/face-binary.webp'),
      preloadImage('/splash/face-photo.webp'),
    ]).then((results) => {
      criticalAssetsReady = true;
      // If splash hero preview failed completely, degrade cleanly
      if (results[1] === false) {
        setAssetsFailed(true);
      }
    });

    // Enable tap/click-anywhere skipping after 0.8s (§Z1)
    const tapEnableTimer = setTimeout(() => {
      canBackdropSkipRef.current = true;
    }, 800);

    const exitWithMaxWait = () => {
      if (criticalAssetsReady) {
        finishSplash();
      } else {
        const cap = setTimeout(finishSplash, 1000);
        preloadPromise.then(() => {
          clearTimeout(cap);
          finishSplash();
        });
      }
    };

    // Reduced motion mode (~0.8s calm static view + 200ms fade)
    if (initialMode === 'reduced') {
      const tl = gsap.timeline({ onComplete: exitWithMaxWait });
      tlRef.current = tl;
      tl.set(guidesRef.current, { opacity: 0.7 })
        .set(tilesRef.current.filter(Boolean), { opacity: 1, scale: 1 })
        .set(dividerRef.current, { opacity: 1, scaleY: 1 })
        .set(faceWrapRef.current, { opacity: 0.25 })
        .set(heroPreviewRef.current, { opacity: 0.28, filter: 'blur(4px)', scale: 1 })
        .to({}, { duration: 0.7 })
        .to(rootRef.current, { opacity: 0, duration: 0.2, ease: 'power1.out' });
      return () => {
        clearTimeout(tapEnableTimer);
        tl.kill();
      };
    }

    // Returning visitor mode (~1.6s fast replay)
    if (initialMode === 'returning') {
      const tl = gsap.timeline({ onComplete: exitWithMaxWait });
      tlRef.current = tl;

      tl.fromTo(guidesRef.current, { opacity: 0 }, { opacity: 1, duration: 0.28, ease: 'power2.out' }, 0)
        .fromTo(sigBoxRef.current, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.45, ease: 'power2.out' }, 0.05)
        .fromTo(
          flourishRef.current,
          { strokeDashoffset: 320 },
          { strokeDashoffset: 0, duration: 0.35, ease: 'power2.out' },
          0.2
        )
        .fromTo(
          tilesRef.current.filter(Boolean),
          { opacity: 0, scale: 0.78, y: 12 },
          { opacity: 1, scale: 1, y: 0, duration: 0.38, stagger: 0.06, ease: 'back.out(1.4)' },
          0.38
        )
        .fromTo(dividerRef.current, { opacity: 0, scaleY: 0 }, { opacity: 1, scaleY: 1, duration: 0.28 }, 0.48)
        .fromTo(faceWrapRef.current, { opacity: 0 }, { opacity: 0.22, duration: 0.4 }, 0.5)
        .fromTo(
          heroPreviewRef.current,
          { opacity: 0, scale: 1.03, filter: 'blur(8px)' },
          { opacity: 0.45, scale: 1, filter: 'blur(6px)', duration: 0.55, ease: 'power2.out' },
          0.55
        )
        .to([sigBoxRef.current, tilesWrapRef.current, faceWrapRef.current, guidesRef.current, paperVeilRef.current], {
          opacity: 0,
          duration: 0.38,
          ease: 'power2.inOut',
        }, 1.05)
        .to(
          heroPreviewRef.current,
          { opacity: 1, filter: 'blur(0px)', scale: 1, duration: 0.42, ease: 'power2.out' },
          1.05
        )
        .to(rootRef.current, { opacity: 0, duration: 0.2, ease: 'power1.out' }, 1.42);

      return () => {
        clearTimeout(tapEnableTimer);
        tl.kill();
      };
    }

    // First-visit choreography (5.0s total per R8-1 table)
    const letters = letterPathsRef.current.filter(Boolean);
    const lengths = letters.map((el) => {
      try {
        return Math.ceil(el.getTotalLength()) || 620;
      } catch {
        return 620;
      }
    });

    letters.forEach((el, idx) => {
      const len = lengths[idx];
      gsap.set(el, { strokeDasharray: len, strokeDashoffset: len, fillOpacity: 0 });
    });
    if (flourishRef.current) {
      const fLen = Math.ceil(flourishRef.current.getTotalLength?.() || 320);
      gsap.set(flourishRef.current, { strokeDasharray: fLen, strokeDashoffset: fLen });
    }

    const tl = gsap.timeline({ onComplete: exitWithMaxWait });
    tlRef.current = tl;

    // 0.0 -> 0.5s: Artboard guides + corner crop marks draw themselves
    tl.fromTo(
      guidesRef.current?.querySelectorAll('[data-guide-h]') || [],
      { scaleX: 0, opacity: 0 },
      { scaleX: 1, opacity: 1, duration: 0.48, stagger: 0.07, ease: 'power2.out' },
      0
    );
    tl.fromTo(
      guidesRef.current?.querySelectorAll('[data-crop]') || [],
      { opacity: 0, scale: 0.7 },
      { opacity: 1, scale: 1, duration: 0.35, stagger: 0.04, ease: 'power2.out' },
      0.08
    );

    // 0.5 -> 2.3s: Handwriting signature stroke by stroke with nib following line + orange flourish
    const writeState = { t: 0 };
    let lastActiveIdx = -1;
    if (nibRef.current) gsap.set(nibRef.current, { opacity: 1 });
    tl.to(
      writeState,
      {
        t: 1,
        duration: 1.8,
        ease: 'power1.inOut',
        onUpdate: () => {
          const p = writeState.t;
          if (p < 0.84) {
            const scaled = (p / 0.84) * letters.length;
            const activeIdx = Math.min(letters.length - 1, Math.floor(scaled));
            // Complete any letters passed since previous tick
            if (activeIdx > lastActiveIdx) {
              for (let k = Math.max(0, lastActiveIdx); k < activeIdx; k++) {
                letters[k].style.strokeDashoffset = '0';
                letters[k].style.fillOpacity = '1';
              }
              lastActiveIdx = activeIdx;
            }
            const activeEl = letters[activeIdx];
            if (activeEl) {
              const len = lengths[activeIdx];
              const lt = scaled - activeIdx;
              const eased = lt < 0.5 ? 2 * lt * lt : 1 - Math.pow(-2 * lt + 2, 2) / 2;
              activeEl.style.strokeDashoffset = String((1 - eased) * len);
              activeEl.style.fillOpacity = String(Math.max(0, Math.min(1, (lt - 0.3) / 0.55)));
              if (nibRef.current && typeof activeEl.getPointAtLength === 'function') {
                try {
                  const pt = activeEl.getPointAtLength(Math.min(len, Math.max(0, len * eased)));
                  nibRef.current.setAttribute('transform', `translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)})`);
                } catch {}
              }
            }
          } else {
            if (lastActiveIdx < letters.length) {
              for (let k = Math.max(0, lastActiveIdx); k < letters.length; k++) {
                letters[k].style.strokeDashoffset = '0';
                letters[k].style.fillOpacity = '1';
              }
              lastActiveIdx = letters.length;
            }
            const fT = (p - 0.84) / 0.16;
            const fEl = flourishRef.current;
            if (fEl) {
              const fLen = Math.ceil(fEl.getTotalLength?.() || 320);
              fEl.style.strokeDashoffset = String((1 - fT) * fLen);
              if (nibRef.current && typeof fEl.getPointAtLength === 'function') {
                try {
                  const pt = fEl.getPointAtLength(Math.min(fLen, Math.max(0, fLen * fT)));
                  nibRef.current.setAttribute('transform', `translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)})`);
                } catch {}
              }
            }
          }
        },
        onComplete: () => {
          if (nibRef.current) gsap.to(nibRef.current, { opacity: 0, duration: 0.2 });
        },
      },
      0.5
    );

    // 2.3 -> 2.8s: Figma-style selection bounding box snaps around signature then fades
    tl.fromTo(
      selectionRef.current,
      { opacity: 0, scale: 0.985 },
      { opacity: 1, scale: 1, duration: 0.2, ease: 'power2.out' },
      2.3
    ).to(
      selectionRef.current,
      { opacity: 0, duration: 0.22, ease: 'power2.in' },
      2.62
    );

    // 2.6 -> 3.6s: Four 3D tiles stagger in + subtle float
    tl.fromTo(
      tilesRef.current.filter(Boolean),
      { opacity: 0, scale: 0.72, y: 18 },
      { opacity: 1, scale: 1, y: 0, duration: 0.55, stagger: 0.12, ease: 'back.out(1.45)' },
      2.6
    ).fromTo(
      dividerRef.current,
      { opacity: 0, scaleY: 0 },
      { opacity: 1, scaleY: 1, duration: 0.35, ease: 'power2.out' },
      2.75
    );

    // Subtle gentle float after pop
    tl.to(
      tilesRef.current.filter(Boolean),
      { y: -4, duration: 0.85, stagger: 0.08, yoyo: true, repeat: 1, ease: 'sine.inOut' },
      3.15
    );

    // 3.4 -> 4.4s: Binary portrait fades in behind, loupe circle sweeps once, real Hero preview fades + scales 1.05 -> 1.0
    tl.fromTo(
      faceWrapRef.current,
      { opacity: 0.005 },
      { opacity: 0.24, duration: 0.5, ease: 'power2.out' },
      3.4
    );

    const loupeState = { x: 26, y: 56, r: 22 };
    tl.to(
      loupeState,
      {
        x: 70,
        y: 38,
        r: 42,
        duration: 0.85,
        ease: 'sine.inOut',
        onUpdate: () => {
          if (loupeClipRef.current) {
            loupeClipRef.current.style.clipPath = `circle(${loupeState.r}% at ${loupeState.x}% ${loupeState.y}%)`;
          }
          if (loupeRingRef.current) {
            loupeRingRef.current.style.left = `${loupeState.x}%`;
            loupeRingRef.current.style.top = `${loupeState.y}%`;
            loupeRingRef.current.style.opacity = '0.8';
          }
        },
      },
      3.52
    );

    tl.fromTo(
      heroPreviewRef.current,
      { opacity: 0, scale: 1.05, filter: 'blur(8px)' },
      { opacity: 0.62, scale: 1.008, filter: 'blur(6px)', duration: 0.95, ease: 'power2.out' },
      3.4
    );

    tl.to(
      paperVeilRef.current,
      { opacity: 0.72, duration: 0.9, ease: 'power2.out' },
      3.45
    );

    // 4.4 -> 5.0s: Signature and tiles fade out; hero preview sharpens & dissolves into live hero
    tl.to(
      [sigBoxRef.current, tilesWrapRef.current, faceWrapRef.current, guidesRef.current, paperVeilRef.current],
      { opacity: 0, duration: 0.42, ease: 'power2.inOut' },
      4.38
    );

    tl.to(
      heroPreviewRef.current,
      { opacity: 1, filter: 'blur(0px)', scale: 1, duration: 0.45, ease: 'power2.out' },
      4.38
    );

    tl.to(
      rootRef.current,
      { opacity: 0, duration: 0.22, ease: 'power1.out' },
      4.8
    );

    return () => {
      clearTimeout(tapEnableTimer);
      tl.kill();
    };
  }, [active, initialMode, finishSplash]);

  if (!active) return null;

  const isMobileViewport = typeof window !== 'undefined' && window.innerWidth < 640;
  const previewSrc = isMobileViewport ? '/splash/preview-mobile.webp' : '/splash/preview-desktop.webp';

  const handleBackdropClick = (e) => {
    if (e.target.closest('[data-splash-skip]')) return;
    if (canBackdropSkipRef.current) {
      finishSplash();
    }
  };

  return (
    <div
      ref={rootRef}
      onClick={handleBackdropClick}
      className="fixed inset-0 z-[10000] bg-[#EEE7D7] text-[#121110] overflow-hidden select-none flex flex-col items-center justify-center"
      data-testid="splash-overlay"
    >
      {/* Screen-reader status announcement (§R8-2.5) */}
      <div role="status" aria-live="polite" className="sr-only">
        Loading Sarvesh Dabke&apos;s portfolio
      </div>

      {/* First in tab order: Accessible Skip control (§Z1) */}
      <button
        type="button"
        data-splash-skip
        onClick={finishSplash}
        className="fixed top-4 right-4 md:top-6 md:right-8 z-50 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider bg-[#121110] text-[#EEE7D7] hover:bg-[#C93200] focus-visible:outline-2 focus-visible:outline-[#C93200] transition-colors cursor-pointer"
        aria-label="Skip intro splash"
      >
        Skip · Esc
      </button>

      {/* Real Home hero blurred preview underneath — sharpens at 4.4s to cross-dissolve seamlessly */}
      {!assetsFailed && (
        <img
          ref={heroPreviewRef}
          src={previewSrc}
          alt=""
          aria-hidden="true"
          fetchPriority="low"
          onError={() => setAssetsFailed(true)}
          className="absolute inset-0 w-full h-full object-cover object-top pointer-events-none opacity-0"
          style={{ willChange: 'transform, opacity' }}
        />
      )}

      {/* Paper background veil (lightweight compositor-friendly surface) */}
      <div
        ref={paperVeilRef}
        aria-hidden="true"
        className="absolute inset-0 bg-[#EEE7D7] pointer-events-none"
        style={{
          backgroundImage:
            'radial-gradient(circle at 50% 42%, rgba(255,255,255,0.22) 0%, rgba(18,17,16,0.03) 100%)',
        }}
      />

      {/* Owner portrait + binary face with CSS-mask loupe sweep behind foreground */}
      <div
        ref={faceWrapRef}
        aria-hidden="true"
        className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-0"
      >
        <div
          className="relative w-[240px] sm:w-[300px] aspect-[42/50]"
          style={{
            WebkitMaskImage:
              'radial-gradient(closest-side, rgba(0,0,0,1) 46%, rgba(0,0,0,0.4) 76%, rgba(0,0,0,0) 98%)',
            maskImage:
              'radial-gradient(closest-side, rgba(0,0,0,1) 46%, rgba(0,0,0,0.4) 76%, rgba(0,0,0,0) 98%)',
          }}
        >
          <img
            src="/splash/face-binary.webp"
            alt=""
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
            className="w-full h-full object-cover opacity-90"
          />
          <img
            ref={loupeClipRef}
            src="/splash/face-photo.webp"
            alt=""
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
            className="absolute inset-0 w-full h-full object-cover"
            style={{ clipPath: 'circle(0% at 24% 58%)' }}
          />
          <div
            ref={loupeRingRef}
            className="absolute w-16 h-16 sm:w-20 sm:h-20 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#C93200]/75 opacity-0 pointer-events-none"
          />
        </div>
      </div>

      {/* Designer artboard guides & 4-corner crop marks */}
      <div ref={guidesRef} aria-hidden="true" className="absolute inset-4 md:inset-8 pointer-events-none">
        {/* Corner crop marks */}
        <span data-crop className="absolute top-0 left-0 w-4 h-4 border-t border-l border-[#121110]/40" />
        <span data-crop className="absolute top-0 right-0 w-4 h-4 border-t border-r border-[#121110]/40" />
        <span data-crop className="absolute bottom-0 left-0 w-4 h-4 border-b border-l border-[#121110]/40" />
        <span data-crop className="absolute bottom-0 right-0 w-4 h-4 border-b border-r border-[#121110]/40" />

        {/* Horizontal typographic baseline/x-height hairlines */}
        <div
          data-guide-h
          className="absolute left-0 right-0 top-[36%] h-[1px] bg-[#121110]/10 origin-left"
        />
        <div
          data-guide-h
          className="absolute left-0 right-0 top-[44%] h-[1px] bg-[#C93200]/20 origin-right"
        />
        <div
          data-guide-h
          className="absolute left-0 right-0 top-[52%] h-[1px] bg-[#121110]/12 origin-left"
        />
      </div>

      {/* Foreground center stage: Handwritten Signature + Selection Box + 3D Tool Tiles */}
      <div className="relative z-20 flex flex-col items-center justify-center px-6 w-full max-w-[680px]">
        {/* Signature wrapper (~80% width on 390px mobile) */}
        <div ref={sigBoxRef} className="relative w-[82%] max-w-[540px] mx-auto">
          <svg
            viewBox={SIGNATURE_SPEC.viewBox}
            className="w-full h-auto overflow-visible"
            aria-hidden="true"
          >
            {SIGNATURE_SPEC.letters.map((l, idx) => (
              <path
                key={idx}
                ref={(el) => (letterPathsRef.current[idx] = el)}
                d={l.d}
                fill="#121110"
                fillOpacity={initialMode === 'first' ? 0 : 1}
                stroke="#121110"
                strokeWidth="1.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ))}
            <path
              ref={flourishRef}
              d={SIGNATURE_SPEC.flourishPath}
              fill="none"
              stroke="#C93200"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            {/* Pen nib following active stroke front during first-visit writing */}
            <g ref={nibRef} opacity="0" style={{ pointerEvents: 'none' }}>
              <g transform="translate(0, -18) rotate(28)">
                <path
                  d="M0 18 L-5.5 5 L0 -12 L5.5 5 Z"
                  fill="#121110"
                  stroke="#EEE7D7"
                  strokeWidth="0.9"
                />
                <line x1="0" y1="4" x2="0" y2="17" stroke="#FF4F12" strokeWidth="1" />
                <circle cx="0" cy="4" r="1.3" fill="#FF4F12" />
              </g>
            </g>
          </svg>

          {/* Figma-style selection bounding box + 8 resize handles + real measured pixel size badge */}
          <div
            ref={selectionRef}
            aria-hidden="true"
            className="absolute -inset-2 md:-inset-3 border border-[#C93200] pointer-events-none opacity-0"
          >
            {[
              '-top-1 -left-1',
              '-top-1 left-1/2 -translate-x-1/2',
              '-top-1 -right-1',
              'top-1/2 -left-1 -translate-y-1/2',
              'top-1/2 -right-1 -translate-y-1/2',
              '-bottom-1 -left-1',
              '-bottom-1 left-1/2 -translate-x-1/2',
              '-bottom-1 -right-1',
            ].map((pos, i) => (
              <span
                key={i}
                className={`absolute ${pos} w-2 h-2 bg-[#EEE7D7] border border-[#C93200]`}
              />
            ))}
            <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 px-2 py-0.5 text-[10px] font-mono font-semibold bg-[#C93200] text-[#EEE7D7] whitespace-nowrap">
              {sizeLabel}
            </span>
          </div>
        </div>

        {/* Four 3D tool tiles (Design left | Code right) */}
        <div
          ref={tilesWrapRef}
          aria-hidden="true"
          className="mt-9 md:mt-11 flex flex-wrap items-center justify-center gap-3.5 sm:gap-5 md:gap-7"
        >
          <div className="flex items-center gap-3 sm:gap-4">
            <div ref={(el) => (tilesRef.current[0] = el)} className="opacity-0">
              <ToolTile3D tool="photoshop" interactive={true} />
            </div>
            <div ref={(el) => (tilesRef.current[1] = el)} className="opacity-0">
              <ToolTile3D tool="figma" interactive={true} />
            </div>
          </div>

          <div
            ref={dividerRef}
            className="w-[1px] h-10 md:h-14 bg-[#121110]/25 opacity-0 origin-center"
          />

          <div className="flex items-center gap-3 sm:gap-4">
            <div ref={(el) => (tilesRef.current[2] = el)} className="opacity-0">
              <ToolTile3D tool="react" interactive={true} />
            </div>
            <div ref={(el) => (tilesRef.current[3] = el)} className="opacity-0">
              <ToolTile3D tool="html" interactive={true} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
