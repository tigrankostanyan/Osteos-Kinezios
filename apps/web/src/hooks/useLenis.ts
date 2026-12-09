import { useEffect, useRef } from 'react';
import type Lenis from 'lenis';
import { useReducedMotionSafe } from '@/hooks/useReducedMotionSafe';

let activeLenisInstance: Lenis | null = null;

export function getLenisInstance(): Lenis | null {
  return activeLenisInstance;
}

function shouldUseNativeScroll(): boolean {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return true;
  // Touch / mobile devices already have hardware-accelerated momentum scrolling.
  if (window.matchMedia?.('(pointer: coarse)').matches || navigator.maxTouchPoints > 0) {
    return true;
  }
  // Safari (macOS & iOS WebKit) has native 120Hz momentum scroll; Lenis wheel
  // hijacking desyncs with WebKit's compositor and causes visible stutter.
  const ua = navigator.userAgent;
  const isSafari = /Safari/i.test(ua) && !/Chrome|Chromium|CriOS|Edg|OPR|Android/i.test(ua);
  return isSafari;
}

export function useLenis(): React.MutableRefObject<Lenis | null> {
  const lenisRef = useRef<Lenis | null>(null);
  const prefersReduced = useReducedMotionSafe();

  useEffect(() => {
    if (prefersReduced || shouldUseNativeScroll()) {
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

      void import('lenis').then(({ default: LenisCtor }) => {
        if (cancelled) return;

        lenis = new LenisCtor({
          duration: 1.0,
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

    return () => {
      cancelled = true;
      window.removeEventListener('wheel', initLenis);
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
