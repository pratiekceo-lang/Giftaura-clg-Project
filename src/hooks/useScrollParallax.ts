import { useEffect, useRef } from 'react';
import { calculateParallaxOffset } from '../utils/motion';

export function useScrollParallax<T extends HTMLElement = HTMLDivElement>(
  maxShiftPx = 42
) {
  const ref = useRef<T | null>(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let rafId = 0;

    const update = () => {
      rafId = 0;
      const el = ref.current;
      if (!el) return;
      const sectionHeight = el.parentElement?.offsetHeight || 680;
      if (window.scrollY > sectionHeight * 1.4) return;
      const { translateY, scale } = calculateParallaxOffset(
        window.scrollY,
        sectionHeight,
        maxShiftPx
      );
      const minCoverScale = 1 + (2 * Math.abs(translateY) + 4) / sectionHeight;
      const safeScale = Number(Math.max(scale, minCoverScale).toFixed(4));
      el.style.transform = `translate3d(0, ${translateY}px, 0) scale(${safeScale})`;
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [maxShiftPx]);

  return ref;
}
