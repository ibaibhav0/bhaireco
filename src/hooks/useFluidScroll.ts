import { useEffect, type RefObject } from 'react';

/**
 * Spring-interpolated scroll physics driver.
 * Updates CSS custom properties (--scroll-y, --scroll-progress, --scroll-velocity)
 * and an optional progress bar ref inside a self-settling rAF loop with zero React re-renders.
 */
export function useFluidScroll(
  progressBarRef?: RefObject<HTMLDivElement | null>,
  resetKey?: string
): void {
  useEffect(() => {
    const root = document.documentElement;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let targetY = window.scrollY;
    let currentY = window.scrollY;
    let velocity = 0;
    let rafId: number | null = null;

    const getMaxScroll = () =>
      Math.max(1, root.scrollHeight - window.innerHeight);

    const applyFrame = (y: number, vel: number) => {
      const progress = Math.min(1, Math.max(0, y / getMaxScroll()));
      root.style.setProperty('--scroll-y', `${y.toFixed(2)}px`);
      root.style.setProperty('--scroll-progress', progress.toFixed(4));
      root.style.setProperty('--scroll-velocity', vel.toFixed(2));

      if (progressBarRef?.current) {
        progressBarRef.current.style.transform = `scaleX(${progress.toFixed(4)})`;
      }
    };

    const tick = () => {
      const delta = targetY - currentY;
      velocity = delta * 0.14;
      currentY += velocity;

      applyFrame(currentY, velocity);

      if (Math.abs(delta) > 0.25) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        currentY = targetY;
        applyFrame(currentY, 0);
        rafId = null;
      }
    };

    const onScroll = () => {
      targetY = window.scrollY;
      if (reducedMotion) {
        applyFrame(targetY, 0);
        return;
      }
      if (rafId === null) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    applyFrame(targetY, 0);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [progressBarRef, resetKey]);
}
