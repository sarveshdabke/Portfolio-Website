import React, { useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { projects } from '../data/content';
import SliceSociety from './case-studies/SliceSociety';
import DaburRedesign from './case-studies/DaburRedesign';
import PostersSeries from './case-studies/PostersSeries';
import TypographySeries from './case-studies/TypographySeries';
import LogosCollection from './case-studies/LogosCollection';
import UndefinedStreetwear from './case-studies/UndefinedStreetwear';
import Plate from '../components/ui/Plate';

export default function ProjectTemplate() {
  const { slug } = useParams();

  useEffect(() => {
    const found = projects.find((p) => p.slug === slug);
    if (!found) {
      document.title = 'Plate Not Found — Sarvesh Dabke';
      return;
    }
    document.title = `${found.title} — 6-Stage Case Study | Sarvesh Dabke`;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc && found.summary) {
      metaDesc.setAttribute('content', found.summary);
    }
  }, [slug]);

  switch (slug) {
    case 'slice-society':
      return <SliceSociety />;
    case 'dabur-redesign':
      return <DaburRedesign />;
    case 'posters':
      return <PostersSeries />;
    case 'typography-series':
      return <TypographySeries />;
    case 'logos':
      return <LogosCollection />;
    case 'undefined-streetwear':
      return <UndefinedStreetwear />;
    default: {
      const exists = projects.find((p) => p.slug === slug);
      if (!exists) {
        return (
          <div className="max-w-[1920px] mx-auto px-4 md:px-8 py-32 text-center">
            <Plate n="ERR" total="404" />
            <h1 className="mt-8 text-5xl font-black uppercase tracking-tight">Plate Not Found</h1>
            <p className="mt-4 font-mono text-sm opacity-75">The requested proof sheet does not exist in this catalog.</p>
            <Link
              to="/work"
              className="mt-8 inline-block px-8 py-3 bg-[var(--color-ink)] text-[var(--color-bg)] font-mono text-xs uppercase tracking-widest hover:bg-[var(--color-signal)] transition-colors"
            >
              Return to Work Index
            </Link>
          </div>
        );
      }
      return null;
    }
  }
}
