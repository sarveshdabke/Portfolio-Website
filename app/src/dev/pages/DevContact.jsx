import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import DevLayout from '../DevLayout';
import { siteConfig } from '../../data/content';

export default function DevContact() {
  const [copiedEmail, setCopiedEmail] = useState(false);

  useEffect(() => {
    document.title = 'contact.md — Sarvesh Dabke | Dev Side';
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute(
        'content',
        `Contact Sarvesh Dabke (${siteConfig.email}) on GitHub, LinkedIn, or view design work on Instagram.`
      );
    }
  }, []);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(siteConfig.email);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = siteConfig.email;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); } catch {}
      document.body.removeChild(ta);
    }
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 1800);
  };

  const github = siteConfig.socials.find((s) => s.id === 'github');
  const linkedin = siteConfig.socials.find((s) => s.id === 'linkedin');
  const instagram = siteConfig.socials.find((s) => s.id === 'instagram');

  return (
    <DevLayout>
      <div className="max-w-3xl mx-auto px-5 md:px-8 py-8 md:py-12 space-y-8">
        <header className="border-b border-[var(--dev-line)] pb-6 space-y-2">
          <div className="dev-mono text-xs text-[var(--dev-accent)]">profile / contact.md</div>
          <h1 className="text-3xl sm:text-5xl font-black font-display tracking-tight text-[var(--dev-text)]">
            Get in touch
          </h1>
          <p className="text-base text-[var(--dev-muted)] leading-relaxed">
            Based in {siteConfig.location}. Open to developer internships, full-stack web builds, and UI engineering roles.
          </p>
        </header>

        {/* Primary Email Card */}
        <section aria-label="Direct email" className="p-5 border border-[var(--dev-line-strong)] bg-[var(--dev-panel)] rounded-[var(--dev-radius)] space-y-4">
          <div className="dev-mono text-xs text-[var(--dev-dim)]">Email</div>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <a
              href={`mailto:${siteConfig.email}`}
              className="text-xl sm:text-2xl font-bold font-display text-[var(--dev-text)] hover:text-[var(--dev-accent)] transition-colors break-all"
            >
              {siteConfig.email}
            </a>
            <button
              type="button"
              onClick={copyEmail}
              aria-label="Copy email address"
              className="px-3.5 py-1.5 border border-[var(--dev-accent)] bg-[var(--dev-accent-soft)] text-[var(--dev-accent)] rounded-[var(--dev-radius)] text-xs dev-mono font-medium hover:brightness-110 transition-all cursor-pointer"
            >
              {copiedEmail ? 'Copied ✓' : 'Copy email'}
            </button>
          </div>
          {siteConfig.showPhone && (
            <div className="pt-2 border-t border-[var(--dev-line)] text-sm dev-mono text-[var(--dev-muted)]">
              Phone: {siteConfig.phone}
            </div>
          )}
        </section>

        {/* Channels */}
        <section aria-label="Developer and design channels" className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {github && (
            <a
              href={github.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`GitHub profile: ${github.handle} (opens in new tab)`}
              className="p-4 border border-[var(--dev-line-strong)] hover:border-[var(--dev-accent)] bg-[var(--dev-panel)] rounded-[var(--dev-radius)] flex items-center justify-between group transition-colors"
            >
              <div>
                <div className="dev-mono text-xs text-[var(--dev-dim)]">GitHub</div>
                <div className="text-base font-bold text-[var(--dev-text)] group-hover:text-[var(--dev-accent)] mt-0.5">
                  {github.handle}
                </div>
              </div>
              <span className="dev-mono text-sm text-[var(--dev-accent)]">↗</span>
            </a>
          )}

          {linkedin && (
            <a
              href={linkedin.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`LinkedIn profile: ${linkedin.handle} (opens in new tab)`}
              className="p-4 border border-[var(--dev-line-strong)] hover:border-[var(--dev-accent)] bg-[var(--dev-panel)] rounded-[var(--dev-radius)] flex items-center justify-between group transition-colors"
            >
              <div>
                <div className="dev-mono text-xs text-[var(--dev-dim)]">LinkedIn</div>
                <div className="text-base font-bold text-[var(--dev-text)] group-hover:text-[var(--dev-accent)] mt-0.5">
                  {linkedin.handle}
                </div>
              </div>
              <span className="dev-mono text-sm text-[var(--dev-accent)]">↗</span>
            </a>
          )}

          {instagram && (
            <a
              href={instagram.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Design work on Instagram: ${instagram.handle} (opens in new tab)`}
              className="sm:col-span-2 p-4 border border-[var(--dev-line)] hover:border-[var(--dev-accent)] bg-[var(--dev-surface)] rounded-[var(--dev-radius)] flex items-center justify-between group transition-colors"
            >
              <div>
                <div className="dev-mono text-xs text-[var(--dev-accent)]">Design work on Instagram</div>
                <div className="text-sm font-semibold text-[var(--dev-text)] mt-0.5">
                  {instagram.handle} — Brand & Graphic Design Studio
                </div>
              </div>
              <span className="dev-mono text-sm text-[var(--dev-accent)]">↗</span>
            </a>
          )}
        </section>

        <div className="pt-2 flex flex-wrap gap-3 text-xs dev-mono">
          <Link
            to="/dev"
            className="text-[var(--dev-muted)] hover:text-[var(--dev-accent)] underline underline-offset-2"
          >
            ← Back to README.md
          </Link>
        </div>
      </div>
    </DevLayout>
  );
}
