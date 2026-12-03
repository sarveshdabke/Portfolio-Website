import React from 'react';
import Prose from './Prose';
import { PROVENANCE_META, isCleanOwnerNote } from '../../data/processLoader';

export default function Stage({
  id,
  number,
  title,
  provenance = [],
  paragraphs = [],
  bullets = [],
  ownerNote,
  isFirstStage = false,
  dropCapMode,
  className = '',
  children,
}) {
  const validParagraphs = Array.isArray(paragraphs)
    ? paragraphs.filter((p) => (typeof p === 'string' ? p.trim().length > 0 : Boolean(p?.text?.trim())))
    : [];
  const validBullets = Array.isArray(bullets)
    ? bullets.filter((b) => (typeof b === 'string' ? b.trim().length > 0 : Boolean(b?.text?.trim())))
    : [];
  const hasOwnerNote = isCleanOwnerNote(ownerNote);
  const hasChildren = React.Children.count(children) > 0;

  if (validParagraphs.length === 0 && validBullets.length === 0 && !hasOwnerNote && !hasChildren) {
    return null;
  }

  const provKeys = Array.isArray(provenance)
    ? provenance.filter((k) => PROVENANCE_META[k])
    : PROVENANCE_META[provenance]
      ? [provenance]
      : [];

  if (hasOwnerNote && !provKeys.includes('owner')) {
    provKeys.push('owner');
  }

  return (
    <section
      id={id}
      data-stage={id}
      className={`scroll-mt-24 pt-8 border-t border-[var(--color-hairline)] ${className}`}
    >
      <header className="mb-6 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--color-muted)]">
            Stage {number || '—'}
          </span>
          {provKeys.length > 0 && (
            <div className="flex flex-wrap gap-1.5" aria-label="Stage evidence sources">
              {provKeys.map((key) => (
                <span
                  key={key}
                  className="font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 border border-[var(--color-hairline)] text-[var(--color-ink)]"
                >
                  {PROVENANCE_META[key].label}
                </span>
              ))}
            </div>
          )}
        </div>
        <h2 className="font-display font-bold text-2xl sm:text-3xl leading-[1.08] tracking-tight text-[var(--color-ink)] m-0">
          {title}
        </h2>
      </header>

      {validParagraphs.length > 0 && (
        <Prose
          paragraphs={validParagraphs}
          isOpening={isFirstStage}
          dropCapMode={dropCapMode}
        />
      )}

      {validBullets.length > 0 && (
        <ul className="article-prose mt-5 space-y-2.5 pl-5 list-disc text-[var(--color-ink)]">
          {validBullets.map((item, idx) => {
            const text = typeof item === 'string' ? item : item.text;
            const itemProv = typeof item === 'object' && item.provenance ? PROVENANCE_META[item.provenance] : null;
            return (
              <li key={idx} className="leading-relaxed">
                <span>{text}</span>
                {itemProv && (
                  <span className="ml-2 inline-block font-mono text-[10px] uppercase tracking-wider px-1.5 py-0.5 border border-[var(--color-hairline)] text-[var(--color-muted)]">
                    {itemProv.label}
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {hasOwnerNote && (
        <aside
          aria-label="In my words"
          className="article-prose mt-6 border-l-2 border-[var(--dropcap-color,var(--color-ink))] pl-4 py-1"
        >
          <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--color-muted)] mb-1.5">
            {PROVENANCE_META.owner.label}
          </div>
          <p className="m-0 text-[var(--color-ink)]">{ownerNote.trim()}</p>
        </aside>
      )}

      {hasChildren && <div className="mt-8">{children}</div>}
    </section>
  );
}
