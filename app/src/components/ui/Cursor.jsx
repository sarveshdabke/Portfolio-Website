import React, { useEffect, useState, useRef } from 'react';

/**
 * Registration Crosshair Cursor with Context-Aware Mono Pill State
 * Hidden on touch devices and respects prefers-reduced-motion
 */
export default function Cursor() {
  const [enabled, setEnabled] = useState(false);
  const [cursorText, setCursorText] = useState('');
  const [isHovering, setIsHovering] = useState(false);
  const [isNearRight, setIsNearRight] = useState(false);
  const [isNearBottom, setIsNearBottom] = useState(false);
  const cursorRef = useRef(null);

  const pos = useRef({ x: -100, y: -100, targetX: -100, targetY: -100 });

  useEffect(() => {
    // Only enable on devices with fine pointer (mouse) and no reduced motion
    const hasFinePointer = window.matchMedia('(pointer: fine)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!hasFinePointer || reducedMotion) return;
    setEnabled(true);

    const onMouseMove = (e) => {
      pos.current.targetX = e.clientX;
      pos.current.targetY = e.clientY;

      setIsNearRight(e.clientX > window.innerWidth - 130);
      setIsNearBottom(e.clientY > window.innerHeight - 70);

      // Check for elements with data-cursor attribute
      const target = e.target.closest('[data-cursor]');
      if (target) {
        const text = target.getAttribute('data-cursor');
        setCursorText(text || '');
        setIsHovering(true);
      } else {
        setCursorText('');
        setIsHovering(false);
      }
    };

    window.addEventListener('mousemove', onMouseMove);

    // Smooth animation loop for weighted lag
    let rafId;
    const loop = () => {
      pos.current.x += (pos.current.targetX - pos.current.x) * 0.22;
      pos.current.y += (pos.current.targetY - pos.current.y) * 0.22;

      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate3d(${pos.current.x}px, ${pos.current.y}px, 0)`;
      }
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      cancelAnimationFrame(rafId);
    };
  }, []);

  if (!enabled) return null;

  return (
    <div
      ref={cursorRef}
      className="fixed top-0 left-0 pointer-events-none z-[9999] -translate-x-1/2 -translate-y-1/2 transition-opacity duration-200 select-none"
      aria-hidden="true"
    >
      {/* Precision Crosshair Target */}
      <div className="w-6 h-6 flex items-center justify-center text-[var(--color-ink)] opacity-75 mix-blend-difference pointer-events-none">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="6" stroke="currentColor" strokeWidth="1" />
          <line x1="0" y1="12" x2="24" y2="12" stroke="currentColor" strokeWidth="1" />
          <line x1="12" y1="0" x2="12" y2="24" stroke="currentColor" strokeWidth="1" />
        </svg>
      </div>

      {/* Offset Context Label (Never covers row text under pointer, B4) */}
      {isHovering && cursorText && (
        <div
          className={`absolute pointer-events-none bg-[var(--color-signal)] text-white px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider font-bold shadow-md flex items-center gap-1.5 whitespace-nowrap animate-in fade-in zoom-in-95 duration-150 ${
            isNearRight ? '-left-2 -translate-x-full' : 'left-5'
          } ${isNearBottom ? '-top-2 -translate-y-full' : 'top-5'}`}
        >
          <span className="w-1.5 h-1.5 bg-white rounded-none" />
          <span>{cursorText}</span>
        </div>
      )}
    </div>
  );
}
