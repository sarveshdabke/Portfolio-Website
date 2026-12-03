import React from 'react';

/**
 * Registration Crosshair Symbol
 */
export default function Crosshair({ size = 18, color = 'currentColor', className = '' }) {
  const center = size / 2;
  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      fill="none"
      className={`inline-block select-none pointer-events-none ${className}`}
      aria-hidden="true"
    >
      <circle cx={center} cy={center} r={size * 0.3} stroke={color} strokeWidth="1" />
      <line x1={0} y1={center} x2={size} y2={center} stroke={color} strokeWidth="1" />
      <line x1={center} y1={0} x2={center} y2={size} stroke={color} strokeWidth="1" />
    </svg>
  );
}
