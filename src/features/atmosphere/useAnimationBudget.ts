import { useEffect, useState } from 'react';

export interface AnimationBudget {
  reducedMotion: boolean;
  isPageVisible: boolean;
  /** True when continuous canvas loops should actively tick */
  shouldAnimate: boolean;
  /** 0.4..1.0 multiplier scaling particle density to screen and hardware capability */
  densityScale: number;
}

function computeDensityScale(): number {
  if (typeof window === 'undefined') return 1;
  const width = window.innerWidth;
  const cores = navigator.hardwareConcurrency || 4;
  let scale = 1;
  if (width < 480) scale *= 0.48;
  else if (width < 640) scale *= 0.55;
  else if (width < 1024) scale *= 0.78;
  if (cores <= 4) scale *= 0.8;
  return Math.max(0.38, Math.min(1, scale));
}

export function useAnimationBudget(): AnimationBudget {
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const [isPageVisible, setIsPageVisible] = useState<boolean>(() => {
    if (typeof document === 'undefined') return true;
    return document.visibilityState !== 'hidden';
  });

  const [densityScale, setDensityScale] = useState<number>(() => computeDensityScale());

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onMotionChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onMotionChange);

    const onVisibility = () => {
      setIsPageVisible(document.visibilityState !== 'hidden');
    };
    document.addEventListener('visibilitychange', onVisibility);

    const onResize = () => {
      const next = computeDensityScale();
      setDensityScale((prev) => (prev === next ? prev : next));
    };

    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      mq.removeEventListener('change', onMotionChange);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return {
    reducedMotion,
    isPageVisible,
    shouldAnimate: !reducedMotion && isPageVisible,
    densityScale,
  };
}
