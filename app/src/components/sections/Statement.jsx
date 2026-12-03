import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { siteConfig } from '../../data/content';
import Label from '../ui/Label';

gsap.registerPlugin(ScrollTrigger);

export default function Statement() {
  const containerRef = useRef(null);
  const wordsRef = useRef([]);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        wordsRef.current,
        { opacity: 0.15 },
        {
          opacity: 1,
          stagger: 0.05,
          ease: 'none',
          scrollTrigger: {
            trigger: containerRef.current,
            start: 'top 75%',
            end: 'bottom 45%',
            scrub: true,
          },
        }
      );
    });

    return () => ctx.revert();
  }, []);

  const fullText = `${siteConfig.statement.primary} ${siteConfig.statement.secondary}`;
  const words = fullText.split(' ');

  return (
    <section ref={containerRef} className="py-32 border-b border-[var(--color-hairline)]">
      <div className="flex items-center gap-3 mb-10">
        <Label>PROOF STATEMENT</Label>
        <span className="font-mono text-xs opacity-60">/ 04</span>
      </div>

      <div className="max-w-5xl">
        <p className="text-3xl md:text-5xl lg:text-6xl font-bold uppercase tracking-tight leading-[1.15] text-[var(--color-ink)]">
          {words.map((word, idx) => (
            <span
              key={idx}
              ref={(el) => (wordsRef.current[idx] = el)}
              className="inline-block mr-[0.25em] transition-opacity"
            >
              {word}
            </span>
          ))}
        </p>
      </div>
    </section>
  );
}
