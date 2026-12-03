import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import devProjects from '../../data/devProjects.json';
import { siteConfig } from '../../data/content';

/**
 * DevTerminal (R6-6 optional desktop drawer)
 * Whitelisted factual commands only: help, ls, cd <project>, cat README, open github,
 * open live, whoami, contact, switch design, clear.
 */
export default function DevTerminal({ isOpen, onClose, onSwitchToDesign }) {
  const [input, setInput] = useState('');
  const [history, setHistory] = useState([
    { type: 'info', text: 'Sarvesh Dabke Dev Workspace — type "help" for available commands.' },
  ]);
  const inputRef = useRef(null);
  const logRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [isOpen]);

  useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight;
    }
  }, [history]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const currentSlug = location.pathname.startsWith('/dev/') ? location.pathname.replace('/dev/', '') : '';
  const activeProj = devProjects.find((p) => p.slug === currentSlug) || null;

  const append = (lines) => setHistory((prev) => [...prev, ...lines]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const raw = input.trim();
    if (!raw) return;

    const lower = raw.toLowerCase();
    append([{ type: 'cmd', text: `$ ${raw}` }]);
    setInput('');

    if (lower === 'clear') {
      setHistory([]);
      return;
    }

    if (lower === 'help') {
      append([
        {
          type: 'out',
          text: [
            'Whitelisted commands:',
            '  help            Show this command list',
            '  ls              List workspace files & projects',
            '  cd <project>    Navigate to project (e.g. cd phishguard-ai, cd about, cd ..)',
            '  cat README      Print workspace intro summary',
            '  open github     Open current project repository (or profile GitHub)',
            '  open live       Open live demo if available on current project',
            '  whoami          Print verified CV facts',
            '  contact         Print email, GitHub, and LinkedIn',
            '  switch design   Return to design portfolio',
            '  clear           Clear terminal output',
          ].join('\n'),
        },
      ]);
      return;
    }

    if (lower === 'ls') {
      append([
        {
          type: 'out',
          text: [
            'README.md   about.md   contact.md',
            'projects/:',
            ...devProjects.map((p) => `  ${p.slug.padEnd(24)} (${p.stack.slice(0, 3).join(', ')})`),
          ].join('\n'),
        },
      ]);
      return;
    }

    if (lower === 'whoami') {
      append([
        {
          type: 'out',
          text: `${siteConfig.owner} · ${siteConfig.location}\n${siteConfig.education.degree}, ${siteConfig.education.institution} (${siteConfig.education.duration})\n2 IT internships (JG BizSolutions, SkillCraft Technology). Builds React, Python & n8n apps.`,
        },
      ]);
      return;
    }

    if (lower === 'contact') {
      const gh = siteConfig.socials.find((s) => s.id === 'github')?.url;
      const li = siteConfig.socials.find((s) => s.id === 'linkedin')?.url;
      append([
        {
          type: 'out',
          text: `Email:    ${siteConfig.email}\nGitHub:   ${gh}\nLinkedIn: ${li}`,
        },
      ]);
      return;
    }

    if (lower === 'cat readme') {
      append([
        {
          type: 'out',
          text: `README.md — ${devProjects.length} repositories synced as of ${devProjects[0]?.fetchedAt}:\n${devProjects
            .map((p) => `- ${p.name}: ${p.oneLiner}`)
            .join('\n')}`,
        },
      ]);
      return;
    }

    if (lower === 'open github') {
      const targetUrl = activeProj ? activeProj.repoUrl : 'https://github.com/sarveshdabke';
      window.open(targetUrl, '_blank', 'noopener,noreferrer');
      append([{ type: 'out', text: `Opening ${targetUrl}` }]);
      return;
    }

    if (lower === 'open live') {
      if (activeProj?.live?.url) {
        window.open(activeProj.live.url, '_blank', 'noopener,noreferrer');
        append([{ type: 'out', text: `Opening ${activeProj.live.url}` }]);
      } else {
        append([
          {
            type: 'out',
            text: activeProj
              ? `${activeProj.name} has no live deployment URL listed in its README.`
              : 'Navigate to a project first (e.g. "cd website-scanner") to open a live demo.',
          },
        ]);
      }
      return;
    }

    if (lower === 'switch design') {
      append([{ type: 'out', text: 'Switching to design portfolio...' }]);
      onSwitchToDesign?.();
      return;
    }

    if (lower.startsWith('cd ')) {
      const arg = raw.slice(3).trim().replace(/^projects\//, '').replace(/\.md$/i, '').toLowerCase();
      if (arg === '..' || arg === '~' || arg === '/' || arg === 'readme') {
        navigate('/dev');
        append([{ type: 'out', text: 'Moved to /dev (README.md)' }]);
        return;
      }
      if (arg === 'about') {
        navigate('/dev/about');
        append([{ type: 'out', text: 'Opened /dev/about' }]);
        return;
      }
      if (arg === 'contact') {
        navigate('/dev/contact');
        append([{ type: 'out', text: 'Opened /dev/contact' }]);
        return;
      }
      const match = devProjects.find(
        (p) => p.slug === arg || p.slug.includes(arg) || p.name.toLowerCase().includes(arg)
      );
      if (match) {
        navigate(`/dev/${match.slug}`);
        append([{ type: 'out', text: `Opened /dev/${match.slug}` }]);
      } else {
        append([{ type: 'err', text: `cd: no matching project "${arg}". Try "ls" to list files.` }]);
      }
      return;
    }

    append([{ type: 'err', text: `Unknown command "${raw}". Type "help" for available commands.` }]);
  };

  return (
    <section
      aria-label="Workspace mini terminal"
      className="hidden md:flex flex-col h-48 border-t border-[var(--dev-line-strong)] bg-[var(--dev-panel)] shrink-0"
    >
      <div className="h-7 px-3 border-b border-[var(--dev-line)] bg-[var(--dev-surface)] flex items-center justify-between text-[11px] dev-mono">
        <span className="text-[var(--dev-accent)] font-medium">Terminal (whitelisted shell)</span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close terminal drawer"
          className="text-[var(--dev-muted)] hover:text-[var(--dev-text)] cursor-pointer"
        >
          Close (Esc) ×
        </button>
      </div>

      <div ref={logRef} className="flex-1 overflow-y-auto px-3 py-2 space-y-1 text-xs dev-mono">
        {history.map((entry, idx) => (
          <pre
            key={idx}
            className={`whitespace-pre-wrap break-words leading-snug ${
              entry.type === 'cmd'
                ? 'text-[var(--dev-accent)]'
                : entry.type === 'err'
                ? 'text-[var(--dev-syn-rose)]'
                : 'text-[var(--dev-muted)]'
            }`}
          >
            {entry.text}
          </pre>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="px-3 py-1.5 border-t border-[var(--dev-line)] flex items-center gap-2 text-xs dev-mono">
        <label htmlFor="dev-term-input" className="text-[var(--dev-accent)] shrink-0">
          $
        </label>
        <input
          id="dev-term-input"
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder='Type "help", "ls", "cd website-scanner"...'
          aria-label="Terminal command input"
          className="w-full bg-transparent text-[var(--dev-text)] placeholder:text-[var(--dev-dim)] focus:outline-none"
        />
      </form>
    </section>
  );
}
