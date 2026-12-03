import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export default function Reveal({
  children,
  delay = 0,
  duration = 0.8,
  y = 30,
  className = '',
  triggerOnce = true,
}) {
  const elRef = useRef(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const el = elRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { opacity: 0, y },
        {
          opacity: 1,
          y: 0,
          duration,
          delay,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 85%',
            once: triggerOnce,
          },
        }
      );
    });

    return () => ctx.revert();
  }, [delay, duration, y, triggerOnce]);

  return (
    <div ref={elRef} className={className}>
      {children}
    </div>
  );
}
