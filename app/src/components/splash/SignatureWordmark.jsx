import React, { useEffect, useRef } from 'react';
import SIGNATURE_SPEC from '../../assets/signature';

/**
 * Vector signature renderer built from build-time glyph contours (§Z2).
 * Supports 3 animation modes evaluated in R8-1:
 *  - 'outline-fill' (chosen): pen nib traces each letter outline + ink fills cleanly
 *  - 'stroke': hairline stroke-dashoffset trace only
 *  - 'sweep': smooth baseline clip sweep with pen nib tracking
 */
export default function SignatureWordmark({
  spec = SIGNATURE_SPEC,
  technique = 'outline-fill',
  progress = 1, // 0..1 when scrubbed statically, or null to render complete
  showNib = false,
  className = '',
}) {
  const pathRefs = useRef([]);
  const flourishRef = useRef(null);
  const nibRef = useRef(null);

  const clamped = Math.max(0, Math.min(1, progress ?? 1));
  const letters = spec.letters || [];

  // Position pen nib at active stroke front when scrubbing progress dynamically
  useEffect(() => {
    if (!showNib || !nibRef.current || letters.length === 0) return;
    try {
      if (clamped <= 0 || clamped >= 0.995) {
        nibRef.current.style.opacity = '0';
        return;
      }
      nibRef.current.style.opacity = '1';

      if (clamped < 0.85) {
        const letterProgress = (clamped / 0.85) * letters.length;
        const idx = Math.min(letters.length - 1, Math.floor(letterProgress));
        const localT = letterProgress - idx;
        const pEl = pathRefs.current[idx];
        if (pEl && typeof pEl.getTotalLength === 'function') {
          const len = pEl.getTotalLength();
          const pt = pEl.getPointAtLength(Math.min(len, Math.max(0, len * localT)));
          nibRef.current.setAttribute('transform', `translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)})`);
        }
      } else if (flourishRef.current && typeof flourishRef.current.getTotalLength === 'function') {
        const fT = (clamped - 0.85) / 0.15;
        const fLen = flourishRef.current.getTotalLength();
        const pt = flourishRef.current.getPointAtLength(Math.min(fLen, Math.max(0, fLen * fT)));
        nibRef.current.setAttribute('transform', `translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)})`);
      }
    } catch {
      // Ignore DOM SVG length edge cases on mount
    }
  }, [clamped, showNib, letters.length, spec.id]);

  // Helper to compute per-letter reveal state when progress is controlled
  const renderLetters = () => {
    if (technique === 'sweep') {
      const clipPct = Math.round(Math.min(1, clamped / 0.85) * 100);
      return (
        <g style={{ clipPath: `inset(0 ${100 - clipPct}% 0 0)` }}>
          {letters.map((l, idx) => (
            <path key={idx} ref={(el) => (pathRefs.current[idx] = el)} d={l.d} fill="#121110" />
          ))}
        </g>
      );
    }

    return letters.map((l, idx) => {
      const slice = 0.85 / Math.max(1, letters.length);
      const start = idx * slice;
      const localT = Math.max(0, Math.min(1, (clamped - start) / Math.max(0.01, slice)));
      const strokeDasharray = 650;
      const strokeDashoffset = (1 - localT) * 650;
      const fillOpacity =
        technique === 'stroke'
          ? 0
          : clamped >= 1
            ? 1
            : Math.max(0, Math.min(1, (localT - 0.35) / 0.55));

      return (
        <path
          key={idx}
          ref={(el) => (pathRefs.current[idx] = el)}
          d={l.d}
          fill="#121110"
          fillOpacity={fillOpacity}
          stroke="#121110"
          strokeWidth={technique === 'stroke' ? 1.55 : 1.15}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={clamped < 1 ? strokeDasharray : undefined}
          strokeDashoffset={clamped < 1 ? strokeDashoffset : 0}
        />
      );
    });
  };

  const flourishT = Math.max(0, Math.min(1, (clamped - 0.85) / 0.15));

  return (
    <svg
      viewBox={spec.viewBox}
      className={`overflow-visible ${className}`}
      role="img"
      aria-label={spec.text}
    >
      {/* Typographic guide lines subtly backing the wordmark */}
      <g stroke="#121110" strokeOpacity="0.12" strokeWidth="0.8" strokeDasharray="4 4">
        <line x1={spec.guides.inkMinX - 24} y1={spec.guides.baselineY} x2={spec.guides.inkMaxX + 24} y2={spec.guides.baselineY} />
        <line x1={spec.guides.inkMinX - 14} y1={spec.guides.xHeightY} x2={spec.guides.inkMaxX + 14} y2={spec.guides.xHeightY} />
        <line x1={spec.guides.inkMinX - 14} y1={spec.guides.ascenderY} x2={spec.guides.inkMaxX + 14} y2={spec.guides.ascenderY} />
      </g>

      {renderLetters()}

      {/* Signal orange handwritten flourish under "Dabke" */}
      <path
        ref={flourishRef}
        d={spec.flourishPath}
        fill="none"
        stroke="#C93200"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeDasharray={clamped < 1 ? 320 : undefined}
        strokeDashoffset={clamped < 1 ? (1 - flourishT) * 320 : 0}
      />

      {/* Fine fountain/drafting pen nib riding the stroke front */}
      {showNib && (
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
      )}
    </svg>
  );
}

