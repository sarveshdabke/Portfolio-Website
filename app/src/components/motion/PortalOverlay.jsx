import React, { useEffect, useRef, useState } from 'react';

const TOTAL_MS = 2400;

/**
 * PortalOverlay v2 (§X7, §Z4, R8-5)
 * Refined 2.4s warm ink/orange/cream/sand galaxy warp with CMYK chromatic rim accents:
 * - Single visible <canvas> + 1 offscreen pre-rendered nebula & 1,500-particle log-spiral galaxy canvas
 * - 3 depth star layers (600 desktop / 300 touch) + adaptive 12-frame scaler (>24ms -> reduces count)
 * - 3 counter-rotating DOM/SVG rim rings + subtle Cyan/Magenta/Yellow rim chromatic aberration
 * - Soft anamorphic flare + warm radial flash pulse (no stray horizontal hairline)
 * - Pointer-steered vanishing point on desktop; origin-locked on touch
 * - Cleanly supports ?portalDebug=1&dir=...&t=... deterministic scrubbing in DEV
 */
export default function PortalOverlay({
  direction = 'to-dev',
  origin = { x: 720, y: 450 },
  reducedMotion = false,
  debugTimeMs = null,
  onSkip,
}) {
  const isDebug = import.meta.env.DEV && Number.isFinite(debugTimeMs);
  const isReverse = direction === 'to-design';
  const canvasRef = useRef(null);
  const ringOuterRef = useRef(null);
  const ringMidRef = useRef(null);
  const ringInnerRef = useRef(null);
  const flareRef = useRef(null);
  const flashRef = useRef(null);
  const irisRef = useRef(null);
  const dustRef = useRef(null);

  const [elapsedUi, setElapsedUi] = useState(() => (isDebug ? debugTimeMs : 0));

  // Esc key skip immediately (§Z4)
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onSkip?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onSkip]);

  useEffect(() => {
    if (isDebug) setElapsedUi(debugTimeMs);
  }, [isDebug, debugTimeMs]);

  useEffect(() => {
    if (reducedMotion) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const dpr = Math.min(1.5, window.devicePixelRatio || 1);
    canvas.width = Math.round(vw * dpr);
    canvas.height = Math.round(vh * dpr);
    canvas.style.width = `${vw}px`;
    canvas.style.height = `${vh}px`;
    ctx.scale(dpr, dpr);

    const isTouch = window.matchMedia('(pointer: coarse)').matches;
    let activeStarsTarget = isTouch ? 300 : 600;
    const maxRadius = Math.hypot(Math.max(origin.x, vw - origin.x), Math.max(origin.y, vh - origin.y)) + 120;

    // 1. Pre-render static nebula & 1,500-particle log-spiral galaxy ONCE on compact offscreen canvas (§Z4, R8-6)
    const galaxySize = Math.min(900, Math.ceil(Math.max(vw, vh) * 0.72));
    const galaxyDisplaySize = Math.ceil(Math.max(vw, vh) * 1.45);
    const offscreen = document.createElement('canvas');
    offscreen.width = galaxySize;
    offscreen.height = galaxySize;
    const octx = offscreen.getContext('2d');
    if (octx) {
      const cx = galaxySize / 2;
      const cy = galaxySize / 2;

      // Warm dark nebula glow gradients (strictly warm ink/ember/sand — zero purple/blue neon)
      const neb1 = octx.createRadialGradient(cx, cy, galaxySize * 0.02, cx, cy, galaxySize * 0.42);
      neb1.addColorStop(0, 'rgba(255, 166, 98, 0.24)');
      neb1.addColorStop(0.28, 'rgba(201, 50, 0, 0.14)');
      neb1.addColorStop(0.62, 'rgba(130, 62, 24, 0.06)');
      neb1.addColorStop(1, 'rgba(18, 17, 16, 0)');
      octx.fillStyle = neb1;
      octx.fillRect(0, 0, galaxySize, galaxySize);

      const neb2 = octx.createRadialGradient(
        cx - galaxySize * 0.12,
        cy + galaxySize * 0.08,
        10,
        cx,
        cy,
        galaxySize * 0.35
      );
      neb2.addColorStop(0, 'rgba(229, 196, 120, 0.10)');
      neb2.addColorStop(0.55, 'rgba(255, 107, 53, 0.05)');
      neb2.addColorStop(1, 'rgba(18, 17, 16, 0)');
      octx.fillStyle = neb2;
      octx.fillRect(0, 0, galaxySize, galaxySize);

      // 1,500 log-spiral galaxy additive particles in cream, orange, ember, and sand
      octx.save();
      octx.globalCompositeOperation = 'lighter';
      const galaxyPalette = ['#EEE7D7', '#FF6B35', '#C93200', '#E5C478', '#FFB88A'];
      const arms = 2;
      const count = 1500;
      for (let i = 0; i < count; i++) {
        // Deterministic pseudo-random spread for crisp reproducible spiral arms
        const seedA = Math.sin(i * 12.9898) * 43758.5453;
        const r1 = seedA - Math.floor(seedA);
        const seedB = Math.sin(i * 78.233) * 24634.6345;
        const r2 = seedB - Math.floor(seedB);

        const arm = i % arms;
        const normR = Math.pow(r1, 0.78);
        const radius = normR * galaxySize * 0.43;
        const theta = normR * 5.2 + arm * Math.PI + (r2 - 0.5) * (0.55 + normR * 0.85);
        const px = cx + Math.cos(theta) * radius;
        const py = cy + Math.sin(theta) * radius * 0.84;

        const alpha = (1 - normR * 0.72) * (0.16 + r2 * 0.45);
        const radiusDot = 0.7 + (1 - normR) * 1.45;
        octx.fillStyle = galaxyPalette[i % galaxyPalette.length];
        octx.globalAlpha = alpha;
        octx.beginPath();
        octx.arc(px, py, radiusDot, 0, Math.PI * 2);
        octx.fill();
      }
      octx.restore();
    }

    // 2. Seed 3 depth layers of stars (far=0, mid=1, near=2)
    const stars = Array.from({ length: activeStarsTarget }, (_, i) => {
      const layer = i % 10 < 5 ? 0 : i % 10 < 8 ? 1 : 2;
      const s1 = Math.sin((i + 1) * 91.37) * 10000;
      const frac1 = s1 - Math.floor(s1);
      const s2 = Math.sin((i + 7) * 43.13) * 10000;
      const frac2 = s2 - Math.floor(s2);
      const layerSpeed = layer === 0 ? 1.4 : layer === 1 ? 3.8 : 7.6;
      return {
        layer,
        angle: (i / activeStarsTarget) * Math.PI * 2 + frac1 * 0.42,
        dist: 12 + frac2 * maxRadius * 0.92,
        baseSpeed: layerSpeed + frac1 * (layer + 1) * 1.4,
        size: layer === 0 ? 0.8 : layer === 1 ? 1.3 : 2.1,
        color:
          i % 7 === 0
            ? '#FF6B35'
            : i % 11 === 0
              ? '#E5C478'
              : i % 13 === 0
                ? '#C93200'
                : '#EEE7D7',
      };
    });

    // Pointer vanishing-point steering on desktop; fixed to origin on touch (§R8-5.3)
    const pointerOffset = { x: 0, y: 0, targetX: 0, targetY: 0 };
    const handlePointerMove = (e) => {
      if (isTouch) return;
      const nx = (e.clientX / Math.max(1, vw) - 0.5) * 2;
      const ny = (e.clientY / Math.max(1, vh) - 0.5) * 2;
      pointerOffset.targetX = nx * 56;
      pointerOffset.targetY = ny * 40;
    };
    if (!isTouch) {
      window.addEventListener('pointermove', handlePointerMove, { passive: true });
    }

    // Performance & Adaptive Scaler tracking over first 12 frames (§Z4 / R8-6)
    const frameTimes = [];
    let scalerApplied = false;
    let rafId = 0;
    let lastFrameTs = performance.now();
    const startTime = performance.now();

    const syncDomLayers = (tMs, vpX, vpY) => {
      const p = Math.min(1, tMs / TOTAL_MS);

      // Clip iris reveal / collapse synced with direction
      if (irisRef.current) {
        if (!isReverse) {
          if (tMs < 350) {
            const pct = (tMs / 350) * 18;
            irisRef.current.style.clipPath = `circle(${pct.toFixed(1)}% at ${origin.x}px ${origin.y}px)`;
            irisRef.current.style.opacity = String(Math.min(1, tMs / 160));
          } else if (tMs < 1720) {
            const k = (tMs - 350) / 1370;
            const eased = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
            const pct = 18 + eased * 135;
            irisRef.current.style.clipPath = `circle(${pct.toFixed(1)}% at ${origin.x}px ${origin.y}px)`;
            irisRef.current.style.opacity = '1';
          } else {
            const fade = Math.max(0, 1 - (tMs - 1720) / 520);
            irisRef.current.style.clipPath = `circle(155% at ${origin.x}px ${origin.y}px)`;
            irisRef.current.style.opacity = fade.toFixed(3);
          }
        } else {
          // Return (dev -> design): expands quickly cleanly, then collapses dark galaxy into origin ring while unfolding paper
          if (tMs < 420) {
            irisRef.current.style.clipPath = `circle(155% at ${origin.x}px ${origin.y}px)`;
            irisRef.current.style.opacity = String(Math.min(1, tMs / 180));
          } else if (tMs < 1800) {
            irisRef.current.style.clipPath = `circle(155% at ${origin.x}px ${origin.y}px)`;
            irisRef.current.style.opacity = '1';
          } else {
            const k = Math.min(1, (tMs - 1800) / 560);
            const pct = Math.max(0, (1 - k) * 155);
            irisRef.current.style.clipPath = `circle(${pct.toFixed(1)}% at ${origin.x}px ${origin.y}px)`;
            irisRef.current.style.opacity = String(Math.max(0.1, 1 - k * 0.85));
          }
        }
      }

      // 3 counter-rotating portal rim rings + CMYK rim edges (0.35s -> 1.95s)
      const rimVisible = tMs >= 260 && tMs <= 2150;
      const rimBaseRadius = !isReverse
        ? tMs < 900
          ? 28 + ((tMs - 260) / 640) * Math.min(vw, vh) * 0.32
          : tMs < 1650
            ? Math.min(vw, vh) * (0.34 + ((tMs - 900) / 750) * 0.24)
            : Math.min(vw, vh) * Math.max(0.05, 0.58 - ((tMs - 1650) / 480) * 0.54)
        : Math.min(vw, vh) * Math.max(0.06, 0.55 * (1 - Math.pow(p, 1.35)));
      const rimOpacity = rimVisible
        ? Math.min(1, (tMs - 260) / 220) * (tMs > 1750 ? Math.max(0, 1 - (tMs - 1750) / 380) : 1)
        : 0;

      const updateRing = (el, scaleMult, deg) => {
        if (!el) return;
        const size = Math.max(48, Math.round(rimBaseRadius * 2 * scaleMult));
        el.style.width = `${size}px`;
        el.style.height = `${size}px`;
        el.style.left = `${vpX}px`;
        el.style.top = `${vpY}px`;
        el.style.opacity = rimOpacity.toFixed(3);
        el.style.transform = `translate(-50%, -50%) rotate(${deg.toFixed(1)}deg)`;
      };

      updateRing(ringOuterRef.current, 1.12, (isReverse ? -1 : 1) * p * 185);
      updateRing(ringMidRef.current, 0.98, (isReverse ? 1 : -1) * p * 260);
      updateRing(ringInnerRef.current, 0.84, (isReverse ? -1 : 1) * p * 340);

      // Soft anamorphic lens flare + glints (0.40s -> 1.65s)
      if (flareRef.current) {
        let fOp = 0;
        if (tMs >= 380 && tMs <= 1650) {
          fOp = tMs < 820 ? (tMs - 380) / 440 : Math.max(0, 1 - (tMs - 820) / 830);
        }
        flareRef.current.style.opacity = (fOp * 0.92).toFixed(3);
        flareRef.current.style.left = `${vpX}px`;
        flareRef.current.style.top = `${vpY}px`;
        flareRef.current.style.transform = `translate(-50%, -50%) scaleX(${(0.75 + p * 0.65).toFixed(2)})`;
      }

      // Single gentle warm radial flash pulse (1.60s -> 1.92s)
      if (flashRef.current) {
        let flashOp = 0;
        if (tMs >= 1580 && tMs <= 1940) {
          const ft = (tMs - 1580) / 360;
          flashOp = Math.sin(ft * Math.PI) * 0.72;
        }
        flashRef.current.style.opacity = flashOp.toFixed(3);
      }

      // Settling ember dust overlay (1.95s -> 2.40s)
      if (dustRef.current) {
        let dustOp = 0;
        if (tMs >= 1900 && tMs <= 2400) {
          dustOp = Math.sin(((tMs - 1900) / 500) * Math.PI) * 0.45;
        }
        dustRef.current.style.opacity = dustOp.toFixed(3);
      }
    };

    const draw = (now) => {
      const frameDelta = now - lastFrameTs;
      lastFrameTs = now;

      if (!isDebug && frameDelta > 0 && frameDelta < 1000) {
        frameTimes.push(frameDelta);
        if (!scalerApplied && frameTimes.length >= 4) {
          const sample = frameTimes.slice(0, Math.min(12, frameTimes.length));
          const avgSample = sample.reduce((a, b) => a + b, 0) / sample.length;
          if (avgSample > 24) {
            activeStarsTarget = Math.max(120, Math.round(activeStarsTarget * 0.45));
            scalerApplied = true;
          }
        }
        if (typeof window !== 'undefined') {
          const avgAll = frameTimes.reduce((a, b) => a + b, 0) / frameTimes.length;
          window.__PORTAL_PERF__ = {
            frames: frameTimes.length,
            avgFrameMs: Number(avgAll.toFixed(2)),
            worstFrameMs: Number(Math.max(...frameTimes).toFixed(2)),
            avgFirst12Ms:
              frameTimes.length >= 4
                ? Number((frameTimes.slice(0, Math.min(12, frameTimes.length)).reduce((a, b) => a + b, 0) / Math.min(12, frameTimes.length)).toFixed(2))
                : null,
            activeStarsTarget,
            scalerTriggered: scalerApplied,
          };
        }
      }

      const elapsed = isDebug ? debugTimeMs : Math.min(TOTAL_MS, now - startTime);
      const p = elapsed / TOTAL_MS;

      // Smooth pointer steering interpolation
      pointerOffset.x += (pointerOffset.targetX - pointerOffset.x) * (isDebug ? 1 : 0.14);
      pointerOffset.y += (pointerOffset.targetY - pointerOffset.y) * (isDebug ? 1 : 0.14);

      const centerBlend = Math.min(1, Math.max(0, (elapsed - 320) / 680));
      const baseX = origin.x + (vw * 0.5 - origin.x) * centerBlend;
      const baseY = origin.y + (vh * 0.5 - origin.y) * centerBlend;
      const vpX = baseX + pointerOffset.x * centerBlend;
      const vpY = baseY + pointerOffset.y * centerBlend;

      // Speed profile: anticipation slow -> open accelerate -> 0.90-1.60s peak warp -> decelerate to points
      let warpMult = 0.25;
      if (elapsed >= 350 && elapsed < 900) {
        warpMult = 0.45 + ((elapsed - 350) / 550) * 1.4;
      } else if (elapsed >= 900 && elapsed < 1600) {
        const wt = (elapsed - 900) / 700;
        warpMult = 1.85 + Math.sin(wt * Math.PI) * 3.1;
      } else if (elapsed >= 1600 && elapsed < 2000) {
        warpMult = Math.max(0.15, 1.85 * (1 - (elapsed - 1600) / 400));
      } else if (elapsed >= 2000) {
        warpMult = 0.08;
      }

      // Slight camera roll (up to 3.6 deg during peak warp)
      const camRollDeg =
        elapsed >= 850 && elapsed <= 1750
          ? Math.sin(((elapsed - 850) / 900) * Math.PI) * (isReverse ? -3.5 : 3.5)
          : 0;

      // Clear deep ink space
      ctx.fillStyle = isReverse && elapsed > 1850 ? '#EEE7D7' : '#121110';
      ctx.fillRect(0, 0, vw, vh);

      ctx.save();
      ctx.translate(vpX, vpY);
      ctx.rotate((camRollDeg * Math.PI) / 180);

      // Blit pre-rendered spiral galaxy + nebula with gentle rotation (§Z4)
      if (offscreen) {
        const galAlpha = elapsed < 280 ? elapsed / 280 : elapsed > 1750 ? Math.max(0, 1 - (elapsed - 1750) / 450) : 1;
        const galScale = 0.72 + p * 0.42;
        ctx.save();
        ctx.globalAlpha = galAlpha * 0.95;
        ctx.rotate((isReverse ? -1 : 1) * elapsed * 0.00028);
        const drawSize = galaxyDisplaySize * galScale;
        ctx.drawImage(offscreen, -drawSize / 2, -drawSize / 2, drawSize, drawSize);
        ctx.restore();
      }

      // Draw 3 depth layers of stars + motion-blur trails proportional to velocity
      const limit = Math.min(activeStarsTarget, stars.length);
      for (let i = 0; i < limit; i++) {
        const s = stars[i];
        const stepSpeed = s.baseSpeed * warpMult;
        let dist = s.dist;
        if (isDebug) {
          dist = isReverse
            ? Math.max(12, s.dist - stepSpeed * (elapsed / 28))
            : (s.dist + stepSpeed * (elapsed / 28)) % maxRadius;
        } else {
          if (isReverse) {
            s.dist -= stepSpeed;
            if (s.dist < 10) s.dist = maxRadius * 0.92;
          } else {
            s.dist += stepSpeed;
            if (s.dist > maxRadius) s.dist = 10 + (i % 25);
          }
          dist = s.dist;
        }

        const cosA = Math.cos(s.angle);
        const sinA = Math.sin(s.angle);
        const x1 = cosA * dist;
        const y1 = sinA * dist;
        const trail = elapsed >= 2000 ? 1.5 : Math.min(48, 2 + stepSpeed * 3.8);
        const tailDist = isReverse ? dist + trail : Math.max(0, dist - trail);
        const x0 = cosA * tailDist;
        const y0 = sinA * tailDist;

        const coreFade = Math.min(1, dist / 34);
        ctx.strokeStyle = s.color;
        ctx.globalAlpha = (s.layer === 0 ? 0.42 : s.layer === 1 ? 0.72 : 0.95) * coreFade;
        ctx.lineWidth = s.size;
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.stroke();
      }

      // Subtle peripheral speed-line burst during peak warp (0.90s -> 1.60s)
      if (elapsed >= 900 && elapsed <= 1600) {
        const st = Math.sin(((elapsed - 900) / 700) * Math.PI);
        ctx.globalAlpha = st * 0.24;
        ctx.strokeStyle = '#FF6B35';
        ctx.lineWidth = 1;
        for (let b = 0; b < 24; b++) {
          const ang = (b / 24) * Math.PI * 2 + p * 0.5;
          const rStart = Math.min(vw, vh) * 0.32;
          const rEnd = maxRadius * 0.95;
          ctx.beginPath();
          ctx.moveTo(Math.cos(ang) * rStart, Math.sin(ang) * rStart);
          ctx.lineTo(Math.cos(ang) * rEnd, Math.sin(ang) * rEnd);
          ctx.stroke();
        }
      }

      ctx.restore();
      ctx.globalAlpha = 1;

      syncDomLayers(elapsed, vpX, vpY);
      if (isDebug) setElapsedUi(elapsed);

      if (!isDebug && elapsed < TOTAL_MS) {
        rafId = requestAnimationFrame(draw);
      }
    };

    if (isDebug) {
      draw(performance.now());
      return () => {
        if (!isTouch) window.removeEventListener('pointermove', handlePointerMove);
        ctx.clearRect(0, 0, vw, vh);
      };
    }

    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      if (!isTouch) window.removeEventListener('pointermove', handlePointerMove);
      ctx.clearRect(0, 0, vw, vh);
    };
  }, [direction, origin.x, origin.y, reducedMotion, isDebug, debugTimeMs, isReverse]);

  if (reducedMotion) {
    return (
      <div
        data-testid="portal-overlay"
        data-portal-direction={direction}
        data-portal-stage="reduced"
        onClick={onSkip}
        className="fixed inset-0 z-[10500] bg-[#121110]/90 animate-[fadeIn_0.2s_ease-out] cursor-pointer"
        aria-hidden="true"
      />
    );
  }

  // Generate 24 vernier tick angles for middle SVG ring
  const ticks = Array.from({ length: 24 }, (_, idx) => idx * 15);

  return (
    <div
      ref={irisRef}
      data-testid="portal-overlay"
      data-portal-direction={direction}
      data-portal-time={Math.round(elapsedUi)}
      onClick={onSkip}
      className="fixed inset-0 z-[10500] bg-[#121110] cursor-pointer overflow-hidden select-none"
      title="Click or press Esc to skip transition"
      aria-hidden="true"
    >
      {/* Single active starfield & galaxy blit canvas */}
      <canvas ref={canvasRef} className="block w-full h-full relative z-10" />

      {/* Counter-rotating Ring 1 (Outer Dashed Orbit + CMYK chromatic rim offset) */}
      <div
        ref={ringOuterRef}
        className="fixed rounded-full pointer-events-none z-20 opacity-0"
        style={{
          border: '1.5px dashed rgba(238, 231, 215, 0.52)',
          boxShadow:
            '-2.5px 0 0 rgba(0, 255, 255, 0.55), 2.5px 0 0 rgba(255, 0, 128, 0.55), 0 2px 0 rgba(255, 238, 0, 0.45)',
        }}
      />

      {/* Counter-rotating Ring 2 (Middle Registration Tick Vernier Ring) */}
      <div ref={ringMidRef} className="fixed rounded-full pointer-events-none z-20 opacity-0">
        <svg viewBox="0 0 200 200" className="w-full h-full overflow-visible">
          <circle cx="100" cy="100" r="96" fill="none" stroke="rgba(255,107,53,0.68)" strokeWidth="1" />
          {ticks.map((deg, i) => {
            const major = i % 3 === 0;
            const r1 = major ? 88 : 92;
            const r2 = major ? 102 : 99;
            const rad = (deg * Math.PI) / 180;
            return (
              <line
                key={deg}
                x1={(100 + Math.cos(rad) * r1).toFixed(1)}
                y1={(100 + Math.sin(rad) * r1).toFixed(1)}
                x2={(100 + Math.cos(rad) * r2).toFixed(1)}
                y2={(100 + Math.sin(rad) * r2).toFixed(1)}
                stroke={major ? '#FF6B35' : 'rgba(238,231,215,0.6)'}
                strokeWidth={major ? '1.5' : '0.9'}
              />
            );
          })}
        </svg>
      </div>

      {/* Counter-rotating Ring 3 (Inner Precision Orbit + CMYK rim) */}
      <div
        ref={ringInnerRef}
        className="fixed rounded-full pointer-events-none z-20 opacity-0"
        style={{
          border: '1px solid rgba(255, 107, 53, 0.78)',
          boxShadow:
            '-1.5px 0 0 rgba(0, 255, 255, 0.45), 1.5px 0 0 rgba(255, 0, 128, 0.45), 0 0 22px rgba(255, 107, 53, 0.25)',
        }}
      />

      {/* Anamorphic lens flare (replaces old flat 1px horizontal line cleanly) */}
      <div
        ref={flareRef}
        className="fixed pointer-events-none z-30 opacity-0 w-[68vw] max-w-[900px] h-16 flex items-center justify-center"
      >
        <div
          className="w-full h-3 rounded-full blur-[5px]"
          style={{
            background:
              'linear-gradient(90deg, rgba(255,107,53,0) 0%, rgba(255,107,53,0.45) 32%, rgba(238,231,215,0.92) 50%, rgba(255,107,53,0.45) 68%, rgba(255,107,53,0) 100%)',
          }}
        />
        <div
          className="absolute w-24 h-24 rounded-full blur-md"
          style={{
            background: 'radial-gradient(circle, rgba(238,231,215,0.55) 0%, rgba(255,107,53,0.22) 45%, transparent 72%)',
          }}
        />
      </div>

      {/* Single soft warm flash & bloom pulse (1.60s -> 1.94s, arrival beat) */}
      <div
        ref={flashRef}
        className="fixed inset-0 pointer-events-none z-30 opacity-0"
        style={{
          background:
            direction === 'to-dev'
              ? 'radial-gradient(circle at center, rgba(238, 231, 215, 0.85) 0%, rgba(255, 107, 53, 0.35) 38%, rgba(18, 17, 16, 0) 78%)'
              : 'radial-gradient(circle at center, rgba(238, 231, 215, 0.92) 0%, rgba(255, 79, 18, 0.24) 48%, rgba(238, 231, 215, 0) 82%)',
        }}
      />

      {/* Leftover dust drift settle overlay (1.9s -> 2.4s) */}
      <div
        ref={dustRef}
        className="fixed inset-0 pointer-events-none z-30 opacity-0"
        style={{
          background:
            'radial-gradient(circle at 30% 40%, rgba(255, 107, 53, 0.14) 0%, transparent 40%), radial-gradient(circle at 72% 62%, rgba(229, 196, 120, 0.12) 0%, transparent 45%)',
        }}
      />

      {/* Vignette edge framing */}
      <div
        className="fixed inset-0 pointer-events-none z-20"
        style={{
          background: 'radial-gradient(circle at center, transparent 48%, rgba(10, 9, 8, 0.78) 100%)',
        }}
      />

      {/* Bottom scrim + Centered AA caption above all canvas/ring/flash effects (§R8-5.2) */}
      <div
        className="fixed inset-x-0 bottom-0 h-28 pointer-events-none z-40"
        style={{
          background: 'linear-gradient(to top, rgba(18, 17, 16, 0.88) 0%, rgba(18, 17, 16, 0) 100%)',
        }}
      />
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 pointer-events-none flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-[#121110]/92 border border-[#EEE7D7]/30 text-xs font-mono text-[#EEE7D7] shadow-lg whitespace-nowrap">
        <span>{direction === 'to-dev' ? 'Switching to the dev side' : 'Switching to the design side'}</span>
        <span className="opacity-50" aria-hidden="true">·</span>
        <span className="text-[#FF7849] font-semibold">Esc to skip</span>
      </div>
    </div>
  );
}
