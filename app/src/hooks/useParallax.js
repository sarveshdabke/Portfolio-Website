import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * useParallax Hook (§T6)
 * - ScrollTrigger scrub for scroll-driven depth
 * - gsap.quickTo for weighted pointer parallax
 * - Strict amplitude caps: scroll <= 120px, pointer <= 20px
 * - Automatic disable on touch and prefers-reduced-motion
 */
export function useParallax({
  speed = 0.2, // Scroll speed ratio
  scrollDistance = 40, // Max scroll displacement in px (capped at 120px)
  pointerFactor = 0, // Max pointer displacement in px (capped at 20px)
  axis = 'y', // 'y' | 'x'
  triggerRef = null,
} = {}) {
  const elementRef = useRef(null);

  useEffect(() => {
    const el = elementRef.current;
    if (!el) return;

    // Guards: reduced motion or touch devices (§T6)
    const isReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isTouch = window.matchMedia('(pointer: coarse)').matches;
    if (isReduced || isTouch) return;

    // Enforce strict amplitude caps (§T6)
    const cappedScroll = Math.max(-120, Math.min(120, scrollDistance));
    const cappedPointer = Math.max(-20, Math.min(20, pointerFactor));

    const ctx = gsap.context(() => {
      // If both scroll and pointer are active, pointer should use an inner wrapper or animate relative
      // To prevent gsap overwriting scrollTrigger transform values on x/y, we manage them cleanly:
      const prop = axis === 'x' ? 'x' : 'y';

      // 1. Scroll-driven parallax with ScrollTrigger scrub
      if (cappedScroll !== 0) {
        const trigger = triggerRef?.current || el.parentElement || el;

        gsap.fromTo(
          el,
          { [prop]: -cappedScroll * 0.5 },
          {
            [prop]: cappedScroll * 0.5,
            ease: 'none',
            scrollTrigger: {
              trigger,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.8,
              invalidateOnRefresh: true,
            },
          }
        );
      }

      // 2. Pointer-driven parallax with gsap.quickTo
      if (cappedPointer !== 0 && cappedScroll === 0) {
        const xTo = gsap.quickTo(el, 'x', { duration: 0.8, ease: 'power2.out' });
        const yTo = gsap.quickTo(el, 'y', { duration: 0.8, ease: 'power2.out' });

        const onMouseMove = (e) => {
          const nx = (e.clientX / window.innerWidth - 0.5) * 2; // -1 to 1
          const ny = (e.clientY / window.innerHeight - 0.5) * 2;
          xTo(nx * cappedPointer);
          yTo(ny * cappedPointer);
        };

        window.addEventListener('mousemove', onMouseMove, { passive: true });
        return () => window.removeEventListener('mousemove', onMouseMove);
      }
    }, el);

    return () => ctx.revert();
  }, [speed, scrollDistance, pointerFactor, axis, triggerRef]);

  return elementRef;
}
