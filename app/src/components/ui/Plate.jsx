import React from 'react';

export default function Plate({ n = '01', total = '06', className = '' }) {
  return (
    <div
      className={`inline-flex items-center gap-2 px-2.5 py-1 border border-[var(--color-hairline)] font-mono text-[11px] uppercase tracking-wider text-[var(--color-ink)] bg-transparent ${className}`}
    >
      <span className="text-[var(--color-signal)] font-bold">PLATE</span>
      <span>{n} / {total}</span>
    </div>
  );
}
