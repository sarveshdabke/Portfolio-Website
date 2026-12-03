import React, { useState, useRef, useEffect } from 'react';
import Header from './Header';
import Footer from './Footer';
import GridOverlay from './GridOverlay';
import SmoothScrollProvider from './SmoothScroll';
import Cursor from '../ui/Cursor';
import Splash, { detectSplashMode } from '../splash/Splash';
import IndexMenu from './IndexMenu';
import SectionRail from './SectionRail';
import Toolbar from '../ui/Toolbar';

export default function Layout({ children, currentTheme = 'paper' }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSplashActive, setIsSplashActive] = useState(() => detectSplashMode() !== 'off');
  const appShellRef = useRef(null);

  useEffect(() => {
    if (appShellRef.current) {
      appShellRef.current.inert = isSplashActive;
    }
  }, [isSplashActive]);

  return (
    <SmoothScrollProvider>
      {/* First-visit designer signature splash (§Z1, §Z2) */}
      <Splash onActiveChange={setIsSplashActive} />

      <div
        ref={appShellRef}
        inert={isSplashActive || undefined}
        data-theme={currentTheme}
        className="min-h-screen flex flex-col bg-[var(--color-bg)] text-[var(--color-ink)] selection:bg-[var(--color-signal)] selection:text-white relative transition-colors duration-500"
      >

        {/* Custom Registration Crosshair Cursor */}
        <Cursor />

        {/* Fullscreen Overlay Menu / Drawer */}
        <IndexMenu isOpen={isMenuOpen} onClose={() => setIsMenuOpen(false)} />

        {/* Paper Grain Overlay */}
        <div className="paper-grain" />

        {/* Diagnostic 12-Column Grid (G key) */}
        <GridOverlay />

        {/* Designer Quick Toolbar (§R3-9) */}
        <Toolbar />

        {/* Persistent Redesigned Header */}
        <Header
          isMenuOpen={isMenuOpen}
          onToggleMenu={() => setIsMenuOpen((prev) => !prev)}
        />

        {/* Right Section Rail / Mobile Progress */}
        <SectionRail />

        {/* Page Content */}
        <main className="flex-1 pt-16">
          {children}
        </main>

        {/* Persistent Footer */}
        <Footer />
      </div>
    </SmoothScrollProvider>
  );
}
