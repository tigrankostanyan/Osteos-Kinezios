import { useEffect, useRef } from 'react';
import { useRouterState } from '@tanstack/react-router';
import { ArrowUp, CalendarCheck, Phone } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { usePublicSite } from '@/context/PublicSiteContext';
import { CLINIC_CONTACT } from '@/lib/constants';
import { getLenisInstance } from '@/hooks/useLenis';
import { useScrollProgress } from '@/hooks/useScrollProgress';
import { useScrollToSection } from '@/hooks/useScrollToSection';

export function FloatingWidgets() {
  const { t } = useTranslation();
  const { settings } = usePublicSite();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { showScrollTop, isScrolled } = useScrollProgress();
  const scrollToSection = useScrollToSection();
  const barRef = useRef<HTMLDivElement>(null);

  const displayPhone = settings.phoneDisplay || CLINIC_CONTACT.phoneDisplay;
  const phoneHref = `tel:${displayPhone.replace(/[^+\d]/g, '')}`;
  const showMobileBar = isScrolled && pathname !== '/booking';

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
      {/* Top Silk-Smooth Scroll Progress Line */}
      <div
        ref={barRef}
        aria-hidden="true"
        style={{ transform: 'scaleX(0)' }}
        className="fixed left-0 right-0 top-0 z-50 h-[3.5px] bg-gradient-to-r from-[#019897] via-[#02B0AF] to-[#00d2d0] origin-left pointer-events-none shadow-[0_1px_8px_rgba(2,176,175,0.6)] will-change-transform"
      />

      {/* Scroll to Top Button (sits cleanly above mobile sticky bar on small screens) */}
      <div
        className={`fixed right-3 sm:right-5 z-40 pointer-events-none transition-all duration-300 ${
          showMobileBar ? 'bottom-[78px] md:bottom-6' : 'bottom-5 sm:bottom-6'
        }`}
      >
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

      {/* Compact Sticky Mobile Action Bar (< md) */}
      <div
        aria-hidden={!showMobileBar}
        className={`md:hidden fixed inset-x-3 bottom-3 z-40 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          showMobileBar
            ? 'visible translate-y-0 opacity-100 pointer-events-auto'
            : 'invisible translate-y-6 opacity-0 pointer-events-none'
        }`}
        style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
      >
        <div className="mx-auto max-w-md rounded-full bg-[#071113]/95 border border-white/[0.12] p-1.5 shadow-[0_12px_36px_rgba(0,0,0,0.42)] flex items-center gap-1.5">
          <a
            href={phoneHref}
            tabIndex={showMobileBar ? 0 : -1}
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-white/[0.08] active:scale-[0.98] border border-white/[0.1] py-2.5 px-4 text-xs font-bold text-white transition-all"
          >
            <Phone className="h-3.5 w-3.5 text-[#3ee0df] shrink-0" />
            <span className="truncate">{t('faq.callNow')}</span>
          </a>

          <button
            type="button"
            tabIndex={showMobileBar ? 0 : -1}
            onClick={() => scrollToSection('booking')}
            className="flex-[1.35] inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#006e6d] via-[#007b7a] to-[#008281] active:scale-[0.98] py-2.5 px-4 text-xs font-bold text-white shadow-[0_6px_18px_rgba(0,118,117,0.35)] transition-all cursor-pointer"
          >
            <CalendarCheck className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{t('nav.booking')}</span>
          </button>
        </div>
      </div>
    </>
  );
}
