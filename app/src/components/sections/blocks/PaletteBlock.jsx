import React, { useState } from 'react';
import CropMarks from '../../ui/CropMarks';

export default function PaletteBlock({ colors = [] }) {
  const [copiedHex, setCopiedHex] = useState(null);

  const handleCopy = (hex) => {
    navigator.clipboard.writeText(hex);
    setCopiedHex(hex);
    setTimeout(() => setCopiedHex(null), 2000);
  };

  return (
    <div className="py-12 border-y border-[var(--color-hairline)] my-16">
      <div className="text-xs uppercase tracking-wider text-[var(--color-signal)] mb-8 font-bold">
        Color system specification
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {colors.map((c, i) => (
          <div
            key={i}
            onClick={() => handleCopy(c.hex)}
            data-cursor="Copy"
            className="p-5 border border-[var(--color-hairline)] bg-[var(--color-bg)] hover:border-[var(--color-signal)] transition-colors cursor-pointer group relative"
          >
            <CropMarks size={8} className="absolute inset-1" />

            {/* Color Swatch */}
            <div
              className="w-full h-28 border border-[var(--color-hairline)] mb-4 shadow-sm"
              style={{ backgroundColor: c.hex }}
            />

            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold">{c.name}</span>
              <span className="text-[var(--color-signal)] font-mono font-medium">{c.hex}</span>
            </div>

            {c.note && (
              <p className="mt-2 text-xs opacity-75 leading-relaxed">
                {c.note}
              </p>
            )}

            <div className="mt-3 text-[11px] text-[var(--color-signal)] font-semibold">
              {copiedHex === c.hex ? '✓ Copied' : 'Click to copy hex'}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
