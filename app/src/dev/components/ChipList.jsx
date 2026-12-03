import React from 'react';

/**
 * ChipList (§X5, R6-4)
 * Monospace tags rendered with subtle 1px border & accessible contrast.
 */
export default function ChipList({ items = [], accent = false }) {
  if (!items || !items.length) return null;

  return (
    <ul className="flex flex-wrap gap-1.5" aria-label="Technologies">
      {items.map((item) => (
        <li
          key={item}
          className={`px-2 py-0.5 text-[11px] dev-mono rounded-[var(--dev-radius)] border ${
            accent
              ? 'border-[var(--dev-accent)] text-[var(--dev-accent)] bg-[var(--dev-accent-soft)]'
              : 'border-[var(--dev-line-strong)] text-[var(--dev-text)] bg-[var(--dev-surface)]'
          }`}
        >
          {item}
        </li>
      ))}
    </ul>
  );
}
