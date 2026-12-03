import React, { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import devProjects from '../../data/devProjects.json';

const STACK_MARK = {
  'phishguard-ai': '#FF6B35',
  'astra-ai': '#E6C78A',
  'website-scanner': '#9DC183',
  'applypulse': '#E0919E',
  'ai-reputation-manager': '#D8CFC0',
  'arogyalink': '#FF7849',
};

/**
 * Explorer (§X5, R6-4)
 * - File tree displaying README.md, projects/*.md (with stack color marks), about.md, contact.md
 * - Fixed 260px sidebar on xl (>= 1280px), slide-over drawer on 768–1279px (Esc closes)
 */
export default function Explorer({ isOpen, onClose }) {
  const location = useLocation();

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const isActive = (path) => location.pathname === path;

  const linkClass = (active) =>
    `flex items-center gap-2.5 px-3 py-1.5 text-xs dev-mono rounded-[var(--dev-radius)] transition-colors focus-visible:outline-2 focus-visible:outline-[var(--dev-accent)] ${
      active
        ? 'bg-[var(--dev-accent-soft)] text-[var(--dev-text)] border-l-2 border-[var(--dev-accent)] font-medium'
        : 'text-[var(--dev-muted)] hover:bg-[var(--dev-hover)] hover:text-[var(--dev-text)]'
    }`;

  const treeContent = (
    <nav aria-label="Developer workspace explorer" className="p-3 space-y-4 select-none">
      <div>
        <div className="px-2 pb-1.5 text-[11px] dev-mono uppercase tracking-wider text-[var(--dev-dim)] font-medium flex items-center justify-between">
          <span>Explorer</span>
          <span className="text-[10px]">workspace</span>
        </div>

        <ul className="space-y-0.5">
          <li>
            <Link
              to="/dev"
              onClick={() => onClose?.()}
              aria-current={isActive('/dev') ? 'page' : undefined}
              className={linkClass(isActive('/dev'))}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--dev-accent)] shrink-0" aria-hidden="true" />
              <span>README.md</span>
            </Link>
          </li>
        </ul>
      </div>

      <div>
        <div className="px-2 pb-1.5 text-[11px] dev-mono uppercase tracking-wider text-[var(--dev-dim)] font-medium">
          projects/ ({devProjects.length})
        </div>
        <ul className="space-y-0.5 pl-1 border-l border-[var(--dev-line)] ml-2.5">
          {devProjects.map((proj) => {
            const path = `/dev/${proj.slug}`;
            const active = isActive(path);
            return (
              <li key={proj.slug}>
                <Link
                  to={path}
                  onClick={() => onClose?.()}
                  aria-current={active ? 'page' : undefined}
                  className={linkClass(active)}
                >
                  <span
                    className="w-2 h-2 rounded-[2px] shrink-0"
                    style={{ backgroundColor: STACK_MARK[proj.slug] || 'var(--dev-muted)' }}
                    aria-hidden="true"
                  />
                  <span className="truncate">{proj.slug}.md</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>

      <div>
        <div className="px-2 pb-1.5 text-[11px] dev-mono uppercase tracking-wider text-[var(--dev-dim)] font-medium">
          profile/
        </div>
        <ul className="space-y-0.5">
          <li>
            <Link
              to="/dev/about"
              onClick={() => onClose?.()}
              aria-current={isActive('/dev/about') ? 'page' : undefined}
              className={linkClass(isActive('/dev/about'))}
            >
              <span className="w-1.5 h-1.5 bg-[var(--dev-syn-sand)] shrink-0" aria-hidden="true" />
              <span>about.md</span>
            </Link>
          </li>
          <li>
            <Link
              to="/dev/contact"
              onClick={() => onClose?.()}
              aria-current={isActive('/dev/contact') ? 'page' : undefined}
              className={linkClass(isActive('/dev/contact'))}
            >
              <span className="w-1.5 h-1.5 bg-[var(--dev-syn-sage)] shrink-0" aria-hidden="true" />
              <span>contact.md</span>
            </Link>
          </li>
        </ul>
      </div>
    </nav>
  );

  return (
    <>
      {/* Desktop Permanent Sidebar (>= 1280px) */}
      <aside className="hidden xl:block w-[260px] shrink-0 bg-[var(--dev-panel)] border-r border-[var(--dev-line)] dev-scroll-pane">
        {treeContent}
      </aside>

      {/* Tablet Overlay Drawer (768px - 1279px) */}
      {isOpen && (
        <div className="fixed inset-0 z-50 hidden md:flex xl:hidden" role="dialog" aria-modal="true" aria-label="Workspace files">
          <div className="fixed inset-0 bg-black/60" onClick={onClose} aria-hidden="true" />
          <aside className="relative z-10 w-[260px] max-w-[80vw] h-full bg-[var(--dev-panel)] border-r border-[var(--dev-line-strong)] dev-scroll-pane shadow-2xl">
            <div className="h-11 px-3 border-b border-[var(--dev-line)] flex items-center justify-between">
              <span className="dev-mono text-xs font-medium text-[var(--dev-text)]">Workspace Files</span>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close file explorer"
                className="px-2 py-0.5 text-xs dev-mono text-[var(--dev-muted)] hover:text-[var(--dev-text)] focus-visible:outline-2 focus-visible:outline-[var(--dev-accent)]"
              >
                Esc ✕
              </button>
            </div>
            {treeContent}
          </aside>
        </div>
      )}
    </>
  );
}
