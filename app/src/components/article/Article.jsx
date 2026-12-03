import React, { createContext, useContext } from 'react';
import { getDefaultDropCapMode, PROVENANCE_META } from '../../data/processLoader';

const ArticleContext = createContext({
  dropCapMode: 'all',
});

export function useArticle() {
  return useContext(ArticleContext);
}

export function ProvenanceLegend({ className = '' }) {
  const entries = [
    PROVENANCE_META.design,
    PROVENANCE_META.measured,
    PROVENANCE_META.derived,
    PROVENANCE_META.owner,
  ];
  return (
    <aside
      aria-label="Evidence provenance legend"
      className={`border border-[var(--color-hairline)] p-4 sm:p-5 ${className}`}
    >
      <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-[var(--color-muted)] mb-3">
        Provenance &amp; Evidence Key
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {entries.map((item) => (
          <div key={item.key} className="text-xs leading-relaxed">
            <span className="inline-block font-mono text-[10px] uppercase tracking-widest px-2 py-0.5 border border-[var(--color-hairline)] text-[var(--color-ink)] mb-1">
              {item.label}
            </span>
            <p className="text-[var(--color-muted)] m-0">{item.description}</p>
          </div>
        ))}
      </div>
    </aside>
  );
}

export default function Article({
  dropCapMode,
  showProvenanceLegend = false,
  sidebar = null,
  className = '',
  children,
}) {
  const urlOverride =
    typeof window !== 'undefined'
      ? new URLSearchParams(window.location.search).get('dropcap')
      : null;
  const effectiveMode =
    dropCapMode ||
    (urlOverride === 'all' || urlOverride === 'first' || urlOverride === 'off' ? urlOverride : null) ||
    getDefaultDropCapMode();

  return (
    <ArticleContext.Provider value={{ dropCapMode: effectiveMode }}>
      <article className={`w-full ${className}`} data-dropcap-mode={effectiveMode}>
        {showProvenanceLegend && (
          <div className="mb-8 lg:mb-10">
            <ProvenanceLegend />
          </div>
        )}
        {sidebar ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <div className="lg:col-span-4 lg:sticky lg:top-24 min-w-0">
              {sidebar}
            </div>
            <div className="lg:col-span-8 min-w-0 space-y-12 lg:space-y-16">
              {children}
            </div>
          </div>
        ) : (
          <div className="space-y-12 lg:space-y-16">{children}</div>
        )}
      </article>
    </ArticleContext.Provider>
  );
}
