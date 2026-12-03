import React, { useState, useEffect } from 'react';
import { subscribeTools, getToolState } from '../../data/toolsStore';

/**
 * Diagnostic Grid Overlay (§R4-3)
 * - Controlled via toolsStore and synchronized with 'G' key shortcut.
 * - Subscribes to custom columns (4, 6, 8, 12), opacity, and optional 8px baseline rows.
 * - Fits exactly within max-w-[1920px] mx-auto with px-4 md:px-8, matching site container tokens.
 */
export default function GridOverlay() {
  const [toolState, setToolState] = useState(getToolState);

  useEffect(() => {
    return subscribeTools(setToolState);
  }, []);

  const { gridState } = toolState;
  if (!gridState.enabled) return null;

  const cols = gridState.columns || 12;
  const opacityVal = (gridState.opacity || 10) / 100;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-[9970] select-none"
    >
      {/* 8px Baseline Rows if enabled */}
      {gridState.baseline && (
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `linear-gradient(to bottom, rgba(255, 79, 18, 0.08) 1px, transparent 1px)`,
            backgroundSize: '100% 8px',
          }}
        />
      )}

      {/* Main Column Grid */}
      <div className="max-w-[1920px] mx-auto px-4 md:px-8 h-full">
        <div
          className="grid h-full"
          style={{
            gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
            gap: '1rem',
          }}
        >
          {Array.from({ length: cols }).map((_, i) => (
            <div
              key={i}
              className="h-full border-x border-[var(--color-signal)] relative transition-opacity"
              style={{
                backgroundColor: `rgba(255, 79, 18, ${opacityVal})`,
                borderColor: `rgba(255, 79, 18, ${Math.min(0.5, opacityVal * 2.5)})`,
              }}
            >
              <span className="absolute top-2 left-1.5 font-mono text-[9px] text-[var(--color-signal)] font-bold opacity-80">
                {String(i + 1).padStart(2, '0')}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Floating Indicator */}
      <div className="fixed bottom-3 right-4 bg-[#121110] text-white border border-[var(--color-signal)] font-mono text-[10px] px-2.5 py-1 tracking-widest uppercase flex items-center gap-2 shadow-xl">
        <span className="w-1.5 h-1.5 bg-[var(--color-signal)] rounded-full animate-ping" />
        <span>GRID ON ({cols} COL · G)</span>
      </div>
    </div>
  );
}
