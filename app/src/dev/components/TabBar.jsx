import React from 'react';
import { Link, useLocation } from 'react-router-dom';

/**
 * TabBar (§X5, R6-4)
 * Shows open workspace files as accessible route tabs with close affordance.
 */
export default function TabBar({ tabs = [], onCloseTab }) {
  const location = useLocation();

  if (!tabs.length) return null;

  return (
    <div
      role="navigation"
      aria-label="Open editor tabs"
      className="h-9 bg-[var(--dev-panel)] border-b border-[var(--dev-line)] flex items-stretch overflow-x-auto shrink-0 no-scrollbar"
    >
      {tabs.map((tab) => {
        const active = location.pathname === tab.path;
        return (
          <div
            key={tab.path}
            className={`group flex items-center border-r border-[var(--dev-line)] shrink-0 transition-colors ${
              active
                ? 'bg-[var(--dev-bg)] text-[var(--dev-text)] border-t-2 border-t-[var(--dev-accent)]'
                : 'bg-[var(--dev-panel)] text-[var(--dev-muted)] hover:bg-[var(--dev-surface)] hover:text-[var(--dev-text)]'
            }`}
          >
            <Link
              to={tab.path}
              aria-current={active ? 'page' : undefined}
              className="px-3 py-1.5 text-xs dev-mono whitespace-nowrap focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[var(--dev-accent)]"
            >
              {tab.label}
            </Link>
            {tabs.length > 1 && tab.path !== '/dev' && onCloseTab && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onCloseTab(tab.path);
                }}
                aria-label={`Close tab ${tab.label}`}
                className="min-w-[32px] min-h-[32px] flex items-center justify-center text-xs dev-mono opacity-65 hover:opacity-100 hover:text-[var(--dev-accent)] focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-[var(--dev-accent)]"
              >
                ×
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}
