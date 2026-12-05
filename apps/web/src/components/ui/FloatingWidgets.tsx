import { useEffect, useRef } from 'react';
import { useRouterState } from '@tanstack/react-router';
import { ArrowUp } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { getLenisInstance } from '@/hooks/useLenis';
import { useReducedMotionSafe } from '@/hooks/useReducedMotionSafe';
import { useScrollProgress } from '@/hooks/useScrollProgress';

export function FloatingWidgets() {
  const { t } = useTranslation();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const prefersReducedMotion = useReducedMotionSafe();
  const { showScrollTop } = useScrollProgress();
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;

    const getTargetRatio = () => {
      const doc = document.documentElement;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      return Math.min(1, Math.max(0, window.scrollY / maxScroll));
    };

    let current = getTargetRatio();
    let target = current;
    let rafId: number | null = null;

    const render = (value: number) => {
      bar.style.transform = `translate3d(0, 0, 0) scaleX(${value.toFixed(5)})`;
    };

    render(current);

    const tick = () => {
      const diff = target - current;
      if (prefersReducedMotion || Math.abs(diff) < 0.0004) {
        current = target;
        render(current);
        rafId = null;
        return;
      }

      current += diff * 0.2;
      render(current);
      rafId = window.requestAnimationFrame(tick);
    };

    const syncTarget = () => {
      target = getTargetRatio();
      if (rafId === null) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && document.documentElement) {
      resizeObserver = new ResizeObserver(syncTarget);
      resizeObserver.observe(document.documentElement);
    }

    window.addEventListener('scroll', syncTarget, { passive: true });
    window.addEventListener('resize', syncTarget, { passive: true });

    return () => {
      window.removeEventListener('scroll', syncTarget);
      window.removeEventListener('resize', syncTarget);
      resizeObserver?.disconnect();
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [pathname, prefersReducedMotion]);

  const scrollToTop = () => {
    const lenis = getLenisInstance();
    if (lenis) {
      lenis.scrollTo(0);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <>
      {/* Top Scroll Progress Line */}
      <div
        ref={barRef}
        aria-hidden="true"
        style={{
          top: 'env(safe-area-inset-top, 0px)',
          transform: 'translate3d(0, 0, 0) scaleX(0)',
        }}
        className="fixed left-0 right-0 z-50 h-[3px] bg-gradient-to-r from-[#019897] via-[#02B0AF] to-[#00d2d0] origin-left pointer-events-none shadow-[0_1px_8px_rgba(2,176,175,0.5)] will-change-transform"
      />

      {/* Scroll to Top Button */}
      <div className="fixed right-3 sm:right-5 bottom-[calc(88px+env(safe-area-inset-bottom,0px))] md:bottom-6 z-40 pointer-events-none transition-all duration-300">
        <button
          type="button"
          onClick={scrollToTop}
          aria-label={t('widgets.scrollToTop')}
          aria-hidden={!showScrollTop}
          tabIndex={showScrollTop ? 0 : -1}
          className={`flex h-10 w-10 xs:h-11 xs:w-11 items-center justify-center rounded-full border border-teal-200/80 bg-white/95 text-[#007675] shadow-md transition-all duration-200 hover:bg-teal-50 hover:border-[#007675] cursor-pointer focus-visible:outline-none ${
            showScrollTop
              ? 'visible pointer-events-auto opacity-100 scale-100'
              : 'invisible pointer-events-none opacity-0 scale-90'
          }`}
        >
          <ArrowUp className="h-4.5 w-4.5 xs:h-5 xs:w-5 stroke-[2.5]" />
        </button>
      </div>
    </>
  );
}
