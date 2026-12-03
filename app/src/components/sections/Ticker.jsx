import React from 'react';

export default function Ticker() {
  const items = [
    'BRAND IDENTITY',
    'POSTER & PRINT SERIES',
    'LOGO SYSTEMS & MARKS',
    'INTERFACE DESIGN',
    'CIRCULAR BIO-GEOMETRY',
    'TYPOGRAPHIC SPECIMENS',
    'PROOF SHEET 2026',
  ];

  return (
    <div className="w-full overflow-hidden border-b border-[var(--color-hairline)] py-3 bg-[var(--color-bg)] group select-none">
      <div className="flex w-max animate-[marquee_28s_linear_infinite] group-hover:[animation-play-state:paused]">
        {Array.from({ length: 4 }).map((_, loopIdx) => (
          <div key={loopIdx} className="flex items-center gap-8 px-4 font-mono text-xs uppercase tracking-[0.25em] text-[var(--color-ink)] opacity-75">
            {items.map((item, i) => (
              <React.Fragment key={i}>
                <span className="text-[var(--color-signal)]">◆</span>
                <span className="whitespace-nowrap">{item}</span>
              </React.Fragment>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
