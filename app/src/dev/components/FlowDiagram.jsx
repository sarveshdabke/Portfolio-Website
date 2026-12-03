import React from 'react';

/**
 * FlowDiagram (§X4, R6-4, §D7 A11y)
 * Clean diagram drawn strictly from README stage data with SVG directional connectors
 * and a semantic ordered list alternative for screen readers.
 */
export default function FlowDiagram({ flow, title = 'Architecture & Workflow' }) {
  if (!flow || !Array.isArray(flow.stages) || flow.stages.length === 0) return null;

  const { stages, errorBranch } = flow;

  return (
    <div
      role="region"
      aria-label={`${title} pipeline diagram`}
      className="border border-[var(--dev-line)] bg-[var(--dev-panel)] rounded-[var(--dev-radius)] p-4 md:p-5 space-y-4"
    >
      <div className="flex items-center justify-between gap-2 border-b border-[var(--dev-line)] pb-2.5">
        <span className="dev-mono text-xs text-[var(--dev-text)] font-medium">{title}</span>
        <span className="dev-mono text-[11px] text-[var(--dev-dim)]">
          {stages.length} stages (from README)
        </span>
      </div>

      {/* Screen-reader text alternative (§R6-8) */}
      <ol className="sr-only">
        {stages.map((st, idx) => (
          <li key={st.id}>
            Stage {idx + 1}: {st.label}
          </li>
        ))}
        {errorBranch && <li>Error handling branch: {errorBranch.label}</li>}
      </ol>

      {/* Visual Connected Pipeline */}
      <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2 md:gap-3" aria-hidden="true">
        {stages.map((st, idx) => (
          <React.Fragment key={st.id}>
            <div className="relative px-3 py-2 bg-[var(--dev-surface)] border border-[var(--dev-line-strong)] rounded-[var(--dev-radius)] text-xs text-[var(--dev-text)] sm:min-w-[125px] sm:flex-1 sm:basis-[150px] sm:max-w-[240px]">
              {/* Subtle print crop ticks */}
              <span className="absolute top-0.5 left-0.5 w-1 h-1 border-t border-l border-[var(--dev-accent)] opacity-70" />
              <span className="absolute bottom-0.5 right-0.5 w-1 h-1 border-b border-r border-[var(--dev-accent)] opacity-70" />
              <div className="dev-mono text-[10px] text-[var(--dev-accent)] mb-0.5">
                {String(idx + 1).padStart(2, '0')}
              </div>
              <div className="font-medium leading-snug">{st.label}</div>
            </div>

            {idx < stages.length - 1 && (
              <>
                <svg
                  width="18"
                  height="14"
                  viewBox="0 0 18 14"
                  fill="none"
                  className="hidden sm:block text-[var(--dev-muted)] shrink-0"
                >
                  <line x1="0" y1="7" x2="14" y2="7" stroke="currentColor" strokeWidth="1.5" />
                  <polyline points="10,3 15,7 10,11" stroke="currentColor" strokeWidth="1.5" fill="none" />
                </svg>
                <svg
                  width="14"
                  height="16"
                  viewBox="0 0 14 16"
                  fill="none"
                  className="sm:hidden self-center text-[var(--dev-muted)] shrink-0"
                >
                  <line x1="7" y1="0" x2="7" y2="12" stroke="currentColor" strokeWidth="1.5" />
                  <polyline points="3,8 7,13 11,8" stroke="currentColor" strokeWidth="1.5" fill="none" />
                </svg>
              </>
            )}
          </React.Fragment>
        ))}
      </div>

      {/* Error / Fallback Branch if defined in README */}
      {errorBranch && (
        <div className="pt-3 border-t border-dashed border-[var(--dev-line-strong)] flex items-start gap-2.5 text-xs" aria-hidden="true">
          <span className="px-1.5 py-0.5 dev-mono text-[10px] rounded-[2px] border border-[var(--dev-syn-rose)] text-[var(--dev-syn-rose)] shrink-0">
            ERR / FALLBACK
          </span>
          <span className="text-[var(--dev-muted)] leading-relaxed">{errorBranch.label}</span>
        </div>
      )}
    </div>
  );
}
