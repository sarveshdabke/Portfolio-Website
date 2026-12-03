import React, { useEffect, useState, useRef } from 'react';
import CropMarks from './CropMarks';
import ItemNotesPanel from './ItemNotesPanel';
import { useItemProcessNote } from '../../data/processLoader';

export default function Lightbox({
  images = [],
  currentIndex = 0,
  isOpen = false,
  onClose,
  onNavigate,
}) {
  const [index, setIndex] = useState(currentIndex);
  const [notesOpen, setNotesOpen] = useState(false);
  const notesBtnRef = useRef(null);

  useEffect(() => {
    setIndex(currentIndex);
  }, [currentIndex]);

  useEffect(() => {
    if (!isOpen) {
      setNotesOpen(false);
      return;
    }

    const handleKeyDown = (e) => {
      if (notesOpen) return; // ItemNotesPanel handles Esc first
      if (e.key === 'Escape') onClose?.();
      if (e.key === 'ArrowRight') handleNext();
      if (e.key === 'ArrowLeft') handlePrev();
    };

    window.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, index, images.length, notesOpen]);

  const handleNext = () => {
    const nextIdx = (index + 1) % images.length;
    setIndex(nextIdx);
    onNavigate?.(nextIdx);
  };

  const handlePrev = () => {
    const prevIdx = (index - 1 + images.length) % images.length;
    setIndex(prevIdx);
    onNavigate?.(prevIdx);
  };

  const current = images[index];
  const currentId = current?.id || null;
  const itemNote = useItemProcessNote(currentId);

  if (!isOpen || images.length === 0) return null;

  return (
    <div
      className="fixed inset-0 z-[10000] bg-[#121110]/95 backdrop-blur-md flex flex-col justify-between p-4 md:p-8 select-none"
      role="dialog"
      aria-modal="true"
      aria-label="Image Lightbox Viewer"
    >
      <ItemNotesPanel
        itemId={currentId}
        isOpen={notesOpen}
        onClose={() => setNotesOpen(false)}
        returnFocusRef={notesBtnRef}
      />

      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-white font-mono text-xs uppercase tracking-widest pb-4 border-b border-white/15">
        <div>
          <span>SPECIMEN PLATE {String(index + 1).padStart(2, '0')}</span>
          <span className="text-[var(--color-signal)]"> / </span>
          <span>{String(images.length).padStart(2, '0')}</span>
        </div>
        <div className="flex flex-wrap items-center gap-3 sm:gap-5">
          <span className="hidden lg:inline-block opacity-60">USE ARROW KEYS OR CLICK TO NAVIGATE</span>
          {itemNote && (
            <button
              ref={notesBtnRef}
              type="button"
              onClick={() => setNotesOpen(true)}
              className="px-3 py-1 border border-[#FF7849] text-[#FF7849] hover:bg-[#FF7849] hover:text-[#121110] transition-colors cursor-pointer"
            >
              [ DESIGN NOTES ]
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1 border border-white/20 hover:border-[var(--color-signal)] hover:text-[var(--color-signal)] transition-colors cursor-pointer"
          >
            [ CLOSE (ESC) ]
          </button>
        </div>
      </div>

      {/* Main Image Stage */}
      <div className="relative my-auto max-h-[80vh] flex items-center justify-center p-2">
        <CropMarks size={20} className="absolute inset-2" color="#FF4F12" />

        <div className="relative max-h-[75vh] max-w-[90vw] overflow-hidden shadow-2xl">
          <img
            src={current.src || current}
            alt={current.alt || 'Detailed design specimen'}
            className="max-h-[75vh] w-auto object-contain mx-auto transition-transform duration-300"
          />
        </div>

        {/* Prev / Next Hit Areas */}
        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={handlePrev}
              className="absolute left-2 top-1/2 -translate-y-1/2 p-4 text-white hover:text-[var(--color-signal)] transition-colors font-mono text-2xl cursor-pointer"
              aria-label="Previous image"
            >
              ←
            </button>
            <button
              type="button"
              onClick={handleNext}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-4 text-white hover:text-[var(--color-signal)] transition-colors font-mono text-2xl cursor-pointer"
              aria-label="Next image"
            >
              →
            </button>
          </>
        )}
      </div>

      {/* Bottom Caption & Metadata Bar */}
      <div className="pt-4 border-t border-white/15 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-white font-mono text-xs">
        <p className="opacity-90 m-0">{current.alt || 'Original artwork plate'}</p>
        <div className="opacity-60">
          {current.width && current.height ? `${current.width} × ${current.height} px` : 'Native Vector SVG'}
        </div>
      </div>
    </div>
  );
}
