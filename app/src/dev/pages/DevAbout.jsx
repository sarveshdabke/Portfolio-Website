import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import DevLayout from '../DevLayout';
import { siteConfig } from '../../data/content';
import ChipList from '../components/ChipList';

// Owner bio summary - strictly CV facts
const DEV_ABOUT_INTRO =
  'B.Sc. Computer Science undergraduate at Model College, Maharashtra (2023–2026) based in Dombivli. Completed two IT and frontend internships while building full-stack React/Python applications and n8n AI automation workflows.';

const SKILL_GROUPS = [
  {
    group: 'Languages & Core CS',
    items: ['JavaScript', 'Python', 'HTML5', 'CSS3', 'OOP', 'DBMS'],
  },
  {
    group: 'Frontend',
    items: ['React.js', 'Responsive / Mobile-First Design', 'TailwindCSS', 'Flutter'],
  },
  {
    group: 'Backend & APIs',
    items: ['Flask', 'Node.js', 'Express', 'REST API Development', 'JWT Authentication', 'SQLite', 'MongoDB'],
  },
  {
    group: 'AI / Automation',
    items: ['Groq LLaMA 3.3', 'Google Gemini API', 'n8n Workflow Automation'],
  },
  {
    group: 'Tools & Platforms',
    items: ['Git', 'GitHub', 'VS Code', 'Vercel', 'Render', 'Figma', 'Postman'],
  },
];

const CV_TRAINING = [
  'JPMorgan Chase & Co. — Software Engineering Virtual Experience Program',
  'Tata GenAI — Data Analytics & Visualization',
  'Amazon AWS — Cloud Foundations & Solutions Architecture',
  'Infosys Springboard — Full Stack Development',
  'Cisco Networking Academy — Networking Basics',
];

export default function DevAbout() {
  useEffect(() => {
    document.title = 'about.md — Sarvesh Dabke | Dev Side';
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute(
        'content',
        'Education, internships, technical skills, and training background of Sarvesh Dabke (B.Sc. Computer Science, Model College).'
      );
    }
  }, []);

  return (
    <DevLayout>
      <article className="max-w-4xl mx-auto px-5 md:px-8 py-8 md:py-10 space-y-10">
        {/* Header */}
        <header className="border-b border-[var(--dev-line)] pb-6 space-y-3">
          <div className="dev-mono text-xs text-[var(--dev-accent)]">profile / about.md</div>
          <h1 className="text-3xl sm:text-5xl font-black font-display tracking-tight text-[var(--dev-text)]">
            Sarvesh Dabke
          </h1>
          {/* Owner bio summary */}
          <p className="text-base text-[var(--dev-muted)] leading-relaxed max-w-2xl">
            {DEV_ABOUT_INTRO}
          </p>
        </header>

        {/* Education */}
        <section aria-labelledby="dev-edu-heading" className="space-y-4">
          <h2 id="dev-edu-heading" className="text-xl font-bold font-display text-[var(--dev-text)]">
            Education
          </h2>
          <div className="p-5 border border-[var(--dev-line-strong)] bg-[var(--dev-panel)] rounded-[var(--dev-radius)] space-y-2">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <strong className="text-base text-[var(--dev-text)]">{siteConfig.education.degree}</strong>
              <span className="dev-mono text-xs text-[var(--dev-accent)]">{siteConfig.education.duration}</span>
            </div>
            <div className="text-sm text-[var(--dev-muted)]">{siteConfig.education.institution}</div>
            {siteConfig.showCGPA && (
              <div className="dev-mono text-xs text-[var(--dev-syn-sand)]">
                CGPA: {siteConfig.education.cgpa}
              </div>
            )}
            <div className="pt-2 text-xs text-[var(--dev-muted)]">
              <span className="dev-mono text-[var(--dev-dim)] mr-2">Coursework:</span>
              {siteConfig.education.coursework.join(' · ')}
            </div>
          </div>
        </section>

        {/* Internships */}
        <section aria-labelledby="dev-exp-heading" className="space-y-4 border-t border-[var(--dev-line)] pt-8">
          <h2 id="dev-exp-heading" className="text-xl font-bold font-display text-[var(--dev-text)]">
            Internships
          </h2>
          <div className="space-y-4">
            {siteConfig.experience.map((exp, idx) => (
              <div
                key={idx}
                className="p-5 border border-[var(--dev-line-strong)] bg-[var(--dev-panel)] rounded-[var(--dev-radius)] space-y-3"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <h3 className="text-lg font-bold font-display text-[var(--dev-text)]">{exp.company}</h3>
                    <div className="text-xs text-[var(--dev-syn-sand)] font-medium mt-0.5">{exp.role}</div>
                  </div>
                  <span className="dev-mono text-xs text-[var(--dev-accent)]">{exp.period}</span>
                </div>
                <ul className="space-y-1.5 text-sm text-[var(--dev-muted)] leading-relaxed">
                  {exp.points.map((pt, pIdx) => (
                    <li key={pIdx} className="flex items-start gap-2">
                      <span className="dev-mono text-[var(--dev-accent)] text-xs mt-1 shrink-0" aria-hidden="true">›</span>
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* Skills Grouped per CV */}
        <section aria-labelledby="dev-skills-heading" className="space-y-5 border-t border-[var(--dev-line)] pt-8">
          <h2 id="dev-skills-heading" className="text-xl font-bold font-display text-[var(--dev-text)]">
            Technical Skills
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {SKILL_GROUPS.map((grp) => (
              <div
                key={grp.group}
                className="p-4 border border-[var(--dev-line)] bg-[var(--dev-panel)] rounded-[var(--dev-radius)] space-y-2.5"
              >
                <div className="dev-mono text-xs text-[var(--dev-accent)] font-medium">{grp.group}</div>
                <ChipList items={grp.items} />
              </div>
            ))}
          </div>
        </section>

        {/* Training & Certifications */}
        <section aria-labelledby="dev-training-heading" className="space-y-3 border-t border-[var(--dev-line)] pt-8">
          <h2 id="dev-training-heading" className="text-base font-bold font-display text-[var(--dev-text)]">
            Training (as listed on the CV)
          </h2>
          <ul className="space-y-2 text-sm text-[var(--dev-muted)] border border-[var(--dev-line)] bg-[var(--dev-panel)] p-4 rounded-[var(--dev-radius)]">
            {CV_TRAINING.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <span className="dev-mono text-[var(--dev-dim)] text-xs mt-1 shrink-0" aria-hidden="true">•</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Links */}
        <div className="pt-4 border-t border-[var(--dev-line)] flex flex-wrap gap-3 text-xs dev-mono">
          <Link
            to="/dev"
            className="px-4 py-2 bg-[var(--dev-accent)] text-[#121110] font-semibold rounded-[var(--dev-radius)] hover:brightness-110 transition-all"
          >
            Explore 6 projects →
          </Link>
          <Link
            to="/dev/contact"
            className="px-4 py-2 border border-[var(--dev-line-strong)] text-[var(--dev-text)] rounded-[var(--dev-radius)] hover:border-[var(--dev-accent)] hover:text-[var(--dev-accent)] transition-colors"
          >
            contact.md →
          </Link>
        </div>
      </article>
    </DevLayout>
  );
}
