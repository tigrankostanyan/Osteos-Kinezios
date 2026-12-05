import { useEffect, useRef } from 'react';
import { ArrowUp } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { getLenisInstance } from '@/hooks/useLenis';
import { useScrollProgress } from '@/hooks/useScrollProgress';

export function FloatingWidgets() {
  const { t } = useTranslation();
  const { showScrollTop } = useScrollProgress();
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;

    let maxScroll = 1;
    let pendingScrollY = 0;
    let rafId: number | null = null;

    const updateMaxScroll = (docHeight: number) => {
      maxScroll = Math.max(1, docHeight - window.innerHeight);
    };

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && document.documentElement) {
      resizeObserver = new ResizeObserver((entries) => {
        const h = entries[0]?.contentRect.height;
        if (h && h > 0) updateMaxScroll(h);
      });
      resizeObserver.observe(document.documentElement);
    }

    const updateBar = () => {
      rafId = null;
      const ratio = Math.min(1, Math.max(0, pendingScrollY / maxScroll));
      bar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    };

    const onScroll = () => {
      pendingScrollY = window.scrollY;
      if (rafId === null) {
        rafId = window.requestAnimationFrame(updateBar);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      resizeObserver?.disconnect();
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, []);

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
        style={{ transform: 'scaleX(0)' }}
        className="fixed left-0 right-0 top-0 z-50 h-[3.5px] bg-gradient-to-r from-[#019897] via-[#02B0AF] to-[#00d2d0] origin-left pointer-events-none shadow-[0_1px_8px_rgba(2,176,175,0.6)] will-change-transform"
      />

      {/* Scroll to Top Button */}
      <div className="fixed right-3 sm:right-5 bottom-[104px] md:bottom-6 z-40 pointer-events-none transition-all duration-300">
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
