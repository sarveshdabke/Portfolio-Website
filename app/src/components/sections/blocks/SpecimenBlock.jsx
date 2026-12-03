import React, { useState } from 'react';
import CropMarks from '../../ui/CropMarks';

export default function SpecimenBlock({
  fontFamily = "'Poppins', sans-serif",
  fontName = 'Poppins SemiBold',
  weights = ['600 SemiBold'],
}) {
  const [customText, setCustomText] = useState('Ayurvedic Wisdom Meets Modern Science');
  const [fontSize, setFontSize] = useState(48);

  return (
    <div className="py-12 border-y border-[var(--color-hairline)] my-16 relative">
      <CropMarks size={14} className="absolute inset-2" />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 mb-8 border-b border-[var(--color-hairline)] gap-4">
        <div>
          <span className="text-xs uppercase tracking-wider text-[var(--color-signal)] font-bold">
            Interactive typography specimen
          </span>
          <div className="text-sm font-semibold mt-1">
            {fontName} · {weights.join(', ')}
          </div>
        </div>

        {/* Font size slider */}
        <div className="flex items-center gap-3 text-xs">
          <span>Size: <strong className="font-mono">{fontSize}px</strong></span>
          <input
            type="range"
            min="24"
            max="80"
            value={fontSize}
            onChange={(e) => setFontSize(Number(e.target.value))}
            className="w-32 accent-[var(--color-signal)]"
            aria-label="Adjust font size"
          />
        </div>
      </div>

      {/* Editable Input Specimen */}
      <div className="py-8">
        <textarea
          rows={2}
          value={customText}
          onChange={(e) => setCustomText(e.target.value)}
          style={{ fontFamily, fontSize: `${fontSize}px` }}
          className="w-full bg-transparent border-none outline-none resize-none tracking-tight leading-tight text-[var(--color-ink)]"
          aria-label="Editable font specimen input"
        />
        <div className="mt-4 text-xs opacity-60">
          Type in the specimen above to test letterforms
        </div>
      </div>

      {/* Alphabet Character Sheet */}
      <div
        style={{ fontFamily }}
        className="pt-6 border-t border-[var(--color-hairline)] text-xl md:text-2xl tracking-widest opacity-85 break-words"
      >
        ABCDEFGHIJKLMNOPQRSTUVWXYZ<br />
        abcdefghijklmnopqrstuvwxyz<br />
        0123456789 (.,:;!?&%#$)
      </div>
    </div>
  );
}
