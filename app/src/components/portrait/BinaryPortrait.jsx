import React, { useEffect, useRef, useState, useCallback } from 'react';

/**
 * 8-bit ASCII Binary of "SARVESH DABKE"
 * Repeats across the matrix in natural reading order
 */
const BINARY_STRING = 'SARVESH DABKE'
  .split('')
  .map((char) => char.charCodeAt(0).toString(2).padStart(8, '0'))
  .join('');

/**
 * BinaryPortrait: High-performance deterministic canvas portrait (§T4, §T7, §W3)
 * - Face rendered purely from 0 and 1 glyphs encoding "SARVESH DABKE"
 * - High fidelity: Floyd-Steinberg / Atkinson dithered bitmap sampling
 *   where 0 and 1 glyphs directly represent the image structure and likeness
 * - Crops: 'face' (tighter crop on Home teaser) and 'full' (About page)
 * - Interactive printer's loupe reveals the real photograph on pointer hover/roam
 * - Hold to develop full photograph
 * - Accessible toggle, keyboard arrow navigation, and reduced-motion fallback
 */
export default function BinaryPortrait({
  size = 'large', // 'large' (About page) or 'compact' (Home teaser)
  crop = null, // 'full' | 'face' (defaults to 'face' for compact, 'full' for large)
  interactive = true, // Enables pointer loupe and hold interaction
  className = '',
}) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);

  const effectiveCrop = crop || (size === 'compact' ? 'face' : 'full');
  const isCompact = size === 'compact';

  // Interaction & UI State
  const [mode, setMode] = useState('binary'); // 'binary' | 'photo'
  const [hintVisible, setHintVisible] = useState(true);
  const [isHolding, setIsHolding] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isTouchDevice, setIsTouchDevice] = useState(false);

  useEffect(() => {
    try {
      setIsTouchDevice(window.matchMedia('(pointer: coarse)').matches);
    } catch (e) {}
  }, []);

  // Animation & Rendering refs
  const stateRef = useRef({
    width: 0,
    height: 0,
    dpr: 1,
    img: null,
    digitCanvas: null,
    isLoaded: false,
    pointer: { x: -500, y: -500, targetX: -500, targetY: -500 },
    radius: 0,
    targetRadius: 0,
    holdProgress: 0,
    isPointerInside: false,
    autoTeachingDone: false,
    animating: false,
  });

  // Check prefers-reduced-motion
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const handler = (e) => setReducedMotion(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  // Pre-render the full digit matrix once into an offscreen canvas using Floyd-Steinberg dithering
  const renderDigitLayer = useCallback((sourceImg, w, h, dpr) => {
    const offscreen = document.createElement('canvas');
    offscreen.width = w * dpr;
    offscreen.height = h * dpr;
    const ctx = offscreen.getContext('2d', { alpha: true });
    ctx.scale(dpr, dpr);

    // Grid resolution: minimum 60 cols for large (~500px), minimum 45 cols for compact (~320px)
    // Cell size roughly 4.8px to 6.5px
    const targetCols = isCompact ? 54 : 88;
    const cellSize = w / targetCols;
    const cols = Math.floor(w / cellSize);
    const rows = Math.floor(h / cellSize);

    // Sample source image onto grid resolution
    const sampleCanvas = document.createElement('canvas');
    sampleCanvas.width = cols;
    sampleCanvas.height = rows;
    const sCtx = sampleCanvas.getContext('2d');
    sCtx.drawImage(sourceImg, 0, 0, cols, rows);
    const imgData = sCtx.getImageData(0, 0, cols, rows).data;

    // Build luminance & alpha 2D float arrays for error-diffusion dithering
    const lum = new Float32Array(cols * rows);
    const alphaArr = new Float32Array(cols * rows);

    for (let i = 0; i < cols * rows; i++) {
      const idx = i * 4;
      alphaArr[i] = imgData[idx + 3] / 255;
      if (alphaArr[i] < 0.12) {
        lum[i] = 1.0; // Background paper
      } else {
        const r = imgData[idx];
        const g = imgData[idx + 1];
        const b = imgData[idx + 2];
        // Standard perceived luminance
        let l = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
        // Mild S-curve to heighten face contours (jaw, smile, eyes, glasses)
        l = Math.pow(l, 1.15);
        lum[i] = l;
      }
    }

    // 1-bit Floyd-Steinberg error diffusion dither
    // Quantization threshold 0.52 (slightly favors darker detail for crisp glasses & pupils)
    const dithered = new Uint8Array(cols * rows);
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const idx = y * cols + x;
        if (alphaArr[idx] < 0.12) {
          dithered[idx] = 0; // No digit in background
          continue;
        }

        const oldVal = lum[idx];
        const newVal = oldVal < 0.52 ? 0 : 1; // 0 = dark (foreground digit), 1 = light
        dithered[idx] = newVal === 0 ? 1 : 0; // 1 = draw digit, 0 = negative space

        const err = oldVal - (newVal === 0 ? 0.0 : 1.0);

        if (x + 1 < cols) lum[idx + 1] += err * (7 / 16);
        if (y + 1 < rows) {
          if (x - 1 >= 0) lum[(y + 1) * cols + (x - 1)] += err * (3 / 16);
          lum[(y + 1) * cols + x] += err * (5 / 16);
          if (x + 1 < cols) lum[(y + 1) * cols + (x + 1)] += err * (1 / 16);
        }
      }
    }

    // Render binary digits onto the offscreen canvas in batched passes (single font parse per pass)
    const totalCells = rows * cols;
    const chars = new Array(totalCells);
    let binaryIndex = 0;
    for (let i = 0; i < totalCells; i++) {
      if (alphaArr[i] < 0.12) continue;
      chars[i] = BINARY_STRING[binaryIndex % BINARY_STRING.length];
      binaryIndex++;
    }

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Pass 1: Highlight / halftone texture digits
    ctx.font = `400 ${cellSize * 0.72}px "JetBrains Mono", monospace`;
    ctx.fillStyle = '#121110';
    for (let r = 0; r < rows; r++) {
      const y = r * cellSize + cellSize / 2;
      for (let c = 0; c < cols; c++) {
        const idx = r * cols + c;
        const alpha = alphaArr[idx];
        if (alpha <= 0.4 || dithered[idx] === 1) continue;
        ctx.globalAlpha = 0.18 * alpha;
        ctx.fillText(chars[idx], c * cellSize + cellSize / 2, y);
      }
    }

    // Pass 2 & 3: Dense feature ink digits (#121110) then signal highlights (#C93200)
    ctx.font = `700 ${cellSize * 0.95}px "JetBrains Mono", monospace`;
    ctx.fillStyle = '#121110';
    const orangeDigits = [];
    for (let r = 0; r < rows; r++) {
      const y = r * cellSize + cellSize / 2;
      const rowInGlassBand = r > rows * 0.28 && r < rows * 0.44;
      for (let c = 0; c < cols; c++) {
        const idx = r * cols + c;
        const alpha = alphaArr[idx];
        if (alpha < 0.12 || dithered[idx] !== 1) continue;
        const x = c * cellSize + cellSize / 2;
        if (rowInGlassBand && c > cols * 0.28 && c < cols * 0.72 && alpha > 0.8 && idx % 7 === 0) {
          orangeDigits.push([chars[idx], x, y, 0.9 * alpha]);
        } else {
          ctx.globalAlpha = 0.92 * alpha;
          ctx.fillText(chars[idx], x, y);
        }
      }
    }
    if (orangeDigits.length > 0) {
      ctx.fillStyle = '#C93200';
      for (let i = 0; i < orangeDigits.length; i++) {
        const [ch, x, y, a] = orangeDigits[i];
        ctx.globalAlpha = a;
        ctx.fillText(ch, x, y);
      }
    }
    ctx.globalAlpha = 1;

    return offscreen;
  }, [isCompact]);

  // Main canvas animation frame compositor
  const drawFrame = useCallback(() => {
    const s = stateRef.current;
    const canvas = canvasRef.current;
    if (!canvas || !s.isLoaded || !s.digitCanvas) return;

    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, s.width, s.height);

    // 1. Draw base pre-rendered binary digit layer
    ctx.drawImage(s.digitCanvas, 0, 0, s.width, s.height);

    // 2. If mode is full photo, draw full image and exit
    if (mode === 'photo') {
      ctx.drawImage(s.img, 0, 0, s.width, s.height);
      return;
    }

    // 3. Easing lerp for loupe pointer and radius
    s.pointer.x += (s.pointer.targetX - s.pointer.x) * 0.18;
    s.pointer.y += (s.pointer.targetY - s.pointer.y) * 0.18;

    // Handle "Hold to Develop" full expansion
    if (isHolding) {
      s.holdProgress = Math.min(1, s.holdProgress + 0.04);
    } else {
      s.holdProgress = Math.max(0, s.holdProgress - 0.05);
    }

    const baseRadius = Math.max(70, Math.min(s.width * 0.22, 140));
    const maxExpand = Math.max(s.width, s.height) * 1.2;
    const currentRadius = (baseRadius + (maxExpand - baseRadius) * s.holdProgress) * (s.targetRadius / baseRadius);
    s.radius += (currentRadius - s.radius) * 0.2;

    // 4. Render Loupe circular lens if visible
    if (s.radius > 2 && s.img) {
      ctx.save();

      // Circular clip mask for photograph lens
      ctx.beginPath();
      ctx.arc(s.pointer.x, s.pointer.y, s.radius, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();

      // Draw real photograph aligned 1:1
      ctx.drawImage(s.img, 0, 0, s.width, s.height);

      ctx.restore();

      // Draw loupe perimeter ring & printer crosshairs (only when not fully expanded)
      if (s.holdProgress < 0.95) {
        ctx.save();
        ctx.strokeStyle = '#121110';
        ctx.lineWidth = 1.5;

        // Circular boundary
        ctx.beginPath();
        ctx.arc(s.pointer.x, s.pointer.y, s.radius, 0, Math.PI * 2);
        ctx.stroke();

        // Crosshair registration ticks at 0°, 90°, 180°, 270°
        const tick = 8;
        const px = s.pointer.x;
        const py = s.pointer.y;
        const r = s.radius;

        ctx.strokeStyle = 'var(--color-signal, #C93200)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(px - r - tick, py);
        ctx.lineTo(px - r + 3, py);
        ctx.moveTo(px + r - 3, py);
        ctx.lineTo(px + r + tick, py);
        ctx.moveTo(px, py - r - tick);
        ctx.lineTo(px, py - r + 3);
        ctx.moveTo(px, py + r - 3);
        ctx.lineTo(px, py + r + tick);
        ctx.stroke();

        ctx.restore();
      }
    }

    // Continue animation loop if still lerping or pointer is roaming
    const distToTarget = Math.hypot(s.pointer.targetX - s.pointer.x, s.pointer.targetY - s.pointer.y);
    const radiusDiff = Math.abs(s.targetRadius - s.radius);

    if (distToTarget > 0.5 || radiusDiff > 0.5 || s.holdProgress > 0 || s.isPointerInside) {
      s.animating = true;
      requestAnimationFrame(drawFrame);
    } else {
      s.animating = false;
    }
  }, [mode, isHolding]);

  const requestDraw = useCallback(() => {
    if (!stateRef.current.animating) {
      stateRef.current.animating = true;
      requestAnimationFrame(drawFrame);
    }
  }, [drawFrame]);

  // Initialize canvas and load image based on effective crop
  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    let isCancelled = false;
    const img = new Image();
    // Use tight face crop for Home, full crop for About
    img.src = effectiveCrop === 'face' ? '/about/portrait-cutout-face.webp' : '/about/portrait-cutout.webp';

    img.onload = () => {
      if (isCancelled) return;
      const rect = container.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = Math.round(rect.width);
      const h = Math.round(rect.height || (w * 5) / 4);

      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;

      const ctx = canvas.getContext('2d');
      ctx.scale(dpr, dpr);

      const digitLayer = renderDigitLayer(img, w, h, dpr);

      stateRef.current = {
        ...stateRef.current,
        width: w,
        height: h,
        dpr,
        img,
        digitCanvas: digitLayer,
        isLoaded: true,
      };

      drawFrame();
    };

    return () => {
      isCancelled = true;
    };
  }, [effectiveCrop, renderDigitLayer, drawFrame]);

  // Automatic Loupe Teaching Pass when first visible
  useEffect(() => {
    const container = containerRef.current;
    if (!container || reducedMotion || !interactive) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        if (entry.isIntersecting && !stateRef.current.autoTeachingDone && stateRef.current.isLoaded) {
          stateRef.current.autoTeachingDone = true;

          const s = stateRef.current;
          const startX = s.width * 0.3;
          const endX = s.width * 0.7;
          const eyeY = s.height * 0.36;

          s.pointer.x = startX;
          s.pointer.y = eyeY;
          s.pointer.targetX = endX;
          s.pointer.targetY = eyeY;
          s.targetRadius = Math.max(70, Math.min(s.width * 0.22, 130));
          requestDraw();

          // Glides across face over 2.4s, then eases back out
          setTimeout(() => {
            if (!s.isPointerInside) {
              s.targetRadius = 0;
              requestDraw();
            }
          }, 2400);
        }
      },
      { threshold: 0.4 }
    );

    observer.observe(container);
    return () => observer.disconnect();
  }, [reducedMotion, interactive, requestDraw]);

  // Pointer Movement Handlers
  const handlePointerMove = (e) => {
    if (!interactive) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const s = stateRef.current;
    s.pointer.targetX = x;
    s.pointer.targetY = y;
    s.targetRadius = Math.max(70, Math.min(s.width * 0.22, 130));
    s.isPointerInside = true;

    if (!hasInteracted) {
      setHasInteracted(true);
      setHintVisible(false);
    }
    requestDraw();
  };

  const handlePointerLeave = () => {
    if (!interactive) return;
    const s = stateRef.current;
    s.isPointerInside = false;
    s.targetRadius = 0;
    setIsHolding(false);
    requestDraw();
  };

  // Keyboard navigation support
  const handleKeyDown = (e) => {
    const s = stateRef.current;
    const step = 24;

    if (e.key === 'ArrowRight') {
      s.pointer.targetX = Math.min(s.width - 40, s.pointer.targetX + step);
      s.targetRadius = Math.max(70, Math.min(s.width * 0.22, 130));
      requestDraw();
    } else if (e.key === 'ArrowLeft') {
      s.pointer.targetX = Math.max(40, s.pointer.targetX - step);
      s.targetRadius = Math.max(70, Math.min(s.width * 0.22, 130));
      requestDraw();
    } else if (e.key === 'ArrowDown') {
      s.pointer.targetY = Math.min(s.height - 40, s.pointer.targetY + step);
      s.targetRadius = Math.max(70, Math.min(s.width * 0.22, 130));
      requestDraw();
    } else if (e.key === 'ArrowUp') {
      s.pointer.targetY = Math.max(40, s.pointer.targetY - step);
      s.targetRadius = Math.max(70, Math.min(s.width * 0.22, 130));
      requestDraw();
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setMode((m) => (m === 'binary' ? 'photo' : 'binary'));
    } else if (e.key === 'Escape') {
      s.targetRadius = 0;
      requestDraw();
    }
  };

  const paperFallbackUrl = effectiveCrop === 'face' ? '/about/portrait-paper-face.webp' : '/about/portrait-paper.webp';

  return (
    <div className={`relative flex flex-col items-center select-none ${className}`}>
      {/* 4:5 Aspect Portrait Frame */}
      <div
        ref={containerRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onPointerDown={() => interactive && setIsHolding(true)}
        onPointerUp={() => interactive && setIsHolding(false)}
        onPointerCancel={() => interactive && setIsHolding(false)}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        onKeyDown={handleKeyDown}
        tabIndex={0}
        role="img"
        aria-label="Interactive binary-digit portrait of Sarvesh Dabke. Move pointer or press arrow keys to reveal the photograph through the loupe."
        className={`relative aspect-[4/5] w-full max-w-[540px] bg-[#EEE7D7] border border-[#121110]/30 shadow-2xl overflow-hidden focus:outline-none focus:ring-2 focus:ring-[var(--color-signal)] cursor-crosshair group touch-none ${
          isCompact ? 'max-w-[340px]' : ''
        }`}
      >
        <canvas ref={canvasRef} className="w-full h-full block" />

        {/* Static split view for prefers-reduced-motion */}
        {reducedMotion && mode === 'binary' && (
          <div className="absolute inset-0 pointer-events-none flex">
            <div className="w-1/2 h-full border-r border-[#121110]/30" />
            <div
              className="w-1/2 h-full bg-cover bg-center"
              style={{ backgroundImage: `url(${paperFallbackUrl})` }}
            />
          </div>
        )}

        {/* Decoding Plate Header Badge (§W3 Truthful Wording) */}
        <div className="absolute top-3 left-3 z-30 text-[11px] bg-[#EEE7D7]/90 px-2 py-0.5 border border-[#121110]/20 flex items-center gap-1.5 font-medium">
          <span className="w-1.5 h-1.5 bg-[var(--color-signal)]" />
          <span>Self-portrait in 0s and 1s</span>
        </div>

        {/* Hold Progress Bar */}
        {isHolding && (
          <div className="absolute bottom-0 left-0 w-full h-1 bg-black/20 z-30">
            <div
              className="h-full bg-[var(--color-signal)] transition-all duration-75"
              style={{ width: `${stateRef.current.holdProgress * 100}%` }}
            />
          </div>
        )}
      </div>

      {/* Discoverability Hint & Accessible Toggle Bar (§W3 Home & About Parity) */}
      <div className={`w-full ${isCompact ? 'max-w-[340px]' : 'max-w-[540px]'} mt-3.5 flex items-center justify-between text-xs text-[#121110]/80`}>
        <div>
          {hintVisible ? (
            <span className="text-[var(--color-signal)] font-semibold">
              • {isTouchDevice ? 'Touch & drag over face' : 'Move pointer over face (hold to develop)'}
            </span>
          ) : (
            <span className="opacity-75">Self-portrait in 0s and 1s</span>
          )}
        </div>

        <button
          onClick={() => setMode((m) => (m === 'binary' ? 'photo' : 'binary'))}
          className="px-3 py-1 border border-[#121110]/30 hover:border-[var(--color-signal)] hover:text-[var(--color-signal)] transition-colors font-semibold text-xs"
          aria-pressed={mode === 'photo'}
        >
          {mode === 'binary' ? 'Show photo' : 'Show code'}
        </button>
      </div>
    </div>
  );
}
