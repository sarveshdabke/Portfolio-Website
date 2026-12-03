import React from 'react';

/**
 * L-shaped corner crop marks for proof sheet elements
 */
export default function CropMarks({ size = 12, className = '', color = 'currentColor' }) {
  return (
    <div className={`pointer-events-none select-none ${className}`} aria-hidden="true">
      {/* Top Left */}
      <svg className="absolute -top-[1px] -left-[1px]" width={size} height={size} viewBox="0 0 16 16" fill="none">
        <path d="M0 0V16 M0 0H16" stroke={color} strokeWidth="1" />
      </svg>
      {/* Top Right */}
      <svg className="absolute -top-[1px] -right-[1px]" width={size} height={size} viewBox="0 0 16 16" fill="none">
        <path d="M16 0V16 M16 0H0" stroke={color} strokeWidth="1" />
      </svg>
      {/* Bottom Left */}
      <svg className="absolute -bottom-[1px] -left-[1px]" width={size} height={size} viewBox="0 0 16 16" fill="none">
        <path d="M0 16V0 M0 16H16" stroke={color} strokeWidth="1" />
      </svg>
      {/* Bottom Right */}
      <svg className="absolute -bottom-[1px] -right-[1px]" width={size} height={size} viewBox="0 0 16 16" fill="none">
        <path d="M16 16V0 M16 16H0" stroke={color} strokeWidth="1" />
      </svg>
    </div>
  );
}
