import React, { useRef } from 'react';

/**
 * Magnetic Button Interaction
 * Pulls slightly toward cursor within bounding box and snaps back.
 */
export default function MagneticButton({
  children,
  strength = 0.3,
  className = '',
  onClick,
  ...rest
}) {
  const btnRef = useRef(null);

  const handleMouseMove = (e) => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || !btnRef.current) return;

    const { left, top, width, height } = btnRef.current.getBoundingClientRect();
    const x = e.clientX - (left + width / 2);
    const y = e.clientY - (top + height / 2);

    btnRef.current.style.transform = `translate3d(${x * strength}px, ${y * strength}px, 0)`;
  };

  const handleMouseLeave = () => {
    if (!btnRef.current) return;
    btnRef.current.style.transform = 'translate3d(0px, 0px, 0)';
    btnRef.current.style.transition = 'transform 0.4s cubic-bezier(0.16, 1, 0.3, 1)';
  };

  const handleMouseEnter = () => {
    if (!btnRef.current) return;
    btnRef.current.style.transition = 'none';
  };

  return (
    <button
      ref={btnRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onMouseEnter={handleMouseEnter}
      onClick={onClick}
      className={`inline-block select-none will-change-transform ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}
