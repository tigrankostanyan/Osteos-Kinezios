import { useEffect, useRef, useState } from 'react';
import { useReducedMotionSafe } from '@/hooks/useReducedMotionSafe';

export function useCountUp(target: number, durationMs = 1200) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const prefersReduced = useReducedMotionSafe();
  const [isInView, setIsInView] = useState(false);
  const [count, setCount] = useState<number>(target);

  useEffect(() => {
    const el = ref.current;
    if (!el || isInView) return;
    if (typeof IntersectionObserver === 'undefined') {
      setIsInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setIsInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [isInView]);

  useEffect(() => {
    if (!isInView || prefersReduced) {
      setCount(target);
      return;
    }

    setCount(0);
    let startTimestamp: number | null = null;
    let rafId = 0;

    const step = (timestamp: number) => {
      if (startTimestamp === null) startTimestamp = timestamp;
      const elapsed = timestamp - startTimestamp;
      const progress = Math.min(elapsed / durationMs, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.round(eased * target));

      if (progress < 1) {
        rafId = window.requestAnimationFrame(step);
      }
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [isInView, target, durationMs, prefersReduced]);

  return { ref, count };
}
