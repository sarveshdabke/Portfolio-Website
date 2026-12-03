import React, { useState } from 'react';

export default function StageIndex({
  stages = [],
  activeId = '',
  heading = 'Process Stages',
  className = '',
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const validStages = stages.filter((s) => s && s.id && s.title);
  if (validStages.length === 0) return null;

  const handleNavClick = () => {
    setMobileOpen(false);
  };

  return (
    <nav aria-label={heading} className={`w-full ${className}`}>
      {/* Mobile compact toggle */}
      <div className="lg:hidden border border-[var(--color-hairline)]">
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          className="w-full px-4 py-3 flex items-center justify-between font-mono text-xs uppercase tracking-widest text-[var(--color-ink)] cursor-pointer bg-transparent"
        >
          <span>{heading} ({validStages.length})</span>
          <span>{mobileOpen ? '−' : '+'}</span>
        </button>
        {mobileOpen && (
          <ol className="m-0 p-3 pt-0 list-none border-t border-[var(--color-hairline)] space-y-2">
            {validStages.map((s) => (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  onClick={handleNavClick}
                  className="block py-1 font-mono text-xs text-[var(--color-ink)] hover:underline underline-offset-4"
                >
                  {s.title}
                </a>
              </li>
            ))}
          </ol>
        )}
      </div>

      {/* Desktop sticky stage rail */}
      <div className="hidden lg:block border-t border-[var(--color-hairline)] pt-5">
        <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--color-muted)] mb-4">
          {heading}
        </div>
        <ol className="m-0 p-0 list-none space-y-2.5">
          {validStages.map((s) => {
            const isActive = activeId === s.id;
            return (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  className={`block py-1 font-mono text-xs leading-snug transition-colors ${
                    isActive
                      ? 'font-bold text-[var(--color-ink)] underline underline-offset-4'
                      : 'text-[var(--color-muted)] hover:text-[var(--color-ink)]'
                  }`}
                >
                  {s.title}
                </a>
              </li>
            );
          })}
        </ol>
      </div>
    </nav>
  );
}
