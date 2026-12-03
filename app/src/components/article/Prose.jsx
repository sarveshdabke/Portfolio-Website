import React from 'react';
import { useArticle } from './Article';
import { PROVENANCE_META } from '../../data/processLoader';

export function isDropCapEligible(text) {
  if (typeof text !== 'string') return false;
  const trimmed = text.trim();
  return trimmed.length >= 200 && /^[A-Za-z]/.test(trimmed);
}

function normalizeParagraph(item) {
  if (typeof item === 'string') {
    return { text: item.trim(), provenance: null };
  }
  if (item && typeof item === 'object') {
    return {
      text: (item.text || '').trim(),
      provenance: item.provenance || null,
    };
  }
  return { text: '', provenance: null };
}

export default function Prose({
  paragraphs = [],
  dropCapMode: propDropCapMode,
  isOpening = false,
  className = '',
}) {
  const articleCtx = useArticle();
  const mode = propDropCapMode || articleCtx.dropCapMode || 'all';

  const normalized = paragraphs.map(normalizeParagraph).filter((p) => p.text.length > 0);
  if (normalized.length === 0) return null;

  const firstEligibleIdx = normalized.findIndex((p) => isDropCapEligible(p.text));

  return (
    <div className={`article-prose text-[var(--color-ink)] ${className}`}>
      {normalized.map((item, idx) => {
        const eligible = isDropCapEligible(item.text);
        const applyDropCap =
          mode === 'all'
            ? eligible
            : mode === 'first'
              ? isOpening && eligible && idx === firstEligibleIdx
              : false;

        const provMeta = item.provenance ? PROVENANCE_META[item.provenance] : null;

        return (
          <p
            key={idx}
            className={applyDropCap ? 'article-dropcap' : ''}
            data-dropcap-applied={applyDropCap ? 'true' : 'false'}
          >
            {item.text}
            {provMeta && (
              <span className="ml-2 inline-block align-baseline font-mono text-[10px] uppercase tracking-wider px-1.5 py-0.5 border border-[var(--color-hairline)] text-[var(--color-muted)]">
                {provMeta.label}
              </span>
            )}
          </p>
        );
      })}
    </div>
  );
}
