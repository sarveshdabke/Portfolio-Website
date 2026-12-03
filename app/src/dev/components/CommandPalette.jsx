import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import devProjects from '../../data/devProjects.json';

/**
 * CommandPalette (Ctrl/Cmd + K) — R6-6 D5
 * Keyboard accessible quick jump to /dev pages, projects, or switch back to design side.
 */
export default function CommandPalette({ isOpen, onClose, onSwitchToDesign }) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef(null);
  const navigate = useNavigate();

  const items = [
    { id: 'home', label: 'README.md — All developer projects', hint: '/dev', action: () => navigate('/dev') },
    ...devProjects.map((p) => ({
      id: p.slug,
      label: `projects/${p.slug}.md — ${p.name}`,
      hint: p.stack.slice(0, 3).join(', '),
      action: () => navigate(`/dev/${p.slug}`),
    })),
    { id: 'about', label: 'about.md — Education, internships & skills', hint: '/dev/about', action: () => navigate('/dev/about') },
    { id: 'contact', label: 'contact.md — Email & channels', hint: '/dev/contact', action: () => navigate('/dev/contact') },
    { id: 'switch', label: 'Switch to design side', hint: 'Portal', action: () => onSwitchToDesign?.() },
  ];

  const filtered = query.trim()
    ? items.filter(
        (it) =>
          it.label.toLowerCase().includes(query.toLowerCase()) ||
          it.hint.toLowerCase().includes(query.toLowerCase())
      )
    : items;

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setActiveIndex(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [isOpen]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  if (!isOpen) return null;

  const execute = (item) => {
    onClose();
    item.action();
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (filtered.length ? (prev + 1) % filtered.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (filtered.length ? (prev - 1 + filtered.length) % filtered.length : 0));
    } else if (e.key === 'Enter' && filtered[activeIndex]) {
      e.preventDefault();
      execute(filtered[activeIndex]);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Quick command palette"
      className="fixed inset-0 z-50 bg-black/70 flex items-start justify-center pt-20 px-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-[var(--dev-panel)] border border-[var(--dev-line-strong)] rounded-[var(--dev-radius)] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        <div className="p-3 border-b border-[var(--dev-line)] flex items-center gap-2">
          <span className="dev-mono text-xs text-[var(--dev-accent)]">›</span>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to file, project, or switch side..."
            aria-label="Filter workspace commands"
            className="w-full bg-transparent text-sm text-[var(--dev-text)] placeholder:text-[var(--dev-dim)] focus:outline-none dev-mono"
          />
          <button
            type="button"
            onClick={onClose}
            className="dev-mono text-[11px] text-[var(--dev-muted)] hover:text-[var(--dev-text)] px-1.5 py-0.5 border border-[var(--dev-line)] rounded-[2px]"
          >
            Esc
          </button>
        </div>

        <ul role="listbox" aria-label="Workspace navigation results" className="max-h-72 overflow-y-auto p-1.5">
          {filtered.length === 0 ? (
            <li className="px-3 py-4 text-xs dev-mono text-[var(--dev-dim)]">No matching file or command.</li>
          ) : (
            filtered.map((item, idx) => (
              <li key={item.id}>
                <button
                  type="button"
                  role="option"
                  aria-selected={idx === activeIndex}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => execute(item)}
                  className={`w-full px-3 py-2 text-left flex items-center justify-between gap-2 rounded-[2px] text-xs dev-mono transition-colors ${
                    idx === activeIndex
                      ? 'bg-[var(--dev-accent-soft)] text-[var(--dev-text)] border-l-2 border-[var(--dev-accent)]'
                      : 'text-[var(--dev-muted)] hover:bg-[var(--dev-hover)]'
                  }`}
                >
                  <span className="truncate">{item.label}</span>
                  <span className="text-[10px] text-[var(--dev-dim)] shrink-0">{item.hint}</span>
                </button>
              </li>
            ))
          )}
        </ul>
      </div>
    </div>
  );
}
