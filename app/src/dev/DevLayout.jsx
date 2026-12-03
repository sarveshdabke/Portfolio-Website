import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/500.css';
import '@fontsource/ibm-plex-mono/600.css';
import './dev.css';
import DevTitleBar from './components/DevTitleBar';
import Explorer from './components/Explorer';
import TabBar from './components/TabBar';
import Outline from './components/Outline';
import StatusBar from './components/StatusBar';
import CommandPalette from './components/CommandPalette';
import DevTerminal from './components/DevTerminal';
import devProjects from '../data/devProjects.json';
import { getSideState } from '../data/sideStore';
import { usePortal } from '../components/motion/PortalContext';

function routeToMeta(pathname) {
  if (pathname === '/dev') return { label: 'README.md', breadcrumb: 'README.md', project: null };
  if (pathname === '/dev/about') return { label: 'about.md', breadcrumb: 'about.md', project: null };
  if (pathname === '/dev/contact') return { label: 'contact.md', breadcrumb: 'contact.md', project: null };
  if (pathname === '/dev/__components') return { label: 'components.preview', breadcrumb: '__components', project: null };

  const slug = pathname.replace('/dev/', '');
  const proj = devProjects.find((p) => p.slug === slug);
  if (proj) {
    return { label: `${proj.slug}.md`, breadcrumb: `projects / ${proj.slug}.md`, project: proj };
  }
  return { label: '404.md', breadcrumb: '404', project: null };
}

/**
 * DevLayout (§X5, §X6, R6-4)
 * Code-editor shell: TitleBar -> [Explorer | TabBar + Editor | Outline] -> StatusBar.
 * Zero design-side Lenis/Toolbar/Cursor/Portrait mounted.
 */
export default function DevLayout({
  children,
  outlineSections = [],
  onOpenPalette = null,
  onSwitchToDesign = null,
  bottomDrawer = null,
}) {
  const location = useLocation();
  const navigate = useNavigate();
  const portal = usePortal();
  const editorScrollRef = useRef(null);
  const [isExplorerOpen, setIsExplorerOpen] = useState(false);
  const [isPaletteOpen, setIsPaletteOpen] = useState(false);
  const [isTerminalOpen, setIsTerminalOpen] = useState(false);

  // Ctrl+K / Cmd+K opens quick command palette
  useEffect(() => {
    const onGlobalKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsPaletteOpen((p) => !p);
      }
    };
    window.addEventListener('keydown', onGlobalKey);
    return () => window.removeEventListener('keydown', onGlobalKey);
  }, []);

  const meta = routeToMeta(location.pathname);

  const [tabs, setTabs] = useState([{ path: '/dev', label: 'README.md' }]);

  useEffect(() => {
    const { label } = routeToMeta(location.pathname);
    setTabs((prev) => {
      if (prev.some((t) => t.path === location.pathname)) return prev;
      return [...prev, { path: location.pathname, label }];
    });
    if (editorScrollRef.current) {
      editorScrollRef.current.scrollTop = 0;
    }
  }, [location.pathname]);

  const handleCloseTab = (targetPath) => {
    setTabs((prev) => {
      const remaining = prev.filter((t) => t.path !== targetPath);
      if (location.pathname === targetPath && remaining.length > 0) {
        navigate(remaining[remaining.length - 1].path);
      }
      return remaining.length ? remaining : [{ path: '/dev', label: 'README.md' }];
    });
  };

  const handleSwitchDesign = (e) => {
    if (onSwitchToDesign) {
      onSwitchToDesign(e);
      return;
    }
    const { lastDesignRoute } = getSideState();
    const targetPath = lastDesignRoute || '/work';
    if (portal?.triggerPortal) {
      let origin = null;
      if (e?.currentTarget) {
        const r = e.currentTarget.getBoundingClientRect();
        origin = { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) };
      }
      portal.triggerPortal({ targetPath, direction: 'to-design', origin });
      return;
    }
    navigate(targetPath);
  };

  const primaryLanguage = meta.project?.languages?.[0]?.name || null;

  return (
    <div
      data-dev-root
      className="h-[100dvh] w-full bg-[var(--dev-bg)] text-[var(--dev-text)] selection:bg-[var(--dev-accent)] selection:text-[#121110] relative flex flex-col overflow-hidden"
    >
      <div className="dev-grain" aria-hidden="true" />

      {/* 1. Title Bar (Breadcrumb + Tablet Explorer + Palette + Coin Switch) */}
      <DevTitleBar
        breadcrumb={meta.breadcrumb}
        isExplorerOpen={isExplorerOpen}
        onToggleExplorer={() => setIsExplorerOpen((p) => !p)}
        onOpenPalette={onOpenPalette || (() => setIsPaletteOpen(true))}
        onSwitchToDesign={handleSwitchDesign}
      />

      {/* Mobile File Strip (< 768px single-column switcher replaces Explorer sidebar) */}
      <nav
        aria-label="Mobile workspace files"
        className="md:hidden bg-[var(--dev-panel)] border-b border-[var(--dev-line)] px-3 py-2 flex items-center gap-1.5 overflow-x-auto shrink-0 no-scrollbar"
      >
        {[
          { path: '/dev', label: 'README.md' },
          ...devProjects.map((p) => ({ path: `/dev/${p.slug}`, label: p.name })),
          { path: '/dev/about', label: 'about.md' },
          { path: '/dev/contact', label: 'contact.md' },
        ].map((item) => {
          const active = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              aria-current={active ? 'page' : undefined}
              className={`px-2.5 py-1 text-[11px] dev-mono whitespace-nowrap rounded-[var(--dev-radius)] border shrink-0 ${
                active
                  ? 'border-[var(--dev-accent)] bg-[var(--dev-accent-soft)] text-[var(--dev-text)] font-medium'
                  : 'border-[var(--dev-line)] text-[var(--dev-muted)]'
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* 2. Workspace Columns */}
      <div className="flex-1 flex min-h-0 relative z-10">
        {/* Left Explorer (Desktop sidebar & Tablet drawer) */}
        <Explorer isOpen={isExplorerOpen} onClose={() => setIsExplorerOpen(false)} />

        {/* Center Editor Pane */}
        <div className="flex-1 flex flex-col min-w-0 min-h-0">
          <TabBar tabs={tabs} onCloseTab={handleCloseTab} />

          <main
            ref={editorScrollRef}
            className="flex-1 dev-scroll-pane focus:outline-none"
          >
            {children}
          </main>

          {bottomDrawer || (
            <DevTerminal
              isOpen={isTerminalOpen}
              onClose={() => setIsTerminalOpen(false)}
              onSwitchToDesign={handleSwitchDesign}
            />
          )}
        </div>

        {/* Right Sticky Outline Panel (>= 1280px project pages only) */}
        {outlineSections.length > 0 && (
          <Outline sections={outlineSections} scrollContainerRef={editorScrollRef} />
        )}
      </div>

      {/* 3. Status Bar */}
      <StatusBar
        fileName={meta.label}
        primaryLanguage={primaryLanguage}
        fetchedAt={meta.project?.fetchedAt || devProjects[0]?.fetchedAt || '2026-12-01'}
        isTerminalOpen={isTerminalOpen}
        onToggleTerminal={() => setIsTerminalOpen((p) => !p)}
        onSwitchToDesign={handleSwitchDesign}
      />

      {/* Command Palette Overlay (Ctrl/Cmd + K) */}
      <CommandPalette
        isOpen={isPaletteOpen}
        onClose={() => setIsPaletteOpen(false)}
        onSwitchToDesign={handleSwitchDesign}
      />
    </div>
  );
}
