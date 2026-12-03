import React from 'react';

export default function Rule({ className = '', withCrosshair = false }) {
  return (
    <div className={`relative w-full my-6 flex items-center ${className}`}>
      <div className="w-full h-[1px] bg-[var(--color-hairline)]" />
      {withCrosshair && (
        <span className="absolute left-1/2 -translate-x-1/2 bg-[var(--color-bg)] px-2">
          <span className="w-2 h-2 border border-[var(--color-ink)] inline-block rotate-45" />
        </span>
      )}
    </div>
  );
}
