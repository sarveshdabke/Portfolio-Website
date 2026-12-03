import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { projects } from '../../data/content';
import CropMarks from '../ui/CropMarks';
import HoverPreview from '../ui/HoverPreview';

export default function IndexTeaser() {
  const [hoveredProject, setHoveredProject] = useState(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e) => {
    setMousePos({ x: e.clientX, y: e.clientY });
  };

  return (
    <section
      id="archive-teaser"
      data-theme="darker-paper"
      onMouseMove={handleMouseMove}
      className="w-full py-24 px-4 md:px-8 bg-[#E2D9C3] text-[#121110] border-b border-[var(--color-hairline)] relative transition-colors"
    >
      <CropMarks size={16} className="absolute inset-4 md:inset-8" />

      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 mb-8 border-b border-[#121110]/20 gap-4">
          <div className="flex items-center gap-3 font-mono text-xs uppercase tracking-widest font-bold">
            <span className="w-2 h-2 bg-[var(--color-signal)]" />
            <strong className="text-[var(--color-signal)]">04 ALL WORK</strong>
            <span className="opacity-50">/</span>
            <span>6 PROJECTS</span>
          </div>
          <Link
            to="/work"
            className="font-mono text-xs uppercase tracking-widest text-[#121110] font-bold hover:text-[var(--color-signal)] flex items-center gap-2"
          >
            <span>View All Projects</span>
            <span>→</span>
          </Link>
        </div>

        {/* Numbered Project List */}
        <div className="divide-y divide-[#121110]/15 border-y border-[#121110]/20">
          {projects.map((proj) => (
            <Link
              key={proj.slug}
              to={`/work/${proj.slug}`}
              onMouseEnter={() => setHoveredProject(proj)}
              onMouseLeave={() => setHoveredProject(null)}
              data-cursor="View"
              className="py-5 flex flex-col sm:flex-row sm:items-baseline justify-between group hover:pl-4 transition-all duration-200 relative z-20"
            >
              <div className="flex items-baseline gap-4 sm:gap-6">
                <span className="font-mono text-xs text-[var(--color-signal)] font-bold">
                  {proj.index}
                </span>
                <span className="text-xl sm:text-3xl font-black uppercase tracking-tight group-hover:text-[var(--color-signal)] transition-colors">
                  {proj.title}
                </span>
              </div>
              <div className="mt-1 sm:mt-0 font-mono text-xs uppercase tracking-widest opacity-65">
                {proj.category}
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Floating Image Preview on Hover */}
      {hoveredProject && <HoverPreview project={hoveredProject} mousePos={mousePos} />}
    </section>
  );
}
