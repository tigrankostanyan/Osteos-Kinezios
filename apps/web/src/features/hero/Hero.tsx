import { Suspense, lazy, useEffect, useMemo, useRef } from 'react';
import { ArrowUpRight, CheckCircle2, Download } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Container } from '@/components/ui/Container';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { usePwaInstall } from '@/hooks/usePwaInstall';
import { useReducedMotionSafe } from '@/hooks/useReducedMotionSafe';
import { useScrollToSection } from '@/hooks/useScrollToSection';

import { usePublicSite } from '@/context/PublicSiteContext';
import { HeroRightColumn } from '@/features/hero/HeroRightColumn';
import { getInitialAvatarStyle } from '@/features/testimonials/avatarStyle';
import { DEFAULT_MEDIA_URLS, resolveMediaUrl } from '@/lib/apiClient';

const HERO_DOCTOR_SM = resolveMediaUrl('/images/hero/hero-doctor-sm.webp');

const PwaInstallModal = lazy(() =>
  import('@/features/hero/PwaInstallModal').then((m) => ({ default: m.PwaInstallModal }))
);

export function Hero() {
  const { t, i18n } = useTranslation();
  const { settings, media, testimonials } = usePublicSite();
  const isHy = i18n.language === 'hy';
  const scrollToSection = useScrollToSection();
  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const prefersReducedMotion = useReducedMotionSafe();
  const enableParallax = isDesktop && !prefersReducedMotion;
  const { isInstalled, isIos, isGuideOpen, triggerInstall, closeGuide } = usePwaInstall();

  const reviewStats = useMemo(() => {
    const active = testimonials.filter((item) => item.isActive !== false);
    const count = active.length;
    const avg =
      count > 0
        ? active.reduce((sum, item) => sum + Math.min(Math.max(item.rating ?? 5, 1), 5), 0) / count
        : 5;
    const formattedRating = avg.toFixed(1);
    const filledStars = Math.round(avg);
    const avatars = active.slice(0, 4).map((item) => {
      const displayName = t(item.name, { defaultValue: item.name });
      return {
        id: item.id,
        name: displayName,
        ...getInitialAvatarStyle(displayName),
      };
    });
    const extraCount = Math.max(0, count - avatars.length);
    return { count, formattedRating, filledStars, avatars, extraCount };
  }, [testimonials, t]);

  const sectionRef = useRef<HTMLElement>(null);
  const bgCircleRef = useRef<HTMLDivElement>(null);
  const titleWrapRef = useRef<HTMLDivElement>(null);
  const ctaWrapRef = useRef<HTMLDivElement>(null);
  const tagsWrapRef = useRef<HTMLDivElement>(null);
  const rightColRef = useRef<HTMLDivElement>(null);
  const clinicImgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const applyTransforms = (p: number) => {
      if (bgCircleRef.current) {
        bgCircleRef.current.style.transform = `translate3d(0, ${(p * -115).toFixed(2)}px, 0) scale(${(1 + p * 0.09).toFixed(4)})`;
      }
      if (titleWrapRef.current) {
        titleWrapRef.current.style.transform = `translate3d(0, ${(p * -58).toFixed(2)}px, 0)`;
      }
      if (ctaWrapRef.current) {
        ctaWrapRef.current.style.transform = `translate3d(0, ${(p * -78).toFixed(2)}px, 0)`;
      }
      if (tagsWrapRef.current) {
        tagsWrapRef.current.style.transform = `translate3d(0, ${(p * -44).toFixed(2)}px, 0)`;
      }
      if (rightColRef.current) {
        rightColRef.current.style.transform = `translate3d(0, ${(p * -80).toFixed(2)}px, 0)`;
      }
      if (clinicImgRef.current) {
        clinicImgRef.current.style.transform = `translate3d(0, ${(p * -36).toFixed(2)}px, 0)`;
      }
    };

    const clearTransforms = () => {
      const nodes = [
        bgCircleRef.current,
        titleWrapRef.current,
        ctaWrapRef.current,
        tagsWrapRef.current,
        rightColRef.current,
        clinicImgRef.current,
      ];
      for (const node of nodes) {
        if (node) node.style.transform = '';
      }
    };

    if (!enableParallax) {
      clearTransforms();
      return;
    }

    let current = Math.min(1, Math.max(0, window.scrollY / 380));
    let target = current;
    let rafId: number | null = null;
    applyTransforms(current);

    const tick = () => {
      current += (target - current) * 0.16;
      if (Math.abs(target - current) < 0.0005) {
        current = target;
        applyTransforms(current);
        rafId = null;
        return;
      }
      applyTransforms(current);
      rafId = window.requestAnimationFrame(tick);
    };

    const onScroll = () => {
      target = Math.min(1, Math.max(0, window.scrollY / 380));
      if (rafId === null) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [enableParallax]);

  return (
    <section
      ref={sectionRef}
      id="home"
      className="bg-white pt-3 pb-4 sm:pt-4 sm:pb-6 lg:pt-5 lg:pb-6 xl:pt-6 xl:pb-8 overflow-hidden"
    >
      <Container>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-stretch">
          {/* Main Left Bento Card */}
          <div className="lg:col-span-8 flex flex-col">
            <div className="h-full flex-1">
              <div className="h-full sm:min-h-[540px] lg:min-h-[570px] xl:min-h-[600px] relative rounded-[24px] xs:rounded-[30px] sm:rounded-[38px] bg-[#edf5f3] overflow-hidden p-4 xs:p-6 sm:p-9 lg:p-11 flex flex-col justify-between border border-[#d6ebe6] shadow-xs">
                {/* Soft decorative background shapes (pure radial-gradients, zero filter blur) */}
                <div
                  className="absolute -left-16 -top-16 h-72 w-72 xs:h-80 xs:w-80 rounded-full bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.72)_0%,rgba(255,255,255,0)_72%)] pointer-events-none"
                  aria-hidden="true"
                />
                <div
                  ref={bgCircleRef}
                  className="hidden sm:block absolute sm:right-6 sm:top-6 sm:h-[460px] sm:w-[460px] rounded-full bg-[radial-gradient(circle_at_center,#c7e4dc_0%,rgba(205,231,224,0.72)_58%,rgba(215,234,228,0)_76%)] pointer-events-none lg:will-change-transform"
                  aria-hidden="true"
                />
                <div
                  className="absolute left-20 bottom-0 h-80 w-80 rounded-full bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.45)_0%,rgba(255,255,255,0)_72%)] pointer-events-none"
                  aria-hidden="true"
                />

                {/* Top content - cleanly separated on the left */}
                <div className="relative z-20 w-full sm:max-w-[380px] lg:max-w-[430px] xl:max-w-[470px]">
                  <div>
                    <div
                      ref={titleWrapRef}
                      className="lg:will-change-transform"
                    >
                      <h1 className="text-[24px] xs:text-[28px] sm:text-[34px] md:text-[38px] lg:text-[40px] xl:text-[44px] font-black tracking-[-0.025em] text-[#0c232c] leading-[1.15] sm:leading-[1.16] break-words">
                        <span className="block">
                          {isHy ? settings.heroTitleLine1 : t('hero.titleLine1')}
                        </span>
                        <span className="block mt-1">
                          <span className="text-[#007675]">
                            {isHy ? settings.heroTitleHighlight : t('hero.titleHighlight')}
                          </span>{' '}
                          <span className="inline">
                            {isHy ? settings.heroTitleLine2 : t('hero.titleLine2')}
                          </span>
                        </span>
                      </h1>

                      <p className="mt-3 xs:mt-4 text-xs xs:text-[13px] sm:text-[14.5px] lg:text-[15.5px] text-slate-700 font-medium leading-relaxed w-full sm:max-w-[390px]">
                        {isHy ? settings.heroSubtitle : t('hero.subtitle')}
                      </p>
                    </div>

                    <div
                      ref={ctaWrapRef}
                      className="mt-5 xs:mt-6 sm:mt-7 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3 w-full lg:will-change-transform"
                    >
                      <button
                        type="button"
                        onClick={() => scrollToSection('booking')}
                        className="group inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#006e6d] via-[#007b7a] to-[#008281] hover:brightness-105 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] text-white font-bold text-xs xs:text-[13px] sm:text-[14px] px-4 xs:px-5 sm:px-6 py-3 xs:py-3.5 sm:py-4 transition-all duration-200 shadow-[0_6px_20px_rgba(0,118,117,0.34)] hover:shadow-[0_10px_28px_rgba(0,118,117,0.46)] cursor-pointer focus-visible:outline-none border border-teal-300/30 text-center sm:whitespace-nowrap sm:shrink-0"
                      >
                        <span className="truncate">{isHy ? settings.heroPrimaryCta : t('hero.primaryCta')}</span>
                        <ArrowUpRight className="h-4 w-4 sm:h-5 sm:w-5 stroke-[2.3] shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </button>

                      <button
                        type="button"
                        onClick={triggerInstall}
                        disabled={isInstalled}
                        className="inline-flex items-center justify-center gap-1.5 rounded-full bg-white/95 hover:bg-white text-[#0c232c] hover:text-[#02B0AF] disabled:opacity-75 disabled:cursor-default font-bold text-xs xs:text-[13px] sm:text-[14px] px-4 sm:px-5 py-3 xs:py-3.5 sm:py-4 transition-all duration-200 shadow-xs border border-[#cbe6e0] hover:border-[#02B0AF]/50 cursor-pointer focus-visible:outline-none text-center sm:whitespace-nowrap sm:shrink-0"
                      >
                        {isInstalled ? (
                          <CheckCircle2 className="h-4 w-4 text-[#02B0AF] shrink-0" />
                        ) : (
                          <Download className="h-4 w-4 text-[#02B0AF] shrink-0" />
                        )}
                        <span className="truncate">{isInstalled ? t('hero.appInstalled') : t('hero.installApp')}</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* 4 Feature Pill Badges - responsive 1-col on <360px, 2-col on >=360px */}
                <div
                  ref={tagsWrapRef}
                  className="mt-5 xs:mt-7 sm:mt-12 grid grid-cols-1 xs:grid-cols-2 gap-2 sm:gap-2.5 w-full sm:max-w-[350px] lg:max-w-[375px] relative z-20 lg:will-change-transform"
                >
                  {[
                    isHy ? settings.heroTag1 : t('hero.tag1'),
                    isHy ? settings.heroTag2 : t('hero.tag2'),
                    isHy ? settings.heroTag3 : t('hero.tag3'),
                    isHy ? settings.heroTag4 : t('hero.tag4'),
                  ].map((tag, idx) => (
                    <div
                      key={idx}
                      className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-2 xs:px-3.5 sm:px-4 xs:py-2.5 text-[11px] xs:text-xs sm:text-[12.5px] font-bold text-[#112327] shadow-2xs border border-white/90 min-w-0"
                    >
                      <span className="text-[#007675] text-[12px] leading-none shrink-0" aria-hidden="true">✦</span>
                      <span className="truncate">{tag}</span>
                    </div>
                  ))}
                </div>

                {/* Single Responsive Seated Doctor Image (mobile bottom-docked, sm+ right-bottom anchored) */}
                <div className="relative z-10 mt-6 -mx-4 -mb-4 xs:-mx-6 xs:-mb-6 pt-4 flex items-end justify-center sm:absolute sm:right-2 sm:bottom-0 sm:top-4 sm:mt-0 sm:mx-0 sm:mb-0 sm:pt-0 sm:w-[50%] lg:w-[52%] xl:w-[50%] sm:justify-end pointer-events-none select-none overflow-hidden sm:overflow-visible">
                  {/* Mobile backdrop circle rising behind the doctor */}
                  <div
                    aria-hidden="true"
                    className="sm:hidden pointer-events-none absolute left-1/2 bottom-[-46px] -translate-x-1/2 h-[310px] w-[310px] xs:h-[365px] xs:w-[365px] rounded-full bg-gradient-to-b from-[#cde5de] via-[#d7ece6] to-[#e4f2ee] ring-1 ring-white/50"
                  />
                  <img
                    src={media.heroDoctor}
                    srcSet={
                      media.heroDoctor === DEFAULT_MEDIA_URLS.heroDoctor
                        ? `${HERO_DOCTOR_SM} 456w, ${DEFAULT_MEDIA_URLS.heroDoctor} 912w`
                        : undefined
                    }
                    sizes={
                      media.heroDoctor === DEFAULT_MEDIA_URLS.heroDoctor
                        ? '(max-width: 639px) 365px, (min-width: 1024px) 430px, 340px'
                        : undefined
                    }
                    alt={t('hero.photoAlt')}
                    width={912}
                    height={1100}
                    className="relative z-10 block h-[330px] xs:h-[380px] sm:h-[90%] lg:h-[94%] w-full max-w-[96%] sm:max-w-full object-contain object-bottom sm:object-right-bottom"
                    loading="eager"
                    fetchpriority="high"
                    decoding="async"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: 3 Stacked Cards */}
          <HeroRightColumn
            rightColRef={rightColRef}
            clinicImgRef={clinicImgRef}
            reviewStats={reviewStats}
            settings={settings}
            heroClinicUrl={media.heroClinic}
            isHy={isHy}
            onScrollToTestimonials={() => scrollToSection('testimonials')}
          />
        </div>
      </Container>

      {isGuideOpen && (
        <Suspense fallback={null}>
          <PwaInstallModal open={isGuideOpen} isIos={isIos} onClose={closeGuide} />
        </Suspense>
      )}
    </section>
  );
}
