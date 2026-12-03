import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { projects, siteConfig, features } from '../data/content';
import devProjects from '../data/devProjects.json';
import CropMarks from '../components/ui/CropMarks';
import Crosshair from '../components/ui/Crosshair';
import CoinSwitch from '../components/ui/CoinSwitch';
import { usePortal, prefetchDevWorkspace } from '../components/motion/PortalContext';

/**
 * Interactive Site Map Page (§R4-8)
 * - Route: /site-map
 * - Flow chart style showing site architecture, page contents, and navigation edges.
 * - Interactive guided journeys: "Looking at the work", "Learning about me", "Getting in touch".
 * - Data-driven from projects in content.js.
 */
export default function SiteMap() {
  const [activeJourney, setActiveJourney] = useState('all'); // 'all' | 'work' | 'about' | 'contact'
  const portal = usePortal();

  const journeys = [
    { id: 'all', label: 'All Pages' },
    { id: 'work', label: 'Looking at Work', path: ['/', '/work', 'projects', '/contact'] },
    { id: 'about', label: 'Learning About Me', path: ['/', '/about', '/contact'] },
    { id: 'contact', label: 'Getting in Touch', path: ['/', '/contact'] },
  ];

  const pages = [
    {
      id: '/',
      title: 'Home',
      color: '#EEE7D7',
      text: '#121110',
      tag: '01 ENTRY',
      desc: 'Poster desk, selected work plates, short intro, full project directory.',
      back: 'Direct entry point · Brand logo link',
      links: [
        { label: 'Selected Work', to: '/work' },
        { label: 'About', to: '/about' },
        { label: 'Contact', to: '/contact' },
      ],
    },
    {
      id: '/work',
      title: 'All Work',
      color: '#121110',
      text: '#EEE7D7',
      tag: '02 DIRECTORY',
      desc: 'All 6 projects with List and Grid toggle, category filters.',
      back: '← Home logo · Header navigation',
      links: projects.map((p) => ({ label: p.title, to: `/work/${p.slug}` })),
    },
    {
      id: '/about',
      title: 'About Me',
      color: '#EEE7D7',
      text: '#121110',
      tag: '03 PROFILE',
      desc: 'Binary-digit canvas portrait, verified background & education, internship timeline, tools.',
      back: '← Home logo · Header navigation',
      links: [{ label: 'Contact Me', to: '/contact' }],
    },
    {
      id: '/contact',
      title: 'Contact',
      color: '#FF4F12',
      text: '#121110',
      tag: '04 DISPATCH',
      desc: 'Magnetic email address, Dombivli location clock, verified GitHub, LinkedIn, and Instagram links.',
      back: '← Home logo · Header navigation',
      links: [{ label: 'View Work', to: '/work' }],
      externalLinks: [
        { label: 'Email', handle: siteConfig.email, href: `mailto:${siteConfig.email}` },
        ...siteConfig.socials.map((s) => ({
          label: s.label,
          handle: s.handle,
          href: s.url,
        })),
      ],
    },
  ];

  const isHighlighted = (pageId) => {
    if (activeJourney === 'all') return true;
    const current = journeys.find((j) => j.id === activeJourney);
    if (!current) return true;
    if (pageId === 'projects') return current.path.includes('projects');
    return current.path.includes(pageId);
  };

  return (
    <div data-theme="darker-paper" className="w-full min-h-screen bg-[#E2D9C3] text-[#121110] px-4 md:px-8 py-12 transition-colors">
      <div className="max-w-[1920px] mx-auto">
        {/* Top Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 mb-8 border-b border-[#121110]/20 gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-[var(--color-signal)] font-bold mb-1">
              <Crosshair size={13} color="var(--color-signal)" />
              <span>Site architecture & navigation flow</span>
            </div>
            <h1 className="text-3xl md:text-5xl font-black uppercase tracking-tight font-display">
              Site map & user flow
            </h1>
          </div>

          {/* Guided Journey Selectors */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="opacity-90 uppercase mr-1 text-[11px] font-semibold">Highlight path:</span>
            {journeys.map((j) => (
              <button
                key={j.id}
                onClick={() => setActiveJourney(j.id)}
                className={`px-3 py-1.5 border font-semibold text-xs transition-colors ${
                  activeJourney === j.id
                    ? 'bg-[#121110] text-[#EEE7D7] border-[#121110]'
                    : 'border-[#121110]/30 hover:border-[#121110]'
                }`}
              >
                {j.label}
              </button>
            ))}
          </div>
        </div>

        {/* Primary Page Nodes Flow */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {pages.map((p) => {
            const active = isHighlighted(p.id);
            return (
              <div
                key={p.id}
                style={{ backgroundColor: p.color, color: p.text }}
                className={`p-6 border border-[#121110]/20 shadow-lg relative flex flex-col justify-between transition-all duration-300 ${
                  active ? 'opacity-100 scale-100' : 'opacity-35 scale-95'
                }`}
              >
                <CropMarks size={12} className="absolute inset-2" />
                <div>
                  <div className="flex items-center justify-between font-mono text-[10px] uppercase opacity-95 mb-3">
                    <span>{p.tag}</span>
                    <span className="font-bold">{p.id}</span>
                  </div>
                  <h2 className="text-2xl font-black uppercase tracking-tight mb-2 font-display">
                    {p.title}
                  </h2>
                  <p className="text-xs leading-relaxed opacity-95 mb-6">
                    {p.desc}
                  </p>
                </div>

                <div className="pt-4 border-t border-current/15 text-xs">
                  {p.externalLinks && p.externalLinks.length > 0 && (
                    <div className="mb-4 pb-3 border-b border-current/10">
                      <div className="opacity-95 text-[10px] uppercase mb-1.5 font-bold">External channels:</div>
                      <div className="flex flex-col gap-1 text-[11px]">
                        {p.externalLinks.map((ext, idx) => (
                          <a
                            key={idx}
                            href={ext.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="underline opacity-90 hover:opacity-100 flex items-center justify-between"
                            aria-label={`${ext.label}: ${ext.handle} (External Link)`}
                          >
                            <span>{ext.label} ({ext.handle})</span>
                            <span className="text-[10px] font-semibold">↗ (ext)</span>
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                  <div className="opacity-95 text-[10px] uppercase mb-1">Return paths:</div>
                  <div className="text-[11px] mb-4 opacity-95">{p.back}</div>
                  <Link
                    to={p.id}
                    className="inline-flex items-center gap-2 px-3 py-1.5 border border-current font-semibold text-xs hover:bg-current hover:text-[var(--color-bg)] transition-colors"
                  >
                    <span>Visit page</span>
                    <span>→</span>
                  </Link>
                </div>
              </div>
            );
          })}
        </div>

        {/* Project Case Studies Branch */}
        <div
          data-theme="work"
          className={`p-6 md:p-8 bg-[#121110] text-[#EEE7D7] border border-white/20 shadow-2xl relative transition-all duration-300 ${
            isHighlighted('projects') ? 'opacity-100' : 'opacity-35'
          }`}
        >
          <CropMarks size={16} className="absolute inset-3" />
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 mb-6 border-b border-white/15 gap-2">
            <div>
              <span className="text-xs uppercase text-[#FF6B35] font-bold">
                Case studies · 6 individual project pages (/work/:slug)
              </span>
              <p className="text-xs opacity-90 mt-1">
                Each project features 6-stage process writing, interactive specimen plates, natural aspect media, item-level Design notes panels, and prev/next navigation.
              </p>
            </div>
            <div className="text-xs opacity-90">
              Return: All work · Browser back · Header
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
            {projects.map((proj) => (
              <Link
                key={proj.slug}
                to={`/work/${proj.slug}`}
                className="p-4 border border-white/15 bg-white/5 hover:border-[#FF6B35] hover:bg-white/10 transition-all group"
              >
                <div className="flex items-center justify-between text-[10px] opacity-90 uppercase mb-1 font-mono">
                  <span>Plate {proj.index}</span>
                  <span className="text-[#FF6B35] font-bold">{proj.index}</span>
                </div>
                <div className="text-sm font-bold text-white group-hover:text-[#FF6B35] transition-colors uppercase font-display">
                  {proj.title}
                </div>
                <div className="text-[11px] opacity-85 mt-1">{proj.category}</div>
              </Link>
            ))}
          </div>
        </div>

        {/* Portal Edge & Second Cluster: Dev Side (§R6-8 M1) */}
        {features.devSide && (
          <div className="mt-10 space-y-6">
            {/* Labelled Portal Transition Edge */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 py-4 border-y border-dashed border-[#121110]/30 text-xs">
              <span className="font-semibold text-[#121110]/80">Portal edge:</span>
              <span className="px-3 py-1 bg-[#EEE7D7] border border-[#121110]/20 font-medium">
                Switch to dev side ⇄ Switch to design side
              </span>
              <CoinSwitch targetSide="dev" variant="compact" />
            </div>

            {/* Dev Side Cluster */}
            <div className="p-6 md:p-8 bg-[#121110] text-[#EEE7D7] border border-[#FF6B35]/40 shadow-2xl relative">
              <CropMarks size={16} className="absolute inset-3" />
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 mb-6 border-b border-white/15 gap-2">
                <div>
                  <span className="text-xs uppercase text-[#FF6B35] font-bold">
                    Dev side cluster · Code-editor workspace (/dev/*)
                  </span>
                  <p className="text-xs opacity-75 mt-1">
                    Isolated dark workspace showcasing 6 GitHub software & automation repositories, developer CV profile, and contact channels.
                  </p>
                </div>
                <div className="text-xs opacity-75">
                  Return: TitleBar CoinSwitch · Explorer · StatusBar · Browser Back
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6 text-xs">
                {[
                  { path: '/dev', title: 'README.md (/dev)', desc: 'Workspace home with 6 project overview cards.' },
                  { path: '/dev/about', title: 'about.md (/dev/about)', desc: 'B.Sc. Computer Science education, internships, CV skills & training.' },
                  { path: '/dev/contact', title: 'contact.md (/dev/contact)', desc: 'Email, GitHub, LinkedIn, and design Instagram channel.' },
                ].map((node) => (
                  <button
                    key={node.path}
                    type="button"
                    onClick={(e) => {
                      const r = e.currentTarget.getBoundingClientRect();
                      portal?.triggerPortal({
                        targetPath: node.path,
                        direction: 'to-dev',
                        origin: { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) },
                      });
                    }}
                    onMouseEnter={() => prefetchDevWorkspace().catch(() => {})}
                    className="p-4 border border-white/15 bg-white/5 hover:border-[#FF6B35] text-left transition-all cursor-pointer group"
                  >
                    <div className="font-mono text-xs text-[#FF6B35] font-semibold">{node.title}</div>
                    <div className="text-[11px] opacity-80 mt-1">{node.desc}</div>
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
                {devProjects.map((dp) => (
                  <button
                    key={dp.slug}
                    type="button"
                    onClick={(e) => {
                      const r = e.currentTarget.getBoundingClientRect();
                      portal?.triggerPortal({
                        targetPath: `/dev/${dp.slug}`,
                        direction: 'to-dev',
                        origin: { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) },
                      });
                    }}
                    onMouseEnter={() => prefetchDevWorkspace().catch(() => {})}
                    className="p-4 border border-white/15 bg-white/5 hover:border-[#FF6B35] text-left transition-all cursor-pointer group"
                  >
                    <div className="font-mono text-[11px] text-[#FF6B35]">/dev/{dp.slug}</div>
                    <div className="text-sm font-bold text-white group-hover:text-[#FF6B35] transition-colors mt-1 font-display">
                      {dp.name}
                    </div>
                    <div className="text-[11px] opacity-75 mt-1 line-clamp-2">{dp.oneLiner}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
