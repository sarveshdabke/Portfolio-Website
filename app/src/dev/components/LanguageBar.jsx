import React from 'react';

const LANG_COLORS = {
  Python: '#9DC183',
  JavaScript: '#E6C78A',
  Dart: '#FF7849',
  CSS: '#E0919E',
  HTML: '#D8CFC0',
  'C++': '#B8B0A0',
  CMake: '#968E7F',
};

/**
 * LanguageBar (§X3, R6-4)
 * Displays proportional language bytes from cached GitHub API sync + "as of" timestamp.
 */
export default function LanguageBar({ languages = [], fetchedAt }) {
  if (!languages || !languages.length) return null;

  const totalBytes = languages.reduce((acc, l) => acc + (l.bytes || 0), 0);
  if (totalBytes <= 0) return null;

  return (
    <div className="space-y-2">
      <div
        className="w-full h-2 bg-[var(--dev-surface)] rounded-[2px] overflow-hidden flex border border-[var(--dev-line)]"
        role="img"
        aria-label={`Language breakdown: ${languages
          .map((l) => `${l.name} ${((l.bytes / totalBytes) * 100).toFixed(1)}%`)
          .join(', ')}`}
      >
        {languages.map((lang) => {
          const pct = (lang.bytes / totalBytes) * 100;
          if (pct < 0.8) return null;
          return (
            <div
              key={lang.name}
              style={{
                width: `${pct}%`,
                backgroundColor: LANG_COLORS[lang.name] || 'var(--dev-muted)',
              }}
              title={`${lang.name}: ${pct.toFixed(1)}%`}
            />
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] dev-mono">
        <ul className="flex flex-wrap items-center gap-x-4 gap-y-1">
          {languages.slice(0, 5).map((lang) => {
            const pct = ((lang.bytes / totalBytes) * 100).toFixed(1);
            return (
              <li key={lang.name} className="inline-flex items-center gap-1.5 text-[var(--dev-muted)]">
                <span
                  className="w-2 h-2 rounded-full inline-block shrink-0"
                  style={{ backgroundColor: LANG_COLORS[lang.name] || 'var(--dev-muted)' }}
                  aria-hidden="true"
                />
                <span className="text-[var(--dev-text)]">{lang.name}</span>
                <span>{pct}%</span>
              </li>
            );
          })}
        </ul>
        {fetchedAt && (
          <span className="text-[var(--dev-dim)] text-[10px]">
            as of {fetchedAt}
          </span>
        )}
      </div>
    </div>
  );
}
