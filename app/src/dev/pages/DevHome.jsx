import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import DevLayout from '../DevLayout';
import devProjects from '../../data/devProjects.json';
import devManifest from '../../data/dev-manifest.json';
import ChipList from '../components/ChipList';
import LanguageBar from '../components/LanguageBar';
import { usePortal } from '../../components/motion/PortalContext';

// Owner bio summary for Dev side (CV facts only)
const DEV_INTRO_DRAFT =
  'Computer science undergraduate from Dombivli, Maharashtra with two frontend and IT internships. I build full-stack web apps and automated workflows with React, Python (Flask & FastAPI), Node.js, and n8n.';

export default function DevHome() {
  const portal = usePortal();
  const isPortalActive = Boolean(portal?.isPortalActive);
  const [showBoot, setShowBoot] = useState(() => {
    try {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const done = sessionStorage.getItem('dev_boot_done');
      return !reduced && !done;
    } catch {
      return false;
    }
  });
  const [bootStep, setBootStep] = useState(0);

  useEffect(() => {
    if (!showBoot || isPortalActive) return;
    const t1 = setTimeout(() => setBootStep(1), 260);
    const t2 = setTimeout(() => setBootStep(2), 540);
    const t3 = setTimeout(() => {
      setShowBoot(false);
      try { sessionStorage.setItem('dev_boot_done', 'true'); } catch {}
    }, 950);

    const dismiss = () => {
      setShowBoot(false);
      try { sessionStorage.setItem('dev_boot_done', 'true'); } catch {}
    };
    window.addEventListener('keydown', dismiss);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      window.removeEventListener('keydown', dismiss);
    };
  }, [showBoot, isPortalActive]);

  return (
    <DevLayout>
      {/* Non-blocking 1s one-time session boot overlay (starts after 2.4s portal settles, aria-hidden) */}
      {showBoot && !isPortalActive && (
        <div
          aria-hidden="true"
          onClick={() => {
            setShowBoot(false);
            try { sessionStorage.setItem('dev_boot_done', 'true'); } catch {}
          }}
          className="fixed inset-0 z-50 bg-[#121110]/95 flex items-center justify-center p-6 cursor-pointer"
        >
          <div className="max-w-md w-full border border-[var(--dev-line-strong)] bg-[var(--dev-panel)] p-5 rounded-[var(--dev-radius)] dev-mono text-xs space-y-2">
            <div className="text-[var(--dev-accent)]">sarvesh / dev-side — mounting workspace</div>
            <div className="text-[var(--dev-muted)]">› connecting…</div>
            {bootStep >= 1 && (
              <div className="text-[var(--dev-text)]">
                › reading cached snapshot (as of {devProjects[0]?.fetchedAt || '2026-12-01'})…
              </div>
            )}
            {bootStep >= 2 && (
              <div className="text-[var(--dev-syn-sage)]">
                › {devProjects.length} repositories found. Opening README.md…
              </div>
            )}
            <div className="pt-2 text-[10px] text-[var(--dev-dim)]">Press any key or click to skip</div>
          </div>
        </div>
      )}

      <div className="max-w-5xl mx-auto px-5 md:px-8 py-8 md:py-10 space-y-10">
        {/* Workspace README Header */}
        <section className="border-b border-[var(--dev-line)] pb-8 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs dev-mono">
            <span className="text-[var(--dev-accent)]">README.md</span>
            <span className="text-[var(--dev-dim)]">
              {devProjects.length} repositories · Snapshot as of {devProjects[0]?.fetchedAt}
            </span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black font-display tracking-tight text-[var(--dev-text)] leading-[1.02]">
            Software & Automation Projects
          </h1>

          {/* Owner bio summary */}
          <p className="text-base text-[var(--dev-muted)] max-w-2xl leading-relaxed">
            {DEV_INTRO_DRAFT}
          </p>
        </section>

        {/* Six Project Cards Grid */}
        <section aria-label="Developer project repositories" className="space-y-6">
          <div className="flex items-center justify-between text-xs dev-mono text-[var(--dev-muted)]">
            <span>projects/ ({devProjects.length})</span>
            <Link
              to="/dev/about"
              className="text-[var(--dev-accent)] hover:underline focus-visible:outline-2 focus-visible:outline-[var(--dev-accent)]"
            >
              Read about.md →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {devProjects.map((proj, index) => {
              const previewEntry = proj.preview ? devManifest[proj.preview] : null;
              return (
                <article
                  key={proj.slug}
                  className="group border border-[var(--dev-line-strong)] hover:border-[var(--dev-accent)] bg-[var(--dev-panel)] rounded-[var(--dev-radius)] flex flex-col justify-between transition-colors overflow-hidden"
                >
                  {/* Visual Preview Area (natural uncropped aspect ratio or README pipeline diagram) */}
                  <div>
                    <Link
                      to={`/dev/${proj.slug}`}
                      aria-label={`Open ${proj.name} project details`}
                      className="block border-b border-[var(--dev-line)] bg-[#0D0C0B] p-3 focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[var(--dev-accent)]"
                    >
                      {previewEntry ? (
                        <div
                          className="relative w-full flex items-center justify-center bg-[#0D0C0B] min-h-[160px]"
                          style={{
                            backgroundImage: previewEntry.placeholder ? `url(${previewEntry.placeholder})` : undefined,
                            backgroundSize: 'cover',
                            backgroundPosition: 'center',
                          }}
                        >
                          <img
                            src={previewEntry.src}
                            srcSet={previewEntry.srcset}
                            sizes="(max-width: 768px) 100vw, 480px"
                            alt={previewEntry.alt}
                            width={previewEntry.width}
                            height={previewEntry.height}
                            loading={index < 2 ? 'eager' : 'lazy'}
                            className="max-h-[250px] w-auto h-auto max-w-full object-contain mx-auto"
                          />
                        </div>
                      ) : (
                        <div className="py-4 px-2 space-y-2">
                          <div className="text-[11px] dev-mono text-[var(--dev-accent)]">
                            Pipeline diagram (drawn from the README)
                          </div>
                          <div className="flex flex-wrap gap-1.5 items-center">
                            {proj.flow?.stages?.map((st, sIdx) => (
                              <React.Fragment key={st.id}>
                                <span className="px-2 py-1 text-[11px] dev-mono bg-[var(--dev-surface)] border border-[var(--dev-line-strong)] rounded-[2px] text-[var(--dev-text)]">
                                  {st.label}
                                </span>
                                {sIdx < proj.flow.stages.length - 1 && (
                                  <span className="text-[var(--dev-dim)] dev-mono text-xs" aria-hidden="true">→</span>
                                )}
                              </React.Fragment>
                            ))}
                          </div>
                        </div>
                      )}
                    </Link>

                    <div className="p-4 space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <h2 className="text-xl font-bold font-display text-[var(--dev-text)] group-hover:text-[var(--dev-accent)] transition-colors">
                          <Link
                            to={`/dev/${proj.slug}`}
                            className="focus-visible:outline-2 focus-visible:outline-[var(--dev-accent)]"
                          >
                            {proj.name}
                          </Link>
                        </h2>
                        <span className="dev-mono text-[10px] px-1.5 py-0.5 border border-[var(--dev-line)] text-[var(--dev-dim)] rounded-[2px] shrink-0">
                          {proj.lastCommit}
                        </span>
                      </div>

                      <p className="text-sm text-[var(--dev-muted)] leading-relaxed">
                        {proj.oneLiner}
                      </p>

                      {proj.credits?.length > 0 && (
                        <p className="text-xs dev-mono text-[var(--dev-syn-sand)]">
                          Credit: {proj.credits[0].role} — {proj.credits[0].name}
                        </p>
                      )}

                      <ChipList items={proj.stack.slice(0, 6)} />

                      {proj.languages?.length > 0 && (
                        <div className="pt-1">
                          <LanguageBar languages={proj.languages} fetchedAt={proj.fetchedAt} />
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Card Footer Actions */}
                  <div className="px-4 py-3 bg-[var(--dev-surface)] border-t border-[var(--dev-line)] space-y-2">
                    <div className="flex flex-wrap items-center gap-2 text-xs dev-mono">
                      <Link
                        to={`/dev/${proj.slug}`}
                        className="px-3 py-1.5 bg-[var(--dev-accent)] text-[#121110] font-semibold rounded-[var(--dev-radius)] hover:brightness-110 transition-all focus-visible:outline-2 focus-visible:outline-[var(--dev-text)]"
                      >
                        Open project
                      </Link>
                      <a
                        href={proj.repoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${proj.name} repository on GitHub (opens in new tab)`}
                        className="px-3 py-1.5 border border-[var(--dev-line-strong)] text-[var(--dev-text)] rounded-[var(--dev-radius)] hover:border-[var(--dev-accent)] hover:text-[var(--dev-accent)] transition-colors focus-visible:outline-2 focus-visible:outline-[var(--dev-accent)]"
                      >
                        GitHub ↗
                      </a>
                      {proj.live?.url && (
                        <a
                          href={proj.live.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${proj.name} live demo (opens in new tab)`}
                          className="px-3 py-1.5 border border-[var(--dev-syn-sage)]/60 text-[var(--dev-syn-sage)] rounded-[var(--dev-radius)] hover:border-[var(--dev-syn-sage)] transition-colors focus-visible:outline-2 focus-visible:outline-[var(--dev-accent)]"
                        >
                          Live demo ↗
                        </a>
                      )}
                    </div>
                    {proj.live?.note && (
                      <p className="text-[11px] text-[var(--dev-muted)] leading-snug">
                        Note: {proj.live.note}
                      </p>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </div>
    </DevLayout>
  );
}
