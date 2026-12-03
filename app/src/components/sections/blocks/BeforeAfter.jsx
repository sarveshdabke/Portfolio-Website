import React, { useState, useRef } from 'react';
import CropMarks from '../../ui/CropMarks';

/**
 * Before / After Interactive Drag Comparison Slider
 * Works with mouse, touch, and keyboard arrow keys.
 */
export default function BeforeAfter({
  beforeSrc,
  afterSrc,
  beforeLabel = 'Original / Legacy',
  afterLabel = 'New Bio-Geometric System',
  aspectRatio = 16 / 9,
}) {
  const [sliderPos, setSliderPos] = useState(50);
  const containerRef = useRef(null);

  const handleMove = (clientX) => {
    if (!containerRef.current) return;
    const { left, width } = containerRef.current.getBoundingClientRect();
    const pos = ((clientX - left) / width) * 100;
    setSliderPos(Math.min(100, Math.max(0, pos)));
  };

  const onMouseMove = (e) => {
    if (e.buttons === 1) handleMove(e.clientX);
  };

  const onTouchMove = (e) => {
    if (e.touches[0]) handleMove(e.touches[0].clientX);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowLeft') setSliderPos((p) => Math.max(0, p - 5));
    if (e.key === 'ArrowRight') setSliderPos((p) => Math.min(100, p + 5));
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={onMouseMove}
      onTouchMove={onTouchMove}
      onKeyDown={handleKeyDown}
      tabIndex={0}
      role="slider"
      aria-label="Before and after logo redesign comparison slider"
      aria-valuenow={Math.round(sliderPos)}
      aria-valuemin={0}
      aria-valuemax={100}
      data-cursor="Drag"
      className="relative select-none overflow-hidden border border-[var(--color-hairline)] focus:outline-none focus:ring-2 focus:ring-[var(--color-signal)] cursor-ew-resize group"
      style={{ aspectRatio }}
    >
      <CropMarks size={14} className="absolute inset-2 z-30" />

      {/* After Image (Full background) */}
      <img
        src={afterSrc}
        alt={afterLabel}
        className="absolute inset-0 w-full h-full object-contain pointer-events-none select-none"
      />
      <div className="absolute top-4 right-4 z-20 font-mono text-xs uppercase px-2 py-1 bg-black/60 text-white tracking-wider backdrop-blur-sm">
        {afterLabel}
      </div>

      {/* Before Image (Clipped overlay via clip-path to maintain exact 1:1 geometry) */}
      <div
        className="absolute inset-0 overflow-hidden"
        style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
      >
        <img
          src={beforeSrc}
          alt={beforeLabel}
          className="absolute inset-0 w-full h-full object-contain pointer-events-none select-none"
        />
        <div className="absolute top-4 left-4 z-20 font-mono text-xs uppercase px-2 py-1 bg-black/60 text-white tracking-wider backdrop-blur-sm">
          {beforeLabel}
        </div>
      </div>

      {/* Divider Hairline & Crosshair Handle */}
      <div
        className="absolute top-0 bottom-0 w-[2px] bg-[var(--color-signal)] z-30"
        style={{ left: `${sliderPos}%` }}
      >
        <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-8 h-8 rounded-none border border-white bg-[var(--color-signal)] shadow-lg flex items-center justify-center text-white font-mono text-[10px]">
          ⇄
        </div>
      </div>
    </div>
  );
}
