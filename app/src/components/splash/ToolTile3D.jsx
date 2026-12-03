import React, { useState, useRef, useEffect } from 'react';

/**
 * Simplified skeuomorphic 3D tool tiles (Adobe Photoshop, Figma, React, HTML5).
 * Product names and logos are trademarks of their respective owners and are shown
 * only to indicate tools used (§Z3).
 */
const TILE_CONFIG = {
  photoshop: {
    label: 'Adobe Photoshop',
    shortLabel: 'Photoshop',
    category: 'Design',
    bgGradient: 'linear-gradient(145deg, #102A54 0%, #071630 58%, #040D1E 100%)',
    topRim: 'rgba(130, 200, 255, 0.38)',
    bottomRim: 'rgba(0, 6, 18, 0.92)',
    glowTint: 'rgba(49, 168, 255, 0.24)',
    renderGlyph: () => (
      <svg viewBox="0 0 48 48" className="w-[58%] h-[58%]" aria-hidden="true">
        {/* Custom "Ps" geometric mark */}
        <path
          d="M11 33V15h7.4c4.5 0 7.1 2.2 7.1 5.9 0 3.8-2.6 6.1-7.2 6.1h-3.6v6H11zm3.7-9.1h3.3c2.3 0 3.7-1.1 3.7-2.9s-1.4-2.9-3.7-2.9h-3.3v5.8z"
          fill="#31A8FF"
        />
        <path
          d="M32.4 33.4c-3.2 0-5.4-1.3-5.9-3.6l3.2-.6c.3 1.1 1.2 1.7 2.8 1.7 1.5 0 2.3-.5 2.3-1.4 0-.8-.7-1.2-2.6-1.6l-1.5-.3c-2.8-.6-4-1.9-4-4 0-2.5 2.1-4.2 5.3-4.2 3.1 0 5 1.3 5.5 3.4l-3.1.6c-.3-1-1.1-1.5-2.4-1.5-1.3 0-2.1.5-2.1 1.3 0 .8.6 1.1 2.2 1.4l1.6.3c3 .6 4.4 1.8 4.4 4.1 0 2.8-2.2 4.4-5.7 4.4z"
          fill="#31A8FF"
        />
      </svg>
    ),
  },
  figma: {
    label: 'Figma',
    shortLabel: 'Figma',
    category: 'Design',
    bgGradient: 'linear-gradient(145deg, #27272E 0%, #17171B 58%, #0E0E11 100%)',
    topRim: 'rgba(255, 255, 255, 0.24)',
    bottomRim: 'rgba(0, 0, 0, 0.92)',
    glowTint: 'rgba(242, 78, 30, 0.16)',
    renderGlyph: () => (
      <svg viewBox="0 0 48 48" className="w-[54%] h-[54%]" aria-hidden="true">
        {/* Five-shape simplified Figma mark */}
        <path d="M18.5 11a4.5 4.5 0 0 0 0 9H23v-9h-4.5z" fill="#F24E1E" />
        <path d="M23 11v9h4.5a4.5 4.5 0 1 0 0-9H23z" fill="#FF7262" />
        <path d="M18.5 20a4.5 4.5 0 0 0 0 9H23v-9h-4.5z" fill="#A259FF" />
        <circle cx="27.5" cy="24.5" r="4.5" fill="#1ABCFE" />
        <path d="M18.5 29a4.5 4.5 0 1 0 4.5 4.5V29h-4.5z" fill="#0ACF83" />
      </svg>
    ),
  },
  react: {
    label: 'React',
    shortLabel: 'React',
    category: 'Code',
    bgGradient: 'linear-gradient(145deg, #1A2733 0%, #101923 58%, #0A1017 100%)',
    topRim: 'rgba(97, 218, 251, 0.34)',
    bottomRim: 'rgba(0, 0, 0, 0.92)',
    glowTint: 'rgba(97, 218, 251, 0.22)',
    renderGlyph: () => (
      <svg viewBox="0 0 48 48" className="w-[62%] h-[62%]" aria-hidden="true">
        <circle cx="24" cy="24" r="3.1" fill="#61DAFB" />
        <g stroke="#61DAFB" strokeWidth="2.1" fill="none">
          <ellipse cx="24" cy="24" rx="15.5" ry="6.1" />
          <ellipse cx="24" cy="24" rx="15.5" ry="6.1" transform="rotate(60 24 24)" />
          <ellipse cx="24" cy="24" rx="15.5" ry="6.1" transform="rotate(120 24 24)" />
        </g>
      </svg>
    ),
  },
  html: {
    label: 'HTML5',
    shortLabel: 'HTML',
    category: 'Code',
    bgGradient: 'linear-gradient(145deg, #F06529 0%, #E34F26 55%, #B23310 100%)',
    topRim: 'rgba(255, 224, 194, 0.45)',
    bottomRim: 'rgba(90, 20, 4, 0.9)',
    glowTint: 'rgba(240, 101, 41, 0.28)',
    renderGlyph: () => (
      <svg viewBox="0 0 48 48" className="w-[58%] h-[58%]" aria-hidden="true">
        {/* Shield silhouette with bold "5" cut-out */}
        <path
          d="M12 10l2.2 24.4L24 37.5l9.8-3.1L36 10H12zm18.7 8.1H20.4l.3 3.4h9.7l-.8 8.9L24 32l-5.6-1.6-.4-4.2h3.5l.2 2.1 2.3.7 2.4-.7.3-3.5h-9.1l-.9-10h14.4l-.4 3.3z"
          fill="#FFFFFF"
        />
      </svg>
    ),
  },
};

