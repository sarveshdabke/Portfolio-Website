import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { projects, features } from '../data/content';
import manifest from '../data/manifest.json';
import Plate from '../components/ui/Plate';
import CropMarks from '../components/ui/CropMarks';
import HoverPreview from '../components/ui/HoverPreview';
import ToolGlyph from '../components/ui/ToolGlyphs';
import CoinSwitch from '../components/ui/CoinSwitch';

export default function WorkIndex() {
  const [viewMode, setViewMode] = useState('list'); // 'list' | 'grid'
  const [activeFilter, setActiveFilter] = useState('all');
  const [hoveredProject, setHoveredProject] = useState(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  const categories = [
    { id: 'all', label: 'All Projects' },
    { id: 'brand', label: 'Brand Identity' },
    { id: 'posters', label: 'Posters & Prints' },
    { id: 'logos', label: 'Logos & Marks' },
    { id: 'interface', label: 'Interface Design' },
  ];

  const filteredProjects = projects.filter((p) => {
    if (activeFilter === 'all') return true;
    if (activeFilter === 'brand') return p.category.toLowerCase().includes('brand');
    if (activeFilter === 'posters') return p.category.toLowerCase().includes('poster') || p.category.toLowerCase().includes('print');
    if (activeFilter === 'logos') return p.category.toLowerCase().includes('logo') || p.category.toLowerCase().includes('marks');
    if (activeFilter === 'interface') return p.category.toLowerCase().includes('interface');
    return true;
  });

  const handleMouseMove = (e) => {
    setMousePos({ x: e.clientX, y: e.clientY });
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      className="w-full min-h-screen bg-[#121110] text-[#EEE7D7] px-4 md:px-8 py-12 relative transition-colors"
    >
      <div className="max-w-[1920px] mx-auto">
        {/* Top Header & Navigation Controls */}
        <div className="flex flex-col md:flex-row md:items-center justify-between pb-8 border-b border-white/15 gap-6 relative">
          <div className="hidden lg:block pointer-events-none absolute right-1/3 top-0">
            <ToolGlyph tool="FRAME" theme="dark" />
          </div>
          <div>
            <div className="flex items-center gap-3 mb-2">
              <Plate n="ALL" total="06" />
              <span className="text-xs uppercase tracking-wider text-[var(--color-signal)] font-bold">
                Archive directory
              </span>
            </div>
            <h1 className="text-4xl md:text-7xl font-black uppercase tracking-tight font-display">
              Work archive · 6 projects
            </h1>
          </div>

          {/* View Toggle */}
          <div className="flex items-center gap-2 self-start md:self-end text-xs">
            <span className="opacity-50 text-[11px] mr-2 uppercase">Layout:</span>
            <button
              onClick={() => setViewMode('list')}
              className={`px-3 py-1.5 border font-semibold transition-colors ${
                viewMode === 'list'
                  ? 'border-[var(--color-signal)] bg-[var(--color-signal)] text-[#121110] font-bold'
                  : 'border-white/25 hover:border-white text-white/90'
              }`}
            >
              List
            </button>
            <button
              onClick={() => setViewMode('grid')}
              className={`px-3 py-1.5 border font-semibold transition-colors ${
                viewMode === 'grid'
                  ? 'border-[var(--color-signal)] bg-[var(--color-signal)] text-[#121110] font-bold'
                  : 'border-white/25 hover:border-white text-white/90'
              }`}
            >
              Grid
            </button>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="py-6 flex flex-wrap gap-2 border-b border-white/15">
          {categories.map((cat) => {
            const count =
              cat.id === 'all'
                ? projects.length
                : projects.filter((p) => {
                    if (cat.id === 'brand') return p.category.toLowerCase().includes('brand');
                    if (cat.id === 'posters') return p.category.toLowerCase().includes('poster') || p.category.toLowerCase().includes('print');
                    if (cat.id === 'logos') return p.category.toLowerCase().includes('logo') || p.category.toLowerCase().includes('marks');
                    if (cat.id === 'interface') return p.category.toLowerCase().includes('interface');
                    return false;
                  }).length;

            const isActive = activeFilter === cat.id;

            return (
              <button
                key={cat.id}
                onClick={() => setActiveFilter(cat.id)}
                className={`text-xs px-3.5 py-1.5 border transition-colors flex items-center gap-2 font-semibold ${
                  isActive
                    ? 'border-[#FF7849] text-[#FF8C61] bg-[#FF4F12]/15'
                    : 'border-white/25 text-white/90 hover:border-white'
                }`}
              >
                <span>{cat.label}</span>
                <span className="opacity-90 text-[11px] font-mono">({count})</span>
              </button>
            );
          })}
        </div>

        {/* LIST VIEW */}
        {viewMode === 'list' && (
          <div className="divide-y divide-white/10 border-b border-white/15 py-4">
            {filteredProjects.map((proj) => (
              <Link
                key={proj.slug}
                to={`/work/${proj.slug}`}
                onMouseEnter={() => setHoveredProject(proj)}
                onMouseLeave={() => setHoveredProject(null)}
                data-cursor="View"
                className="py-8 flex flex-col md:flex-row md:items-baseline justify-between group hover:pl-6 transition-all duration-300 relative z-20"
              >
                <div className="flex flex-col sm:flex-row sm:items-baseline gap-4 sm:gap-8">
                  <span className="font-mono text-xs text-[var(--color-signal)] font-bold">
                    Plate {proj.index}
                  </span>
                  <div>
                    <h2 className="text-3xl sm:text-5xl md:text-6xl font-black uppercase tracking-tight group-hover:text-[var(--color-signal)] transition-colors font-display">
                      {proj.title}
                    </h2>
                    {proj.disclaimer && (
                      <span className="text-xs text-[var(--color-signal)] mt-1 block opacity-90">
                        {proj.disclaimer}
                      </span>
                    )}
                  </div>
                </div>

                <div className="mt-4 md:mt-0 flex items-center gap-6 text-xs opacity-75">
                  <span>{proj.category}</span>
                  <span className="text-[var(--color-signal)] font-bold group-hover:translate-x-2 transition-transform">
                    →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}

        {/* GRID VIEW */}
        {viewMode === 'grid' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 py-12">
            {filteredProjects.map((proj, idx) => {
              const heroData = manifest[proj.heroImage];
              const colSpan = idx % 3 === 0 ? 'lg:col-span-8' : idx % 3 === 1 ? 'lg:col-span-4' : 'lg:col-span-6';

              return (
                <Link
                  key={proj.slug}
                  to={`/work/${proj.slug}`}
                  data-cursor="View"
                  className={`${colSpan} group border border-white/15 p-6 bg-white/5 hover:border-[var(--color-signal)] transition-all duration-300 relative flex flex-col justify-between`}
                >
                  <CropMarks size={12} className="absolute inset-2" color="#FF4F12" />

                  <div>
                    <div className="flex items-center justify-between pb-4 mb-4 border-b border-white/10 font-mono text-xs uppercase">
                      <span className="text-[var(--color-signal)] font-bold">PLATE {proj.index}</span>
                      <span className="opacity-65">{proj.category}</span>
                    </div>

                    {heroData && (
                      <div className="overflow-hidden bg-black/40 mb-6 flex items-center justify-center p-2">
                        <img
                          src={heroData.src}
                          srcSet={heroData.srcset}
                          alt={heroData.alt}
                          className="max-h-72 w-auto object-contain group-hover:scale-105 transition-transform duration-500 misregister-hover"
                        />
                      </div>
                    )}

                    <h3 className="text-2xl md:text-3xl font-black uppercase tracking-tight group-hover:text-[var(--color-signal)] transition-colors">
                      {proj.title}
                    </h3>

                    {proj.disclaimer && (
                      <p className="font-mono text-[10px] text-[var(--color-signal)] uppercase tracking-wider mt-1">
                        {proj.disclaimer}
                      </p>
                    )}
                  </div>

                  <p className="mt-4 font-mono text-xs opacity-75 leading-relaxed">
                    {proj.summary}
                  </p>
                </Link>
              );
            })}
          </div>
        )}

        {/* Dev Side Portal Entry Footer Block (§R6-7 D6) */}
        {features.devSide && (
          <section className="mt-12 p-6 md:p-8 border border-white/15 bg-white/5 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <span className="text-xs uppercase tracking-wider font-bold text-[var(--color-signal)] block mb-1.5">
                Code & Automation
              </span>
              <h2 className="text-xl md:text-2xl font-black uppercase tracking-tight font-display">
                Also builds software: 6 developer projects on GitHub.
              </h2>
            </div>
            <CoinSwitch
              targetSide="dev"
              className="border-white/25 hover:border-[var(--color-signal)] shrink-0"
            />
          </section>
        )}

        {/* Floating Image Preview on Hover (List View) */}
        {viewMode === 'list' && hoveredProject && (
          <HoverPreview project={hoveredProject} mousePos={mousePos} />
        )}
      </div>
    </div>
  );
}
