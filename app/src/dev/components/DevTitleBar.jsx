import React from 'react';
import { Link } from 'react-router-dom';

/**
 * DevTitleBar (§X5, R6-4)
 * - Displays breadcrumb path (e.g. sarvesh / dev-side / phishguard-ai.md)
 * - Explorer toggle on tablet (768–1279px)
 * - CoinSwitch button to return to design side
 */
export default function DevTitleBar({
  breadcrumb = 'README.md',
  isExplorerOpen = false,
  onToggleExplorer,
  onOpenPalette,
  onSwitchToDesign,
}) {
  return (
    <header className="h-11 bg-[var(--dev-panel)] border-b border-[var(--dev-line)] px-3 md:px-4 flex items-center justify-between gap-3 shrink-0 z-30">
      <div className="flex items-center gap-2.5 min-w-0">
        {/* Tablet Explorer Toggle (768px - 1279px) */}
        <button
          type="button"
          onClick={onToggleExplorer}
          aria-expanded={isExplorerOpen}
          aria-label="Toggle workspace file explorer"
          className="hidden md:inline-flex xl:hidden items-center gap-1.5 px-2.5 py-1 border border-[var(--dev-line-strong)] rounded-[var(--dev-radius)] text-xs dev-mono text-[var(--dev-text)] hover:border-[var(--dev-accent)] hover:text-[var(--dev-accent)] transition-colors focus-visible:outline-2 focus-visible:outline-[var(--dev-accent)]"
        >
          <span>{isExplorerOpen ? '✕' : '☰'}</span>
          <span>Files</span>
        </button>

        {/* Crosshair Mark + Breadcrumb Path */}
        <Link
          to="/dev"
          className="flex items-center gap-2 min-w-0 group focus-visible:outline-2 focus-visible:outline-[var(--dev-accent)] rounded-[var(--dev-radius)]"
          aria-label="Dev side workspace root"
        >
          <span
            className="w-2.5 h-2.5 border border-[var(--dev-accent)] flex items-center justify-center shrink-0"
            aria-hidden="true"
          >
            <span className="w-1 h-1 bg-[var(--dev-accent)]" />
          </span>
          <span className="dev-mono text-xs text-[var(--dev-muted)] truncate">
            <span className="text-[var(--dev-text)] font-medium group-hover:text-[var(--dev-accent)] transition-colors">
              sarvesh
            </span>
            <span className="mx-1.5 opacity-50">/</span>
            <span className="hidden sm:inline text-[var(--dev-muted)]">dev-side</span>
            <span className="hidden sm:inline mx-1.5 opacity-50">/</span>
            <span className="text-[var(--dev-accent)] font-medium">{breadcrumb}</span>
          </span>
        </Link>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {onOpenPalette && (
          <button
            type="button"
            onClick={onOpenPalette}
            aria-label="Open quick jump command palette (Ctrl+K)"
            className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 border border-[var(--dev-line)] bg-[var(--dev-bg)] hover:border-[var(--dev-line-strong)] rounded-[var(--dev-radius)] text-[11px] dev-mono text-[var(--dev-muted)] hover:text-[var(--dev-text)] transition-colors focus-visible:outline-2 focus-visible:outline-[var(--dev-accent)]"
          >
            <span>Jump</span>
            <kbd className="px-1 py-0.2 bg-[var(--dev-surface)] border border-[var(--dev-line)] text-[10px] rounded-[2px]">
              Ctrl K
            </kbd>
          </button>
        )}

        {/* CoinSwitch Return Control (§D6) */}
        <button
          type="button"
          onClick={onSwitchToDesign}
          data-portal-trigger="to-design"
          aria-label="Switch to design side"
          className="inline-flex items-center gap-2 px-3 py-1.5 bg-[var(--dev-surface)] border border-[var(--dev-line-strong)] hover:border-[var(--dev-accent)] rounded-[var(--dev-radius)] text-xs font-semibold text-[var(--dev-text)] hover:text-[var(--dev-accent)] transition-colors group focus-visible:outline-2 focus-visible:outline-[var(--dev-accent)] cursor-pointer"
        >
          {/* Coin icon: flips on hover/focus via rotateY */}
          <span
            className="relative w-4 h-4 rounded-full border border-[var(--dev-line-strong)] overflow-hidden inline-flex shrink-0 transition-transform duration-500 group-hover:[transform:rotateY(180deg)] group-focus-visible:[transform:rotateY(180deg)]"
            style={{ transformStyle: 'preserve-3d' }}
            aria-hidden="true"
          >
            <span className="w-1/2 h-full bg-[#EEE7D7]" />
            <span className="w-1/2 h-full bg-[#FF4F12]" />
          </span>
          <span>Switch to design side</span>
        </button>
      </div>
    </header>
  );
}
