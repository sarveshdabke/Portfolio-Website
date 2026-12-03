import React from 'react';

export default function Label({ children, dot = true, className = '', ...rest }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.14em] text-[var(--color-ink)] opacity-90 ${className}`}
      {...rest}
    >
      {dot && <span className="w-1.5 h-1.5 rounded-none bg-[var(--color-signal)]" />}
      {children}
    </span>
  );
}
