import React, { useState } from 'react';

/**
 * 6 Original Custom SVG Design-Tool Glyphs (§T5)
 * Drawn on 24x24 grid, 2px stroke, square caps, print-shop crop/crosshair styling.
 * Completely original — no trademarked or proprietary vendor icons used.
 */
export const GLYPHS = {
  MOVE: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square" strokeLinejoin="miter">
      <path d="M4 4L11 20L14 13L21 10L4 4Z" />
      <line x1="14" y1="13" x2="20" y2="19" strokeWidth="2" />
    </svg>
  ),
  PEN: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square" strokeLinejoin="miter">
      <path d="M12 2L19 9L13 22L12 17L11 22L5 9L12 2Z" />
      <circle cx="12" cy="11" r="1.5" fill="currentColor" />
      <line x1="12" y1="12.5" x2="12" y2="17" strokeWidth="1.5" />
    </svg>
  ),
  TEXT: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square" strokeLinejoin="miter">
      <line x1="4" y1="5" x2="20" y2="5" strokeWidth="2.5" />
      <line x1="12" y1="5" x2="12" y2="19" strokeWidth="2.5" />
      <line x1="8" y1="19" x2="16" y2="19" strokeWidth="2.5" />
      <line x1="4" y1="5" x2="4" y2="8" strokeWidth="1.5" />
      <line x1="20" y1="5" x2="20" y2="8" strokeWidth="1.5" />
    </svg>
  ),
  CROP: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square" strokeLinejoin="miter">
      <path d="M6 2V18H22" strokeWidth="2" />
      <path d="M18 22V6H2" strokeWidth="2" />
      <line x1="6" y1="18" x2="18" y2="6" strokeWidth="1" strokeDasharray="2 2" />
    </svg>
  ),
  EYEDROPPER: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square" strokeLinejoin="miter">
      <path d="M14 4L18 8L16 10L12 6L14 4Z" />
      <path d="M12 6L6 12V16H10L16 10L12 6Z" />
      <path d="M6 16L3 19C2.5 19.5 2.5 20.5 3 21C3.5 21.5 4.5 21.5 5 21L8 18" />
    </svg>
  ),
  FRAME: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square" strokeLinejoin="miter">
      <rect x="5" y="5" width="14" height="14" strokeWidth="1.5" strokeDasharray="3 3" />
      <rect x="3" y="3" width="4" height="4" fill="currentColor" />
      <rect x="17" y="3" width="4" height="4" fill="currentColor" />
      <rect x="3" y="17" width="4" height="4" fill="currentColor" />
      <rect x="17" y="17" width="4" height="4" fill="currentColor" />
    </svg>
  ),
};

/**
 * Floating Tool Chip Component (§T5, §T6)
 * - 44x44 square with corner registration marks
 * - Floats with subtle sine drift & pointer parallax
 * - Eyedropper tool triggers native EyeDropper API (Chromium supported)
 */
export default function ToolGlyph({
  tool = 'MOVE', // 'MOVE' | 'PEN' | 'TEXT' | 'CROP' | 'EYEDROPPER' | 'FRAME'
  className = '',
  style = {},
  theme = 'light', // 'light' (on light paper) | 'dark' (on dark sections)
}) {
  const [copiedColor, setCopiedColor] = useState(null);
  const [isHovered, setIsHovered] = useState(false);

  const glyphIcon = GLYPHS[tool] || GLYPHS.MOVE;
  const isDark = theme === 'dark';

  const handleClick = async (e) => {
    if (tool === 'EYEDROPPER' && typeof window !== 'undefined' && 'EyeDropper' in window) {
      e.stopPropagation();
      try {
        const eyeDropper = new window.EyeDropper();
        const result = await eyeDropper.open();
        if (result?.sRGBHex) {
          await navigator.clipboard.writeText(result.sRGBHex);
          setCopiedColor(result.sRGBHex);
          setTimeout(() => setCopiedColor(null), 2500);
        }
      } catch (err) {
        // User cancelled picker or permission denied
      }
    }
  };

  return (
    <div
      onClick={handleClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`relative group w-11 h-11 flex items-center justify-center select-none transition-all duration-300 ${
        tool === 'EYEDROPPER' ? 'cursor-crosshair' : 'pointer-events-none'
      } ${
        isDark
          ? 'bg-[#121110] text-[#EEE7D7] border border-white/20'
          : 'bg-[#EEE7D7] text-[#121110] border border-[#121110]/20'
      } shadow-lg hover:scale-110 hover:-translate-y-1 ${className}`}
      style={style}
      aria-hidden="true"
    >
      {/* 4 Corner Registration Marks */}
      <span className="absolute top-0.5 left-0.5 w-1 h-1 border-t border-l border-current opacity-50" />
      <span className="absolute top-0.5 right-0.5 w-1 h-1 border-t border-r border-current opacity-50" />
      <span className="absolute bottom-0.5 left-0.5 w-1 h-1 border-b border-l border-current opacity-50" />
      <span className="absolute bottom-0.5 right-0.5 w-1 h-1 border-b border-r border-current opacity-50" />

      {/* Centered Glyph */}
      <div className="transition-transform duration-300 group-hover:rotate-6">
        {glyphIcon}
      </div>

      {/* Tooltip Label */}
      <div
        className={`absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-0.5 font-mono text-[9px] uppercase tracking-wider font-bold whitespace-nowrap shadow-md pointer-events-none transition-all duration-150 ${
          isHovered ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-1'
        } ${
          copiedColor
            ? 'bg-[var(--color-signal)] text-white'
            : isDark
            ? 'bg-white text-black'
            : 'bg-[#121110] text-white'
        }`}
      >
        {copiedColor ? `COPIED ${copiedColor}` : tool}
      </div>
    </div>
  );
}
