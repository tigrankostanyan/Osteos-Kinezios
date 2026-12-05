import { useEffect, useRef } from 'react';
import type Lenis from 'lenis';
import { useReducedMotionSafe } from '@/hooks/useReducedMotionSafe';

let activeLenisInstance: Lenis | null = null;

export function getLenisInstance(): Lenis | null {
  return activeLenisInstance;
}

export function useLenis(): React.MutableRefObject<Lenis | null> {
  const lenisRef = useRef<Lenis | null>(null);
  const prefersReduced = useReducedMotionSafe();

  useEffect(() => {
    if (prefersReduced) {
      lenisRef.current = null;
      activeLenisInstance = null;
      return;
    }

    let cancelled = false;
    let started = false;
    let rafId = 0;
    let lenis: Lenis | null = null;

    const initLenis = () => {
      if (started || cancelled) return;
      started = true;
      window.removeEventListener('wheel', initLenis);
      window.removeEventListener('touchstart', initLenis);

      void import('lenis').then(({ default: LenisCtor }) => {
        if (cancelled) return;

        lenis = new LenisCtor({
          duration: 1.05,
          easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
          smoothWheel: true,
        });

        lenisRef.current = lenis;
        activeLenisInstance = lenis;

        const raf = (time: number) => {
          lenis?.raf(time);
          rafId = window.requestAnimationFrame(raf);
        };

        rafId = window.requestAnimationFrame(raf);
      });
    };

    window.addEventListener('wheel', initLenis, { passive: true, once: true });
    window.addEventListener('touchstart', initLenis, { passive: true, once: true });

    return () => {
      cancelled = true;
      window.removeEventListener('wheel', initLenis);
      window.removeEventListener('touchstart', initLenis);
      if (rafId) window.cancelAnimationFrame(rafId);
      if (lenis) {
        lenis.destroy();
        if (activeLenisInstance === lenis) {
          activeLenisInstance = null;
        }
      }
      lenisRef.current = null;
    };
  }, [prefersReduced]);

  return lenisRef;
}
