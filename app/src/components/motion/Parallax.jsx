import React from 'react';
import { useParallax } from '../../hooks/useParallax';

/**
 * Parallax Component Wrapper (§T6)
 * Wraps any element and applies smooth GSAP ScrollTrigger / pointer parallax
 * without altering internal image aspect ratios or clipping artwork.
 */
export default function Parallax({
  children,
  speed = 0.2,
  scrollDistance = 40,
  pointerFactor = 0,
  axis = 'y',
  triggerRef = null,
  className = '',
  style = {},
  ...rest
}) {
  const ref = useParallax({
    speed,
    scrollDistance,
    pointerFactor,
    axis,
    triggerRef,
  });

  return (
    <div
      ref={ref}
      className={`will-change-transform ${className}`}
      style={style}
      {...rest}
    >
      {children}
    </div>
  );
}
