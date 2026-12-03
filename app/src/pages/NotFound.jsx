import React from 'react';
import { Link } from 'react-router-dom';
import Plate from '../components/ui/Plate';

export default function NotFound() {
  return (
    <div className="max-w-[1920px] mx-auto px-4 md:px-8 py-32 text-center">
      <Plate n="404" total="ERR" />
      <h1 className="mt-8 text-5xl md:text-8xl font-black uppercase tracking-tight font-display">Page not found</h1>
      <p className="mt-4 text-base opacity-80 max-w-md mx-auto">The page you requested does not exist or has been moved.</p>
      <div className="mt-8 flex items-center justify-center gap-4 text-xs font-semibold">
        <Link
          to="/"
          className="px-6 py-2.5 bg-[var(--color-ink)] text-[var(--color-bg)] hover:bg-[var(--color-signal)] hover:text-white transition-colors"
        >
          Return to home →
        </Link>
        <Link
          to="/site-map"
          className="px-6 py-2.5 border border-current hover:text-[var(--color-signal)] hover:border-[var(--color-signal)] transition-colors"
        >
          View site map →
        </Link>
      </div>
    </div>
  );
}
