'use client';

import Lenis from 'lenis';
import { useEffect } from 'react';

/**
 * Heavier, eased page scrolling. A low lerp makes the page glide and settle,
 * and the reduced wheel multiplier adds resistance. Skipped for reduced motion
 * and on touch devices, which keep native scrolling.
 */
export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const lenis = new Lenis({
      lerp: 0.065,
      wheelMultiplier: 0.7,
      smoothWheel: true,
      anchors: { offset: -72, duration: 1.6, easing: (t: number) => 1 - Math.pow(1 - t, 4) },
    });

    let raf = requestAnimationFrame(function loop(time) {
      lenis.raf(time);
      raf = requestAnimationFrame(loop);
    });

    return () => {
      cancelAnimationFrame(raf);
      lenis.destroy();
    };
  }, []);

  return null;
}
