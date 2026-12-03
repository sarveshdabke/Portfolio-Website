import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useSmoothScroll } from './SmoothScroll';

export default function SectionRail() {
  const location = useLocation();
  const { scrollTo } = useSmoothScroll();
  const [activeSection, setActiveSection] = useState('hero');
  const [scrollProgress, setScrollProgress] = useState(0);

  const sections = [
    { id: 'hero', label: '01 Intro' },
    { id: 'selected-work', label: '02 Work' },
    { id: 'about-teaser', label: '03 About' },
    { id: 'archive-teaser', label: '04 All Work' },
    { id: 'contact-call', label: '05 Contact' },
  ];

  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? (scrollY / docHeight) * 100 : 0;
      setScrollProgress(progress);

      if (location.pathname !== '/') return;

      for (let i = sections.length - 1; i >= 0; i--) {
        const el = document.getElementById(sections[i].id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= window.innerHeight * 0.45) {
            setActiveSection(sections[i].id);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [location.pathname]);

  const handleNav = (id) => {
    const target = document.getElementById(id);
    if (target) {
      if (scrollTo) {
        scrollTo(target, { offset: -70 });
      } else {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  return (
    <>
      {/* Mobile Top Scroll Progress Bar */}
      <div className="fixed top-0 left-0 w-full h-[2px] z-[60] pointer-events-none lg:hidden">
        <div
          className="h-full bg-[var(--color-signal)] transition-all duration-75"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      {/* Desktop Home Section Rail (Positioned with 32px margin clear of content per §R4-9 S3) */}
      {location.pathname === '/' && (
        <aside
          className="hidden 2xl:flex fixed right-8 top-1/2 -translate-y-1/2 z-40 flex-col gap-3 font-mono text-[10px] tracking-widest uppercase select-none"
          aria-label="Section Navigation"
        >
          {sections.map((sec) => {
            const isActive = activeSection === sec.id;
            return (
              <button
                key={sec.id}
                onClick={() => handleNav(sec.id)}
                className={`flex items-center gap-2 py-1 px-1.5 transition-all text-right justify-end group ${
                  isActive
                    ? 'text-[var(--color-signal)] font-bold'
                    : 'text-[var(--color-ink)] opacity-40 hover:opacity-100'
                }`}
              >
                <span className="group-hover:translate-x-[-2px] transition-transform">
                  {sec.label}
                </span>
                <span
                  className={`w-1.5 h-1.5 rounded-none border border-current ${
                    isActive ? 'bg-[var(--color-signal)] scale-125' : 'bg-transparent'
                  }`}
                />
              </button>
            );
          })}
        </aside>
      )}
    </>
  );
}
