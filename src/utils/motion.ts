/**
 * Pure math helpers for scroll progress, parallax depth, and stagger choreography.
 */

export function calculateScrollProgress(
  scrollY: number,
  scrollHeight: number,
  innerHeight: number
): number {
  const maxScroll = Math.max(0, scrollHeight - innerHeight);
  if (maxScroll === 0) return 0;
  return Math.min(1, Math.max(0, scrollY / maxScroll));
}

export function calculateParallaxOffset(
  scrollY: number,
  sectionHeight: number,
  maxShiftPx = 42
): { translateY: number; scale: number } {
  if (sectionHeight <= 0 || scrollY <= 0) {
    return { translateY: 0, scale: 1 };
  }
  const progress = Math.min(1, Math.max(0, scrollY / sectionHeight));
  return {
    translateY: Number((progress * maxShiftPx).toFixed(2)),
    scale: Number((1 + progress * 0.055).toFixed(4)),
  };
}

export function getStaggerDelay(
  index: number,
  stepMs = 65,
  maxDelayMs = 420
): number {
  if (index <= 0 || stepMs <= 0) return 0;
  return Math.min(maxDelayMs, Math.round(index * stepMs));
}
