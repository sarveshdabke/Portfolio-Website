import React, { useState } from 'react';

const KEYWORDS = new Set([
  'git', 'clone', 'cd', 'npm', 'npx', 'pip', 'uvicorn', 'python', 'flutter',
  'cp', 'install', 'run', 'dev', 'start', 'pub', 'get', 'node',
]);

function tokenizeLine(line) {
  const trimmed = line.trim();
  if (trimmed.startsWith('#')) {
    return [{ text: line, color: 'var(--dev-dim)' }];
  }

  const parts = line.split(/(\s+)/);
  return parts.map((tok, i) => {
    if (!tok || /^\s+$/.test(tok)) return { text: tok, color: 'var(--dev-syn-paper)' };
    if (i === 0 && KEYWORDS.has(tok)) return { text: tok, color: 'var(--dev-syn-orange)' };
    if (tok.startsWith('http') || tok.startsWith('"') || tok.startsWith("'")) {
      return { text: tok, color: 'var(--dev-syn-sage)' };
    }
    if (tok.startsWith('-') || tok.startsWith('.env') || tok.includes('requirements.txt')) {
      return { text: tok, color: 'var(--dev-syn-sand)' };
    }
    return { text: tok, color: 'var(--dev-syn-paper)' };
  });
}

/**
 * CodeBlock (§X5, R6-4)
 * Minimal custom tokenizer (zero heavy dependencies), accessible copy button, wrap friendly.
 */
export default function CodeBlock({ label = 'Command', code = '' }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = code;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); } catch {}
      document.body.removeChild(ta);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const lines = code.split('\n');

  return (
    <div className="border border-[var(--dev-line)] bg-[var(--dev-panel)] rounded-[var(--dev-radius)] overflow-hidden">
      <div className="px-3 py-1.5 border-b border-[var(--dev-line)] bg-[var(--dev-surface)] flex items-center justify-between gap-2">
        <span className="dev-mono text-[11px] text-[var(--dev-muted)]">{label}</span>
        <button
          type="button"
          onClick={handleCopy}
          aria-label={`Copy ${label} to clipboard`}
          className="px-2 py-0.5 border border-[var(--dev-line-strong)] hover:border-[var(--dev-accent)] rounded-[2px] text-[11px] dev-mono text-[var(--dev-text)] hover:text-[var(--dev-accent)] transition-colors focus-visible:outline-2 focus-visible:outline-[var(--dev-accent)] cursor-pointer"
        >
          {copied ? 'Copied ✓' : 'Copy'}
        </button>
      </div>
      <pre className="p-3.5 text-xs dev-mono leading-relaxed whitespace-pre-wrap break-words overflow-x-auto">
        <code>
          {lines.map((line, lIdx) => (
            <div key={lIdx} className="min-h-[1.35em]">
              {tokenizeLine(line).map((seg, sIdx) => (
                <span key={sIdx} style={{ color: seg.color }}>
                  {seg.text}
                </span>
              ))}
            </div>
          ))}
        </code>
      </pre>
    </div>
  );
}