export default function ToolTile3D({
  tool = 'figma',
  sizeClass = 'w-14 h-14 md:w-[88px] md:h-[88px]',
  interactive = true,
  className = '',
}) {
  const cfg = TILE_CONFIG[tool] || TILE_CONFIG.figma;
  const tileRef = useRef(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, hover: false });
  const [supports3D, setSupports3D] = useState(true);

  useEffect(() => {
    try {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const canPreserve3D =
        typeof CSS !== 'undefined' && typeof CSS.supports === 'function'
          ? CSS.supports('transform-style', 'preserve-3d')
          : true;
      setSupports3D(!reduced && canPreserve3D);
    } catch {
      setSupports3D(false);
    }
  }, []);

  const handlePointerMove = (e) => {
    if (!interactive || !supports3D || !tileRef.current) return;
    const rect = tileRef.current.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    setTilt({
      rx: Number((-ny * 12).toFixed(2)),
      ry: Number((nx * 12).toFixed(2)),
      hover: true,
    });
  };

  const resetTilt = () => {
    setTilt({ rx: 0, ry: 0, hover: false });
  };

  const transformStyle = supports3D
    ? `perspective(680px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateY(${tilt.hover ? '-2px' : '0px'})`
    : undefined;

  return (
    <div
      ref={tileRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetTilt}
      role="img"
      aria-label={cfg.label}
      title={cfg.label}
      className={`relative select-none ${sizeClass} ${className}`}
      style={{
        perspective: '680px',
      }}
    >
      {/* Ground table contact shadow */}
      <div
        aria-hidden="true"
        className="absolute inset-x-1.5 -bottom-2 h-3 rounded-full blur-md pointer-events-none transition-opacity duration-200"
        style={{
          background: 'radial-gradient(ellipse at center, rgba(18,17,16,0.42) 0%, rgba(18,17,16,0) 74%)',
          opacity: tilt.hover ? 0.95 : 0.72,
        }}
      />

      {/* Rounded-square (~22% corner radius) skeuomorphic body */}
      <div
        className="relative w-full h-full rounded-[22%] flex items-center justify-center overflow-hidden transition-transform duration-150 ease-out"
        style={{
          background: cfg.bgGradient,
          transform: transformStyle,
          transformStyle: supports3D ? 'preserve-3d' : 'flat',
          boxShadow: [
            `inset 0 1px 0 ${cfg.topRim}`,
            `inset 0 -2px 3px ${cfg.bottomRim}`,
            `inset 0 6px 12px rgba(255,255,255,0.06)`,
            `0 10px 20px -6px rgba(18,17,16,0.45)`,
            `0 3px 6px -2px rgba(18,17,16,0.28)`,
          ].join(', '),
          border: '1px solid rgba(18, 17, 16, 0.36)',
        }}
      >
        {/* Top-left studio gloss */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(155deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0.06) 34%, rgba(255,255,255,0) 54%)',
          }}
        />

        {/* Subtle inner bevel ring */}
        <div
          aria-hidden="true"
          className="absolute inset-[2px] rounded-[20%] pointer-events-none"
          style={{
            boxShadow: `inset 0 0 10px ${cfg.glowTint}`,
          }}
        />

        {/* Raised glyph floating ~6px above tile face */}
        <div
          aria-hidden="true"
          className="relative w-full h-full flex items-center justify-center"
          style={{
            transform: supports3D ? 'translateZ(6px)' : undefined,
            filter: 'drop-shadow(0 2px 3px rgba(0, 0, 0, 0.55))',
          }}
        >
          {cfg.renderGlyph()}
        </div>
      </div>
    </div>
  );
}

