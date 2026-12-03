import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import Crosshair from '../ui/Crosshair';

export default function Header({ onToggleMenu, isMenuOpen }) {
  const location = useLocation();

  const navLinks = [
    { label: 'Work', path: '/work', num: '1' },
    { label: 'About', path: '/about', num: '2' },
    { label: 'Contact', path: '/contact', num: '3' },
  ];

  return (
    <header className="fixed top-0 left-0 w-full z-50 px-4 md:px-8 py-3.5 border-b border-[var(--color-hairline)] bg-[var(--color-bg)]/90 backdrop-blur-md transition-colors duration-500 flex items-center justify-between">
      {/* Left: Brand / Home Link */}
      <Link
        to="/"
        className="flex items-center gap-2.5 font-display text-sm md:text-base font-black tracking-tight uppercase hover:text-[var(--color-signal)] transition-colors focus-visible:outline-2 focus-visible:outline-[var(--color-signal)]"
        aria-label="Sarvesh Dabke Home"
      >
        <Crosshair size={14} color="var(--color-signal)" />
        <span>Sarvesh Dabke</span>
      </Link>

      {/* Desktop Persistent Primary Navigation (>= 1024px) */}
      <nav className="hidden lg:flex items-center gap-8" aria-label="Primary Navigation">
        {navLinks.map((link) => {
          const isActive = location.pathname === link.path || 
            (link.path === '/work' && location.pathname.startsWith('/work/'));

          return (
            <Link
              key={link.path}
              to={link.path}
              aria-current={isActive ? 'page' : undefined}
              className={`text-sm py-1 flex items-center gap-1.5 transition-all relative font-semibold ${
                isActive
                  ? 'text-[var(--color-signal)] border-b-2 border-[var(--color-signal)]'
                  : 'text-[var(--color-ink)] hover:text-[var(--color-signal)]'
              }`}
            >
              {isActive && <span className="text-[10px]">⌖</span>}
              <span className="opacity-50 text-xs font-mono">{link.num}</span>
              <span>{link.label}</span>
            </Link>
          );
        })}

        {/* Secondary All Projects Drawer Trigger */}
        <button
          onClick={onToggleMenu}
          className="ml-4 px-3 py-1 border border-[var(--color-hairline)] text-xs font-semibold text-[var(--color-ink)] hover:border-[var(--color-signal)] hover:text-[var(--color-signal)] transition-colors flex items-center gap-1.5"
          aria-expanded={isMenuOpen}
          aria-label="Toggle all projects drawer"
        >
          <span className="w-1.5 h-1.5 bg-[var(--color-signal)]" />
          <span>{isMenuOpen ? 'Close' : 'All projects (6)'}</span>
        </button>
      </nav>

      {/* Mobile Menu Trigger (< 1024px) */}
      <div className="lg:hidden flex items-center gap-3">
        <button
          onClick={onToggleMenu}
          className="px-3 py-1.5 border border-[var(--color-hairline)] text-xs font-semibold hover:border-[var(--color-signal)] hover:text-[var(--color-signal)] transition-colors flex items-center gap-1.5"
          aria-expanded={isMenuOpen}
          aria-label="Toggle navigation menu"
        >
          <span className="w-1.5 h-1.5 bg-[var(--color-signal)]" />
          <span>{isMenuOpen ? 'Close' : 'Menu'}</span>
        </button>
      </div>
    </header>
  );
}
