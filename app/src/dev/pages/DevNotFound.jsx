import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import DevLayout from '../DevLayout';
import { getSideState } from '../../data/sideStore';
import { usePortal } from '../../components/motion/PortalContext';

export default function DevNotFound({ missingFile = 'unknown' }) {
  const navigate = useNavigate();
  const portal = usePortal();

  useEffect(() => {
    document.title = '404 — Dev File Not Found | Sarvesh Dabke';
  }, []);

  return (
    <DevLayout>
      <div className="max-w-2xl mx-auto px-6 py-16 space-y-5">
        <div className="dev-mono text-xs text-[var(--dev-accent)]">
          ENOENT: no such file in workspace
        </div>
        <h1 className="text-3xl font-black font-display text-[var(--dev-text)]">
          404 — File not found ({missingFile})
        </h1>
        <p className="text-sm text-[var(--dev-muted)] leading-relaxed">
          The requested path does not match any repository or profile file in this developer workspace.
        </p>
        <div className="flex flex-wrap gap-3 pt-2 text-xs dev-mono">
          <Link
            to="/dev"
            className="px-4 py-2 bg-[var(--dev-accent)] text-[#121110] font-semibold rounded-[var(--dev-radius)] hover:brightness-110 transition-all"
          >
            ← Back to /dev (README.md)
          </Link>
          <button
            type="button"
            onClick={(e) => {
              const targetPath = getSideState().lastDesignRoute || '/work';
              if (portal?.triggerPortal) {
                const r = e.currentTarget.getBoundingClientRect();
                portal.triggerPortal({
                  targetPath,
                  direction: 'to-design',
                  origin: { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) },
                });
              } else {
                navigate(targetPath);
              }
            }}
            className="px-4 py-2 border border-[var(--dev-line-strong)] text-[var(--dev-text)] rounded-[var(--dev-radius)] hover:border-[var(--dev-accent)] hover:text-[var(--dev-accent)] transition-colors cursor-pointer"
          >
            Back to design side
          </button>
        </div>
      </div>
    </DevLayout>
  );
}
