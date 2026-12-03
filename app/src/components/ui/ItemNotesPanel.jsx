import React, { useEffect, useState, useRef } from 'react';
import { createPortal } from 'react-dom';
import manifest from '../../data/manifest.json';
import {
  useItemProcessNote,
  isCleanOwnerNote,
  PROVENANCE_META,
} from '../../data/processLoader';

const STAGE_LABELS = [
  { key: 'discovery', label: '01 · Discovery (The Why)' },
  { key: 'strategy', label: '02 · Strategy (The Structure)' },
  { key: 'iteration', label: '03 · Iteration (The Mess)' },
  { key: 'execution', label: '04 · Execution (The Solution)' },
  { key: 'validation', label: '05 · Validation (The Proof)' },
  { key: 'handoff', label: '06 · Handoff (The Blueprint)' },
];

export default function ItemNotesPanel({ itemId, isOpen, onClose, returnFocusRef }) {
  const note = useItemProcessNote(itemId);
  const media = itemId ? manifest[itemId] : null;
  const closeBtnRef = useRef(null);
  const prevFocusRef = useRef(null);

  const [openKeys, setOpenKeys] = useState(() =>
    typeof window !== 'undefined' && window.innerWidth < 768
      ? new Set(['discovery', 'execution'])
      : new Set(['discovery', 'strategy', 'iteration', 'execution', 'validation', 'handoff'])
  );

  useEffect(() => {
    if (!isOpen) return;
    prevFocusRef.current = document.activeElement;
    setOpenKeys(
      typeof window !== 'undefined' && window.innerWidth < 768
        ? new Set(['discovery', 'execution'])
        : new Set(['discovery', 'strategy', 'iteration', 'execution', 'validation', 'handoff'])
    );

    const timer = setTimeout(() => {
      closeBtnRef.current?.focus();
    }, 20);

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        e.preventDefault();
        onClose?.();
      }
    };

    window.addEventListener('keydown', onKeyDown, true);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      clearTimeout(timer);
      window.removeEventListener('keydown', onKeyDown, true);
      document.body.style.overflow = prevOverflow;
      const target = returnFocusRef?.current || prevFocusRef.current;
      if (target && typeof target.focus === 'function') {
        target.focus();
      }
    };
  }, [isOpen, itemId, onClose, returnFocusRef]);

  if (!isOpen || !itemId || !note) return null;

  const toggleStage = (key) => {
    setOpenKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const modal = (
    <div
      className="fixed inset-0 z-[10050] bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="item-notes-heading"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div className="w-full max-w-5xl max-h-[92vh] overflow-y-auto bg-[#161413] text-[#EEE7D7] border border-white/25 shadow-2xl p-5 sm:p-8 relative">
        {/* Top Bar */}
        <header className="flex flex-wrap items-start justify-between gap-4 pb-5 mb-6 border-b border-white/15">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#FF7849]">
                Design Notes Card
              </span>
              <span className="font-mono text-[10px] uppercase tracking-wider px-1.5 py-0.5 border border-white/20 text-[#B8B0A0]">
                {PROVENANCE_META.design.label}
              </span>
              <span className="font-mono text-[10px] uppercase tracking-wider px-1.5 py-0.5 border border-white/20 text-[#B8B0A0]">
                {PROVENANCE_META.measured.label}
              </span>
            </div>
            <h2
              id="item-notes-heading"
              className="font-display font-bold text-2xl sm:text-3xl tracking-tight text-[#EEE7D7] m-0"
            >
              {note.title}
            </h2>
            {note.subtitle && (
              <p className="font-mono text-xs text-[#B8B0A0] mt-1 mb-0">{note.subtitle}</p>
            )}
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close design notes"
            className="px-3 py-1.5 font-mono text-xs uppercase tracking-widest border border-white/25 text-[#EEE7D7] hover:border-[#FF7849] hover:text-[#FF7849] transition-colors cursor-pointer bg-transparent"
          >
            [ CLOSE (ESC) ]
          </button>
        </header>

        {/* Responsive 2-Col Desktop / Single-Col Mobile */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Left: Uncropped Artwork + Measured Specs */}
          <div className="md:col-span-5 space-y-4">
            {media && (
              <div className="border border-white/15 bg-black/40 p-3 flex items-center justify-center">
                <img
                  src={media.src || media.file}
                  srcSet={media.srcset}
                  alt={media.alt || note.title}
                  className="max-h-[45vh] md:max-h-[54vh] w-auto max-w-full object-contain"
                />
              </div>
            )}

            {note.specs && (
              <dl className="border border-white/15 bg-black/25 p-4 grid grid-cols-1 gap-3 font-mono text-xs m-0">
                {note.specs.dimensions && (
                  <div>
                    <dt className="text-[10px] uppercase tracking-widest text-[#968E7F]">Dimensions</dt>
                    <dd className="text-[#EEE7D7] mt-0.5 m-0">{note.specs.dimensions}</dd>
                  </div>
                )}
                {note.specs.primaryHex && (
                  <div>
                    <dt className="text-[10px] uppercase tracking-widest text-[#968E7F]">Key Colours</dt>
                    <dd className="text-[#EEE7D7] mt-0.5 m-0">{note.specs.primaryHex}</dd>
                  </div>
                )}
                {note.specs.scaleNote && (
                  <div>
                    <dt className="text-[10px] uppercase tracking-widest text-[#968E7F]">Scale / Contrast Note</dt>
                    <dd className="text-[#B8B0A0] mt-0.5 m-0 leading-relaxed">{note.specs.scaleNote}</dd>
                  </div>
                )}
              </dl>
            )}
          </div>

          {/* Right: 6-Stage Accordion Notes */}
          <div className="md:col-span-7 space-y-2.5">
            {STAGE_LABELS.map((st) => {
              const copy = note.stages?.[st.key];
              if (!copy) return null;
              const open = openKeys.has(st.key);

              return (
                <div key={st.key} className="border border-white/15 bg-black/20">
                  <button
                    type="button"
                    onClick={() => toggleStage(st.key)}
                    aria-expanded={open}
                    className="w-full px-4 py-3 flex items-center justify-between text-left font-mono text-xs uppercase tracking-wider text-[#EEE7D7] hover:text-[#FF7849] cursor-pointer bg-transparent"
                  >
                    <span>{st.label}</span>
                    <span className="text-[#FF7849] font-bold">{open ? '−' : '+'}</span>
                  </button>
                  {open && (
                    <div className="px-4 pb-4 pt-1 text-sm sm:text-[15px] leading-relaxed text-[#D8CFC0] border-t border-white/10">
                      {copy}
                    </div>
                  )}
                </div>
              );
            })}

            {isCleanOwnerNote(note.ownerNote) && (
              <div className="border-l-2 border-[#FF7849] pl-4 py-2 mt-4">
                <div className="font-mono text-[10px] uppercase tracking-widest text-[#FF7849] mb-1">
                  {PROVENANCE_META.owner.label}
                </div>
                <p className="text-sm leading-relaxed text-[#EEE7D7] m-0">{note.ownerNote}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  return createPortal(modal, document.body);
}
