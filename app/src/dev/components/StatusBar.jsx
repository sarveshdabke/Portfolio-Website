import React from 'react';

/**
 * StatusBar (§X5, R6-4)
 * Bottom bar with factual status readouts only: side indicator, current file,
 * primary language (if fetched), sync date, and return shortcut.
 */
export default function StatusBar({
  fileName = 'README.md',
  primaryLanguage = null,
  fetchedAt = '2026-12-01',
  isTerminalOpen = false,
  onToggleTerminal = null,
  onSwitchToDesign,
}) {
  return (
    <footer
      aria-label="Dev workspace status bar"
      className="min-h-[28px] bg-[var(--dev-panel)] border-t border-[var(--dev-line)] px-3 md:px-4 py-1 flex flex-wrap items-center justify-between gap-2 text-[11px] dev-mono text-[var(--dev-muted)] shrink-0 z-20"
    >
      <div className="flex items-center gap-3 flex-wrap">
        <span className="inline-flex items-center gap-1.5 text-[var(--dev-accent)] font-medium">
          <span className="w-1.5 h-1.5 bg-[var(--dev-accent)]" aria-hidden="true" />
          DEV SIDE
        </span>
        <span className="opacity-35" aria-hidden="true">|</span>
        <span className="text-[var(--dev-text)]">{fileName}</span>
        {primaryLanguage && (
          <>
            <span className="opacity-35 hidden sm:inline" aria-hidden="true">|</span>
            <span className="hidden sm:inline">{primaryLanguage}</span>
          </>
        )}
        {onToggleTerminal && (
          <>
            <span className="opacity-35 hidden md:inline" aria-hidden="true">|</span>
            <button
              type="button"
              onClick={onToggleTerminal}
              aria-expanded={isTerminalOpen}
              aria-label="Toggle mini terminal drawer"
              className={`hidden md:inline-flex items-center gap-1 px-1.5 py-0.2 rounded-[2px] border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--dev-accent)] ${
                isTerminalOpen
                  ? 'border-[var(--dev-accent)] text-[var(--dev-accent)] bg-[var(--dev-accent-soft)]'
                  : 'border-transparent hover:border-[var(--dev-line-strong)] hover:text-[var(--dev-text)]'
              }`}
            >
              <span>$_ Terminal</span>
            </button>
          </>
        )}
      </div>

      <div className="flex items-center gap-3">
        <span className="text-[var(--dev-dim)] hidden sm:inline">
          Repo data as of {fetchedAt}
        </span>
        <button
          type="button"
          onClick={onSwitchToDesign}
          className="text-[var(--dev-text)] hover:text-[var(--dev-accent)] underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-[var(--dev-accent)] cursor-pointer"
        >
          Back to design side
        </button>
      </div>
    </footer>
  );
}
