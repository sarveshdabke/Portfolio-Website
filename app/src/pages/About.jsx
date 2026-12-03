import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Plate from '../components/ui/Plate';
import Label from '../components/ui/Label';
import CropMarks from '../components/ui/CropMarks';
import Crosshair from '../components/ui/Crosshair';
import BinaryPortrait from '../components/portrait/BinaryPortrait';
import ToolGlyph from '../components/ui/ToolGlyphs';
import { siteConfig, features } from '../data/content';
import devProjects from '../data/devProjects.json';
import { usePortal, prefetchDevWorkspace } from '../components/motion/PortalContext';

export default function About() {
  const [copiedToken, setCopiedToken] = useState(null);
  const portal = usePortal();

  const handleCopy = (val) => {
    navigator.clipboard.writeText(val);
    setCopiedToken(val);
    setTimeout(() => setCopiedToken(null), 2000);
  };

  const proofTokens = [
    { label: 'Paper Stock', value: '#EEE7D7', role: 'Default Background' },
    { label: 'Carbon Ink', value: '#121110', role: 'Primary Typographic Ink' },
    { label: 'Signal Orange', value: '#FF4F12', role: 'Press Registration Accent' },
    { label: 'Forest Green', value: '#1C5D48', role: 'Dabur Herbal Anchor' },
    { label: 'Muted Gold', value: '#BC9856', role: 'Dabur Heritage Accent' },
    { label: 'Juice Orange', value: '#F5A31A', role: 'Slice Society Citrus' },
    { label: 'Neon Magenta', value: '#FF007A', role: 'Undefined Streetwear' },
  ];

  const fontsUsed = [
    { name: 'Anybody Variable', role: 'Display Headings & Identity', weight: '100 - 900 Variable' },
    { name: 'Hanken Grotesk Variable', role: 'Global Body, Nav & Labels', weight: '100 - 900 Variable' },
    { name: 'JetBrains Mono', role: 'Matrix Digits & Coordinates', weight: 'Mono Variable' },
    { name: 'Poppins', role: 'Dabur Case Study Specimen', weight: '600 SemiBold' },
  ];

  return (
    <div className="w-full bg-[#EEE7D7] text-[#121110] min-h-screen">
      <div className="max-w-[1920px] mx-auto px-4 md:px-8 py-10">
        {/* Top Header */}
        <div className="flex items-center justify-between pb-6 border-b border-[var(--color-hairline)] text-xs">
          <div className="flex items-center gap-3">
            <Plate n="02" total="03" />
            <span className="text-[var(--color-signal)] font-bold">About Sarvesh Dabke</span>
          </div>
          <span className="opacity-65 hidden sm:inline-block">{siteConfig.location}</span>
        </div>

        {/* 1. Hero Stage: Typographic Statement + Interactive Binary Portrait (§T4) */}
        <div className="py-16 md:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center border-b border-[var(--color-hairline)]">
          <div className="lg:col-span-7 flex flex-col justify-center">
            <span className="text-xs uppercase tracking-wider text-[var(--color-signal)] mb-4 font-bold">
              Designer & React developer
            </span>
            <h1 className="text-4xl sm:text-6xl md:text-7xl font-black uppercase tracking-tight leading-[0.92] font-display">
              Designing brand identities & interfaces, backed by code.
            </h1>
            <p className="mt-8 text-base md:text-lg opacity-90 max-w-2xl leading-relaxed">
              {siteConfig.aboutIntro}
            </p>
          </div>

          <div className="lg:col-span-5 flex justify-center relative">
            <div className="relative">
              <BinaryPortrait size="large" interactive={true} />
              {/* Floating Tool Glyphs strictly on outer periphery (§T5, §W3) - never covering canvas or face */}
              <div className="hidden md:block pointer-events-none absolute -inset-10 z-10">
                <ToolGlyph tool="FRAME" className="absolute -top-4 -left-6" />
                <ToolGlyph tool="TEXT" className="absolute top-1/2 -right-8" />
                <ToolGlyph tool="PEN" className="absolute -bottom-6 -left-4" />
              </div>
            </div>
          </div>
        </div>

        {/* 2. Facts Block */}
        <section className="py-12 border-t border-[var(--color-hairline)]">
          <h2 className="text-xs uppercase tracking-wider text-[var(--color-signal)] mb-6 font-bold">
            Verified background &amp; education
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-xs">
            <div className="p-5 border border-[var(--color-hairline)] bg-black/5">
              <span className="opacity-85 block uppercase text-[10px]">Location</span>
              <strong className="mt-1 block text-sm">{siteConfig.location}</strong>
            </div>
            <div className="p-5 border border-[var(--color-hairline)] bg-black/5">
              <span className="opacity-85 block uppercase text-[10px]">Degree</span>
              <strong className="mt-1 block text-sm">{siteConfig.education.degree}</strong>
              <span className="text-[11px] opacity-85">{siteConfig.education.institution} ({siteConfig.education.duration})</span>
            </div>
            <div className="p-5 border border-[var(--color-hairline)] bg-black/5">
              <span className="opacity-85 block uppercase text-[10px]">Technical Tools</span>
              <span className="mt-1 block text-[11px] leading-relaxed">
                {siteConfig.tools.join(' · ')}
              </span>
            </div>
            <div className="p-5 border border-[var(--color-hairline)] bg-black/5">
              <span className="opacity-85 block uppercase text-[10px]">Email</span>
              <strong className="mt-1 block text-sm text-[var(--color-signal)] truncate">{siteConfig.email}</strong>
            </div>
          </div>
        </section>

        {/* Find Me & Online Channels (§W1 & R5-1) */}
        <section className="py-8 border-t border-[var(--color-hairline)]">
          <h2 className="text-xs uppercase tracking-wider text-[var(--color-signal)] mb-4 font-bold flex items-center gap-2">
            <span className="w-2 h-2 bg-[var(--color-signal)]" />
            <span>Find me &amp; online presence</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            <a
              href={`mailto:${siteConfig.email}`}
              className="p-4 border border-[var(--color-hairline)] bg-black/5 hover:border-[var(--color-signal)] hover:bg-black/10 transition-colors flex items-center justify-between group"
              data-cursor="Open"
              aria-label={`Email: ${siteConfig.email}`}
            >
              <div>
                <span className="opacity-85 block uppercase text-[10px]">Direct dispatch</span>
                <strong className="mt-1 block text-sm group-hover:text-[var(--color-signal)] transition-colors truncate">Email</strong>
                <span className="text-[11px] opacity-85 truncate block">{siteConfig.email}</span>
              </div>
              <span className="text-base group-hover:text-[var(--color-signal)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform">↗</span>
            </a>
            {siteConfig.socials.map((s) => (
              <a
                key={s.id}
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                className="p-4 border border-[var(--color-hairline)] bg-black/5 hover:border-[var(--color-signal)] hover:bg-black/10 transition-colors flex items-center justify-between group"
                data-cursor="Open"
                aria-label={`${s.label}: ${s.handle}`}
              >
                <div>
                  <span className="opacity-85 block uppercase text-[10px]">{s.label}</span>
                  <strong className="mt-1 block text-sm group-hover:text-[var(--color-signal)] transition-colors">{s.label}</strong>
                  <span className="text-[11px] opacity-85">{s.handle}</span>
                </div>
                <span className="text-base group-hover:text-[var(--color-signal)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform">↗</span>
              </a>
            ))}
          </div>
        </section>
      </div>

      {/* 3. Experience Log: Full-Bleed Forest Green Block per §R2-2 & §R2-6 */}
      <section className="w-full py-24 px-4 md:px-8 bg-[#1C5D48] text-[#F4EFE6] border-y border-white/20 transition-colors">
        <div className="max-w-5xl mx-auto">
          <div className="flex items-center justify-between pb-6 mb-12 border-b border-white/20 text-xs">
            <div className="flex items-center gap-3">
              <span className="w-2 h-2 bg-[#E8CC90]" />
              <h2 className="text-[#E8CC90] uppercase tracking-wider font-bold text-xs m-0">Professional internships timeline</h2>
            </div>
            <span className="opacity-90 hidden sm:inline-block font-mono text-[11px]">2025 – 2026</span>
          </div>

          <div className="space-y-16">
            {siteConfig.experience.map((exp, idx) => (
              <div key={idx} className="relative pl-6 sm:pl-10 border-l-2 border-[#E8CC90]">
                <div className="absolute -left-[9px] top-0 w-4 h-4 bg-[#E8CC90] rounded-none border-2 border-[#1C5D48]" />

                <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 mb-3">
                  <h3 className="text-2xl sm:text-4xl font-black uppercase tracking-tight font-display">
                    {exp.company}
                  </h3>
                  <span className="font-mono text-xs text-[#E8CC90] font-semibold">
                    {exp.period}
                  </span>
                </div>

                <div className="text-sm font-semibold text-white/90 mb-4">
                  {exp.role}
                </div>

                <ul className="space-y-2.5 text-sm sm:text-base text-white/90 leading-relaxed max-w-3xl">
                  {exp.points.map((pt, pIdx) => (
                    <li key={pIdx} className="flex items-start gap-3">
                      <span className="text-[#E8CC90] mt-1 font-bold">›</span>
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. "Also Builds Software" Strip (Secondary Projects from CV) */}
      <section className="w-full py-24 px-4 md:px-8 bg-[#EEE7D7] text-[#121110] border-b border-[var(--color-hairline)]">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between pb-6 mb-10 border-b border-[var(--color-hairline)] text-xs">
            <div className="flex items-center gap-3">
              <span className="w-2 h-2 bg-[var(--color-signal)]" />
              <h2 className="text-[var(--color-signal)] uppercase tracking-wider font-bold text-xs m-0">Secondary software projects</h2>
            </div>
            <div className="flex items-center gap-4">
              <span className="opacity-60 hidden sm:inline-block">Full-stack & AI systems</span>
              {features.devSide && (
                <button
                  type="button"
                  data-portal-trigger="to-dev"
                  onClick={(e) => {
                    const r = e.currentTarget.getBoundingClientRect();
                    portal?.triggerPortal({
                      targetPath: '/dev',
                      direction: 'to-dev',
                      origin: { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) },
                    });
                  }}
                  onMouseEnter={() => prefetchDevWorkspace().catch(() => {})}
                  onFocus={() => prefetchDevWorkspace().catch(() => {})}
                  className="px-3 py-1 bg-[#121110] text-[#EEE7D7] hover:bg-[var(--color-signal)] hover:text-white font-semibold transition-colors cursor-pointer"
                >
                  See all developer projects →
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {devProjects.map((sp) => (
              <div
                key={sp.slug}
                className="p-6 border border-[var(--color-hairline)] bg-black/5 flex flex-col justify-between relative group hover:border-[var(--color-signal)] transition-colors"
              >
                <CropMarks size={10} className="absolute inset-2" />

                <div>
                  <div className="text-[11px] text-[var(--color-signal)] font-semibold mb-2">
                    {sp.status}
                  </div>
                  <h3 className="text-2xl font-black uppercase tracking-tight mb-3 font-display">
                    {sp.name}
                  </h3>
                  <p className="text-xs sm:text-sm opacity-80 leading-relaxed mb-6">
                    {sp.oneLiner}
                  </p>
                </div>

                <div>
                  <div className="flex flex-wrap gap-1.5 mb-6">
                    {sp.stack.slice(0, 5).map((st, sIdx) => (
                      <span
                        key={sIdx}
                        className="px-2 py-0.5 border border-[var(--color-hairline)] text-[11px] bg-black/5 font-medium"
                      >
                        {st}
                      </span>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-xs font-semibold pt-4 border-t border-[var(--color-hairline)]">
                    {features.devSide && (
                      <button
                        type="button"
                        onClick={(e) => {
                          const r = e.currentTarget.getBoundingClientRect();
                          portal?.triggerPortal({
                            targetPath: `/dev/${sp.slug}`,
                            direction: 'to-dev',
                            origin: { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) },
                          });
                        }}
                        onMouseEnter={() => prefetchDevWorkspace().catch(() => {})}
                        className="text-[var(--color-signal)] hover:underline cursor-pointer"
                      >
                        Open project →
                      </button>
                    )}
                    {sp.live?.url && (
                      <a
                        href={sp.live.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:text-[var(--color-signal)] underline flex items-center gap-1"
                      >
                        <span>Demo</span>
                        <span>↗</span>
                      </a>
                    )}
                    {sp.repoUrl && (
                      <a
                        href={sp.repoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:text-[var(--color-signal)] underline flex items-center gap-1"
                      >
                        <span>GitHub</span>
                        <span>↗</span>
                      </a>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Studio Design Sheet */}
      <section data-theme="darker-paper" className="w-full py-20 px-4 md:px-8 bg-[#E2D9C3] text-[#121110] border-b border-[var(--color-hairline)]">
        <div className="max-w-6xl mx-auto">
          <div className="text-xs uppercase tracking-wider text-[var(--color-signal)] mb-8 font-bold">
            Studio design sheet · Color & type tokens
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-4 mb-12">
            {proofTokens.map((t, idx) => (
              <div
                key={idx}
                onClick={() => handleCopy(t.value)}
                data-cursor="Copy"
                className="p-4 border border-[var(--color-hairline)] bg-[#EEE7D7] hover:border-[var(--color-signal)] transition-colors cursor-pointer relative group flex flex-col justify-between"
              >
                <CropMarks size={8} className="absolute inset-1" />
                <div>
                  <div
                    className="w-full h-14 border border-[var(--color-hairline)] mb-3"
                    style={{ backgroundColor: t.value }}
                  />
                  <div className="text-xs font-bold uppercase">{t.label}</div>
                  <div className="font-mono text-[11px] text-[var(--color-signal)] mt-1">{t.value}</div>
                </div>
                <div className="mt-3 font-mono text-[9px] uppercase tracking-wider text-[var(--color-signal)]">
                  {copiedToken === t.value ? '✓ COPIED' : 'COPY'}
                </div>
              </div>
            ))}
          </div>

          <div className="divide-y divide-[var(--color-hairline)] border-y border-[var(--color-hairline)]">
            {fontsUsed.map((f, i) => (
              <div key={i} className="py-4 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 text-xs">
                <div>
                  <strong className="text-[var(--color-signal)] font-mono mr-3">0{i + 1}</strong>
                  <span className="font-bold uppercase tracking-wider">{f.name}</span>
                </div>
                <div className="opacity-90">
                  {f.role} · {f.weight}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. End-of-Page Choices (§R2-4 Task 5) */}
      <div className="w-full py-16 px-4 md:px-8 bg-[#EEE7D7] text-[#121110]">
        <div className="max-w-4xl mx-auto grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-semibold text-center">
          <Link
            to="/work"
            className="p-4 border border-[#121110] bg-[#121110] text-[#EEE7D7] hover:bg-[var(--color-signal)] hover:text-white transition-colors"
          >
            Explore all work (6) →
          </Link>
          <Link
            to="/contact"
            className="p-4 border border-[#121110] bg-transparent text-[#121110] hover:bg-[#121110] hover:text-white transition-colors"
          >
            Contact dispatch →
          </Link>
          <Link
            to="/"
            className="p-4 border border-[#121110] bg-transparent text-[#121110] hover:bg-[#121110] hover:text-white transition-colors"
          >
            Return to proof desk →
          </Link>
        </div>
      </div>
    </div>
  );
}
