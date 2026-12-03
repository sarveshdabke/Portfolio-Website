import React, { useEffect, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import DevLayout from '../DevLayout';
import devProjects from '../../data/devProjects.json';
import ChipList from '../components/ChipList';
import LanguageBar from '../components/LanguageBar';
import FlowDiagram from '../components/FlowDiagram';
import CodeBlock from '../components/CodeBlock';
import ImageFrame from '../components/ImageFrame';
import DevNotFound from './DevNotFound';
import Article from '../../components/article/Article';
import Stage from '../../components/article/Stage';
import { DEV_STAGES, isCleanOwnerNote } from '../../data/processLoader';

export default function DevProjectPage() {
  const { slug } = useParams();
  const idx = devProjects.findIndex((p) => p.slug === slug);
  const project = idx >= 0 ? devProjects[idx] : null;

  useEffect(() => {
    if (!project) {
      document.title = 'Not Found — Dev Side | Sarvesh Dabke';
      return;
    }
    document.title = `${project.name} — Dev Side | Sarvesh Dabke`;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute('content', `${project.oneLiner} Built with ${project.stack.slice(0, 4).join(', ')}.`);
    }
  }, [project]);

  const outlineSections = useMemo(() => {
    if (!project) return [];
    return DEV_STAGES.map((st) => ({
      id: `stage-${st.key}`,
      label: st.title,
    }));
  }, [project]);

  if (!project) {
    return <DevNotFound missingFile={`${slug}.md`} />;
  }

  const prevProject = devProjects[(idx - 1 + devProjects.length) % devProjects.length];
  const nextProject = devProjects[(idx + 1) % devProjects.length];
  const isPortraitGallery = project.slug === 'arogyalink';
  const stageMap = project.stages || {};
  const ownerNotes = project.ownerNotes || {};

  const getStageProps = (key, fallbackProv = ['measured']) => {
    const st = stageMap[key] || {};
    const ownerNote = ownerNotes[key] || st.ownerNote || '';
    return {
      provenance: st.provenance || fallbackProv,
      paragraphs: Array.isArray(st.paragraphs) ? st.paragraphs : [],
      bullets: Array.isArray(st.bullets) ? st.bullets : [],
      ownerNote: isCleanOwnerNote(ownerNote) ? ownerNote : '',
    };
  };

  return (
    <DevLayout outlineSections={outlineSections}>
      <div className="max-w-4xl mx-auto px-5 md:px-8 py-8 md:py-10 space-y-10">
        {/* Project Header */}
        <header className="space-y-5 border-b border-[var(--dev-line)] pb-8">
          <div className="flex flex-wrap items-center gap-2 text-xs dev-mono">
            <span className="px-2 py-0.5 bg-[var(--dev-accent-soft)] border border-[var(--dev-accent)] text-[var(--dev-accent)] rounded-[2px]">
              {project.status}
            </span>
            {project.license && (
              <span className="px-2 py-0.5 bg-[var(--dev-panel)] border border-[var(--dev-line)] text-[var(--dev-muted)] rounded-[2px]">
                {project.license}
              </span>
            )}
            {project.lastCommit && (
              <span className="px-2 py-0.5 bg-[var(--dev-panel)] border border-[var(--dev-line)] text-[var(--dev-dim)] rounded-[2px]">
                Updated {project.lastCommit}
              </span>
            )}
            <span className="ml-auto text-[11px] text-[var(--dev-dim)]">
              Fetched from GitHub: {project.fetchedAt}
            </span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-[var(--dev-text)] font-display">
            {project.name}
          </h1>

          <p className="text-base sm:text-lg text-[var(--dev-muted)] leading-relaxed max-w-3xl">
            {project.oneLiner}
          </p>
        </header>

        {/* 6-Part Structured Developer Article (§Y6, §V1) */}
        <Article showProvenanceLegend>
          {/* Part 1: The Hook */}
          <Stage
            id="stage-hook"
            number={DEV_STAGES[0].number}
            title={DEV_STAGES[0].title}
            isFirstStage
            {...getStageProps('hook', ['measured', 'derived'])}
          />

          {/* Part 2: Visuals & Action Links */}
          <Stage
            id="stage-visuals"
            number={DEV_STAGES[1].number}
            title={DEV_STAGES[1].title}
            {...getStageProps('visuals', ['design', 'measured'])}
          >
            <div className="space-y-5">
              {/* Action Buttons Bar */}
              <div className="flex flex-wrap items-center gap-3">
                <a
                  href={project.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs dev-mono font-semibold bg-[var(--dev-accent)] text-[#121110] hover:brightness-110 transition-all rounded-[var(--dev-radius)]"
                >
                  <span>View Source on GitHub</span>
                  <span aria-hidden="true">↗</span>
                </a>

                {project.live?.url && (
                  <a
                    href={project.live.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs dev-mono font-semibold border border-[var(--dev-accent)] text-[var(--dev-accent)] hover:bg-[var(--dev-accent-soft)] transition-colors rounded-[var(--dev-radius)]"
                  >
                    <span>Live demo</span>
                    <span aria-hidden="true">↗</span>
                  </a>
                )}

                {project.docsUrl && (
                  <a
                    href={project.docsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs dev-mono border border-[var(--dev-line-strong)] text-[var(--dev-text)] hover:border-[var(--dev-accent)] hover:text-[var(--dev-accent)] transition-colors rounded-[var(--dev-radius)]"
                  >
                    <span>Theory Document (.docx)</span>
                    <span aria-hidden="true">↗</span>
                  </a>
                )}

                {project.releases?.map((rel) => (
                  <a
                    key={rel.tag}
                    href={rel.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs dev-mono border border-[var(--dev-syn-sage)]/50 text-[var(--dev-syn-sage)] hover:bg-[var(--dev-syn-sage)]/10 transition-colors rounded-[var(--dev-radius)]"
                  >
                    <span>{rel.label} ({rel.tag})</span>
                    <span aria-hidden="true">↗</span>
                  </a>
                ))}
              </div>

              {project.live?.note && (
                <div className="p-3.5 border border-[var(--dev-syn-sand)]/40 bg-[var(--dev-syn-sand)]/10 text-xs text-[var(--dev-syn-sand)] rounded-[var(--dev-radius)]">
                  <strong className="dev-mono uppercase tracking-wider mr-2">Live demo note:</strong>
                  {project.live.note}
                </div>
              )}

              {project.images.length > 0 ? (
                <>
                  <div className="flex items-center justify-between text-xs dev-mono text-[var(--dev-muted)]">
                    <span>Screenshots ({project.images.length}) · click any frame to expand</span>
                    <span className="text-[var(--dev-dim)] hidden sm:inline">Keyboard ← / → inside viewer</span>
                  </div>
                  <div
                    className={`grid gap-5 ${
                      isPortraitGallery
                        ? 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3'
                        : project.images.length === 1
                          ? 'grid-cols-1'
                          : 'grid-cols-1 md:grid-cols-2'
                    }`}
                  >
                    {project.images.map((imgId) => (
                      <ImageFrame
                        key={imgId}
                        imageId={imgId}
                        galleryIds={project.images}
                        showCaption={true}
                      />
                    ))}
                  </div>
                </>
              ) : (
                <div className="space-y-3">
                  <div className="text-xs dev-mono text-[var(--dev-accent)]">
                    Pipeline diagram (drawn from the README)
                  </div>
                  <FlowDiagram flow={project.flow} title={`${project.name} — Workflow Stages`} />
                </div>
              )}
            </div>
          </Stage>

          {/* Part 3: The Problem & Goal */}
          <Stage
            id="stage-problem"
            number={DEV_STAGES[2].number}
            title={DEV_STAGES[2].title}
            {...getStageProps('problem', ['design', 'derived'])}
          >
            {project.features?.length > 0 && (
              <ul className="space-y-2.5 text-sm md:text-base text-[var(--dev-muted)] leading-relaxed m-0 p-0 list-none">
                {project.features.map((feat, fIdx) => (
                  <li key={fIdx} className="flex items-start gap-2.5">
                    <span className="dev-mono text-[var(--dev-accent)] text-xs mt-1 shrink-0" aria-hidden="true">
                      ›
                    </span>
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            )}
          </Stage>

          {/* Part 4: Tech Stack & Architecture */}
          <Stage
            id="stage-architecture"
            number={DEV_STAGES[3].number}
            title={DEV_STAGES[3].title}
            {...getStageProps('architecture', ['measured'])}
          >
            <div className="space-y-6">
              <ChipList items={project.stack} />

              {project.images.length > 0 && project.flow && (
                <FlowDiagram flow={project.flow} title={`${project.name} — Architecture`} />
              )}

              {project.languages?.length > 0 && (
                <div className="p-4 border border-[var(--dev-line)] bg-[var(--dev-panel)] rounded-[var(--dev-radius)]">
                  <LanguageBar languages={project.languages} fetchedAt={project.fetchedAt} />
                </div>
              )}

              {project.howToRun?.length > 0 && (
                <div className="space-y-3">
                  <div className="dev-mono text-xs uppercase tracking-widest text-[var(--dev-dim)]">
                    Run locally (verbatim from README)
                  </div>
                  {project.howToRun.map((block, bIdx) => (
                    <CodeBlock key={bIdx} label={block.label} code={block.cmd} />
                  ))}
                </div>
              )}
            </div>
          </Stage>

          {/* Part 5: Key Challenges & Solutions */}
          <Stage
            id="stage-challenges"
            number={DEV_STAGES[4].number}
            title={DEV_STAGES[4].title}
            {...getStageProps('challenges', ['measured', 'derived'])}
          />

          {/* Part 6: Results & Future Improvements */}
          <Stage
            id="stage-results"
            number={DEV_STAGES[5].number}
            title={DEV_STAGES[5].title}
            {...getStageProps('results', ['measured', 'design'])}
          >
            {(project.notes?.length > 0 || project.credits?.length > 0) && (
              <div className="space-y-2.5 text-sm text-[var(--dev-muted)] border border-[var(--dev-line)] bg-[var(--dev-panel)] p-4 rounded-[var(--dev-radius)]">
                {project.credits?.map((c, idx2) => (
                  <p key={`c-${idx2}`} className="leading-relaxed m-0">
                    <span className="dev-mono text-[var(--dev-syn-sand)] mr-2">[credit]</span>
                    {typeof c === 'string'
                      ? c
                      : c.role && c.name
                        ? `${c.role}: ${c.name}`
                        : c.text || c.name}
                  </p>
                ))}
                {project.notes?.map((n, idx2) => (
                  <p key={`n-${idx2}`} className="leading-relaxed m-0">
                    <span className="dev-mono text-[var(--dev-accent)] mr-2">[note]</span>
                    {typeof n === 'string' ? n : n.text}
                  </p>
                ))}
              </div>
            )}
          </Stage>
        </Article>

        {/* Bottom Prev / Next Navigation */}
        <footer className="pt-8 border-t border-[var(--dev-line-strong)] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          <Link
            to={`/dev/${prevProject.slug}`}
            className="group p-4 border border-[var(--dev-line)] hover:border-[var(--dev-accent)] bg-[var(--dev-panel)] rounded-[var(--dev-radius)] flex-1 transition-colors"
          >
            <div className="text-[10px] dev-mono text-[var(--dev-dim)] group-hover:text-[var(--dev-accent)] uppercase">
              ← Previous project
            </div>
            <div className="font-bold text-sm text-[var(--dev-text)] mt-1">{prevProject.name}</div>
          </Link>

          <Link
            to="/dev"
            className="px-4 py-2 text-xs dev-mono text-center text-[var(--dev-muted)] hover:text-[var(--dev-accent)] transition-colors"
          >
            All dev work
          </Link>

          <Link
            to={`/dev/${nextProject.slug}`}
            className="group p-4 border border-[var(--dev-line)] hover:border-[var(--dev-accent)] bg-[var(--dev-panel)] rounded-[var(--dev-radius)] flex-1 text-right transition-colors"
          >
            <div className="text-[10px] dev-mono text-[var(--dev-dim)] group-hover:text-[var(--dev-accent)] uppercase">
              Next project →
            </div>
            <div className="font-bold text-sm text-[var(--dev-text)] mt-1">{nextProject.name}</div>
          </Link>
        </footer>
      </div>
    </DevLayout>
  );
}
