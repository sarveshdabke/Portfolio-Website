import React, { useEffect, useState } from 'react';

/**
 * Outline (§X5, R6-4)
 * Sticky right-hand "On this page" anchor navigation for /dev/:slug (>= 1280px).
 */
export default function Outline({ sections = [], scrollContainerRef = null }) {
  const [activeId, setActiveId] = useState(sections[0]?.id || '');

  useEffect(() => {
    if (!sections.length) return;
    setActiveId(sections[0].id);

    const root = scrollContainerRef?.current || null;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        }
      },
      { root, rootMargin: '-20% 0px -65% 0px', threshold: 0.05 }
    );

    sections.forEach((sec) => {
      const el = document.getElementById(sec.id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [sections, scrollContainerRef]);

  if (!sections.length) return null;

  return (
    <aside
      aria-label="On this page"
      className="hidden xl:block w-[220px] shrink-0 bg-[var(--dev-panel)] border-l border-[var(--dev-line)] p-4 dev-scroll-pane"
    >
      <div className="text-[11px] dev-mono uppercase tracking-wider text-[var(--dev-dim)] mb-3 font-medium">
        On this page
      </div>
      <ul className="space-y-1.5 border-l border-[var(--dev-line)] pl-3">
        {sections.map((sec) => {
          const isCurrent = activeId === sec.id;
          return (
            <li key={sec.id}>
              <a
                href={`#${sec.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  const target = document.getElementById(sec.id);
                  if (target) {
                    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    setActiveId(sec.id);
                  }
                }}
                className={`block text-xs py-1 transition-colors focus-visible:outline-2 focus-visible:outline-[var(--dev-accent)] ${
                  isCurrent
                    ? 'text-[var(--dev-accent)] font-semibold'
                    : 'text-[var(--dev-muted)] hover:text-[var(--dev-text)]'
                }`}
              >
                {sec.label}
              </a>
            </li>
          );
        })}
      </ul>
    </aside>
  );
}
