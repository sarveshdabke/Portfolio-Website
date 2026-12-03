import React from 'react';
import { Link } from 'react-router-dom';
import { projects } from '../../../data/content';
import CropMarks from '../../ui/CropMarks';

export default function NextProject({ currentSlug }) {
  const currentIndex = projects.findIndex((p) => p.slug === currentSlug);
  if (currentIndex === -1) return null;

  const prevIndex = (currentIndex - 1 + projects.length) % projects.length;
  const nextIndex = (currentIndex + 1) % projects.length;

  const prev = projects[prevIndex];
  const next = projects[nextIndex];

  return (
    <section className="mt-32 pt-16 border-t border-current/20">
      <div className="flex items-center justify-between text-xs uppercase tracking-wider text-[var(--color-signal)] mb-8 font-bold">
        <h2 className="text-xs uppercase tracking-wider text-[var(--color-signal)] font-bold m-0">Project navigation</h2>
        <Link to="/work" className="hover:underline">
          Return to all work →
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Previous Project Card */}
        <Link
          to={`/work/${prev.slug}`}
          data-cursor="View"
          className="block relative p-6 sm:p-10 border border-current/25 bg-black/10 hover:border-[var(--color-signal)] transition-all duration-300 group"
        >
          <CropMarks size={12} className="absolute inset-3" />
          <div className="text-xs uppercase opacity-70 mb-2 flex items-center gap-2">
            <span>← Previous plate</span>
            <span>·</span>
            <span className="font-mono">#{prev.index}</span>
          </div>
          <h3 className="text-2xl sm:text-4xl font-black uppercase tracking-tight group-hover:text-[var(--color-signal)] transition-colors font-display">
            {prev.title}
          </h3>
          <p className="mt-2 text-xs opacity-75 truncate">{prev.category}</p>
        </Link>

        {/* Next Project Card */}
        <Link
          to={`/work/${next.slug}`}
          data-cursor="View"
          className="block relative p-6 sm:p-10 border border-current/25 bg-black/10 hover:border-[var(--color-signal)] transition-all duration-300 group text-left md:text-right"
        >
          <CropMarks size={12} className="absolute inset-3" />
          <div className="text-xs uppercase opacity-70 mb-2 flex items-center justify-start md:justify-end gap-2">
            <span className="font-mono">#{next.index}</span>
            <span>·</span>
            <span>Next plate →</span>
          </div>
          <h3 className="text-2xl sm:text-4xl font-black uppercase tracking-tight group-hover:text-[var(--color-signal)] transition-colors font-display">
            {next.title}
          </h3>
          <p className="mt-2 text-xs opacity-75 truncate">{next.category}</p>
        </Link>
      </div>
    </section>
  );
}
