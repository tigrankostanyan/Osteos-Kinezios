import { Suspense, lazy, useEffect, useMemo, useRef } from 'react';
import { ArrowUpRight, CheckCircle2, Download, Star } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Container } from '@/components/ui/Container';
import { Reveal } from '@/components/ui/Reveal';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { usePwaInstall } from '@/hooks/usePwaInstall';
import { useReducedMotionSafe } from '@/hooks/useReducedMotionSafe';
import { useScrollToSection } from '@/hooks/useScrollToSection';

import { usePublicSite } from '@/context/PublicSiteContext';
import { getInitialAvatarStyle } from '@/features/testimonials/avatarStyle';
import { DEFAULT_MEDIA_URLS, resolveMediaUrl } from '@/lib/apiClient';

const HERO_DOCTOR_SM = resolveMediaUrl('/images/hero/hero-doctor-sm.webp');
const HERO_CLINIC_SM = resolveMediaUrl('/images/hero/hero-clinic-sm.webp');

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

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || !enableParallax) {
      if (el) el.style.setProperty('--hero-p', '0');
      return;
    }

    let current = Math.min(1, Math.max(0, window.scrollY / 380));
    let target = current;
    let rafId: number | null = null;
    el.style.setProperty('--hero-p', current.toFixed(4));

    const tick = () => {
      current += (target - current) * 0.16;
      if (Math.abs(target - current) < 0.0005) {
        current = target;
        el.style.setProperty('--hero-p', current.toFixed(4));
        rafId = null;
        return;
      }
      el.style.setProperty('--hero-p', current.toFixed(4));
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
      className="bg-white pt-6 pb-4 sm:pt-10 sm:pb-6 lg:pt-12 lg:pb-8 xl:pt-14 xl:pb-8 overflow-hidden"
    >
      <Container>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-stretch">
          {/* Main Left Bento Card */}
          <div className="lg:col-span-8 flex flex-col">
            <div className="h-full flex-1">
              <div className="h-full sm:min-h-[580px] lg:min-h-[620px] xl:min-h-[650px] relative rounded-[24px] xs:rounded-[30px] sm:rounded-[38px] bg-[#edf5f3] overflow-hidden p-4 xs:p-6 sm:p-10 lg:p-12 flex flex-col justify-between border border-[#d6ebe6] shadow-xs">
                {/* Soft decorative background shapes (pure radial-gradients, zero filter blur) */}
                <div
                  className="absolute -left-16 -top-16 h-72 w-72 xs:h-80 xs:w-80 rounded-full bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.72)_0%,rgba(255,255,255,0)_72%)] pointer-events-none"
                  aria-hidden="true"
                />
                <div
                  style={
                    enableParallax
                      ? {
                          transform:
                            'translate3d(0, calc(var(--hero-p, 0) * -115px), 0) scale(calc(1 + var(--hero-p, 0) * 0.09))',
                        }
                      : undefined
                  }
                  className="hidden sm:block absolute sm:right-8 sm:top-14 sm:h-[480px] sm:w-[480px] rounded-full bg-[radial-gradient(circle_at_center,#d7eae4_0%,rgba(215,234,228,0.65)_58%,rgba(215,234,228,0)_75%)] pointer-events-none lg:will-change-transform"
                  aria-hidden="true"
                />
                <div
                  className="absolute left-20 bottom-0 h-80 w-80 rounded-full bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.45)_0%,rgba(255,255,255,0)_72%)] pointer-events-none"
                  aria-hidden="true"
                />

                {/* Top content - cleanly separated on the left */}
                <div className="relative z-20 w-full sm:max-w-[350px] lg:max-w-[385px] xl:max-w-[410px]">
                  <div>
                    <div
                      style={
                        enableParallax
                          ? { transform: 'translate3d(0, calc(var(--hero-p, 0) * -58px), 0)' }
                          : undefined
                      }
                      className="lg:will-change-transform"
                    >
                      <h1 className="text-[24px] xs:text-[30px] sm:text-4xl md:text-5xl lg:text-[48px] xl:text-[52px] font-black tracking-[-0.02em] text-[#0c232c] leading-[1.32] sm:leading-[1.34] break-words">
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
                      style={
                        enableParallax
                          ? { transform: 'translate3d(0, calc(var(--hero-p, 0) * -78px), 0)' }
                          : undefined
                      }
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
                  style={
                    enableParallax
                      ? { transform: 'translate3d(0, calc(var(--hero-p, 0) * -44px), 0)' }
                      : undefined
                  }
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
                <div className="relative z-10 mt-6 -mx-4 -mb-4 xs:-mx-6 xs:-mb-6 pt-4 flex items-end justify-center sm:absolute sm:right-0 sm:bottom-0 sm:top-0 sm:mt-0 sm:mx-0 sm:mb-0 sm:pt-0 sm:w-[52%] lg:w-[54%] xl:w-[52%] sm:justify-end pointer-events-none select-none overflow-hidden sm:overflow-visible">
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
                    className="relative z-10 block h-[310px] xs:h-[365px] sm:h-auto sm:max-h-full w-auto max-w-[96%] sm:max-w-full object-contain object-bottom sm:object-right-bottom"
                    loading="eager"
                    fetchpriority="high"
                    decoding="async"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: 3 Stacked Cards */}
          <div
            style={
              enableParallax
                ? { transform: 'translate3d(0, calc(var(--hero-p, 0) * -80px), 0)' }
                : undefined
            }
            className="lg:col-span-4 flex flex-col gap-4 sm:gap-6 justify-between lg:will-change-transform"
          >
            {/* Card 1: Reviews & Rating Card in Brand Teal (Live from real testimonials) */}
            <Reveal yOffset={30} delay={0.08}>
              <button
                type="button"
                onClick={() => scrollToSection('testimonials')}
                className="w-full text-left rounded-[26px] xs:rounded-[30px] sm:rounded-[34px] p-4.5 xs:p-6 sm:p-7 bg-[#007675] hover:bg-[#006867] text-white shadow-sm flex flex-col justify-between relative overflow-hidden transition-colors cursor-pointer focus-visible:outline-none"
              >
                {/* Glow backdrop */}
                <div
                  className="pointer-events-none absolute -right-10 -bottom-10 h-36 w-36 rounded-full bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.16)_0%,transparent_70%)]"
                  aria-hidden="true"
                />

                <div className="flex items-center justify-between gap-2.5 relative z-10 flex-wrap w-full">
                  {/* Overlapping Initial Avatars matching TestimonialCard */}
                  <div className="flex -space-x-2.5 xs:-space-x-3 items-center min-h-8 xs:min-h-9 sm:min-h-10">
                    {reviewStats.avatars.map((avatar) => (
                      <div
                        key={avatar.id}
                        title={avatar.name}
                        aria-hidden="true"
                        style={{ backgroundColor: avatar.backgroundColor }}
                        className="flex h-8 w-8 xs:h-9 xs:w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full border-2 border-white text-xs sm:text-sm font-extrabold text-white shadow-2xs select-none"
                      >
                        {avatar.initial}
                      </div>
                    ))}
                    {reviewStats.extraCount > 0 && (
                      <div
                        aria-hidden="true"
                        className="flex h-8 w-8 xs:h-9 xs:w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full border-2 border-white bg-[#0b2428] text-[10.5px] sm:text-xs font-extrabold text-white shadow-2xs select-none"
                      >
                        +{reviewStats.extraCount}
                      </div>
                    )}
                  </div>

                  {/* Real Calculated Rating Stars */}
                  <div className="text-right">
                    <div className="flex items-center justify-end gap-0.5">
                      {Array.from({ length: 5 }).map((_, idx) => (
                        <Star
                          key={idx}
                          className={
                            idx < reviewStats.filledStars
                              ? 'h-3.5 w-3.5 sm:h-4 sm:w-4 fill-amber-300 text-amber-300'
                              : 'h-3.5 w-3.5 sm:h-4 sm:w-4 text-white/35'
                          }
                        />
                      ))}
                    </div>
                    <span className="mt-0.5 block text-[10.5px] xs:text-[11px] sm:text-xs font-bold text-teal-50">
                      {t('hero.ratingSummary', {
                        rating: reviewStats.formattedRating,
                        count: reviewStats.count,
                      })}
                    </span>
                  </div>
                </div>

                <p className="mt-3 xs:mt-4 text-[11.5px] xs:text-xs sm:text-[13px] text-white font-medium leading-relaxed relative z-10">
                  {isHy ? settings.heroRatingDesc : t('hero.ratingDesc')}
                </p>
              </button>
            </Reveal>

            {/* Card 2: Clinic Session Photo */}
            <Reveal yOffset={30} delay={0.15} className="flex-1 flex flex-col">
              <div className="rounded-[26px] xs:rounded-[30px] sm:rounded-[34px] overflow-hidden relative shadow-sm border border-gray-100 flex-1 min-h-[170px] xs:min-h-[190px] sm:min-h-[220px]">
                <img
                  style={
                    enableParallax
                      ? { transform: 'translate3d(0, calc(var(--hero-p, 0) * -36px), 0)' }
                      : undefined
                  }
                  src={media.heroClinic}
                  srcSet={
                    media.heroClinic === DEFAULT_MEDIA_URLS.heroClinic
                      ? `${HERO_CLINIC_SM} 704w, ${DEFAULT_MEDIA_URLS.heroClinic} 1128w`
                      : undefined
                  }
                  sizes={media.heroClinic === DEFAULT_MEDIA_URLS.heroClinic ? '(max-width: 1023px) 92vw, 400px' : undefined}
                  alt="KINEZO Clinic"
                  width={600}
                  height={400}
                  className="w-full h-[115%] -mt-[5%] object-cover lg:will-change-transform"
                  loading="lazy"
                  decoding="async"
                />
              </div>
            </Reveal>

            {/* Card 3: Dark Stats Metric Card */}
            <Reveal yOffset={30} delay={0.22}>
              <div className="rounded-[24px] xs:rounded-[30px] sm:rounded-[34px] p-4 xs:p-6 sm:p-7 bg-[#112327] text-white shadow-sm grid grid-cols-2 gap-2.5 xs:gap-5 border border-[#1e3439]">
                <div className="border-r border-white/10 pr-2 xs:pr-4 min-w-0">
                  <div className="text-xl xs:text-3xl sm:text-4xl font-black text-white tracking-tight leading-none">
                    {isHy ? settings.heroStat1Num : t('hero.stat1Num')}
                  </div>
                  <div className="mt-1.5 xs:mt-2 text-[10.5px] xs:text-xs text-gray-300 font-medium leading-tight break-words">
                    {isHy ? settings.heroStat1Text : t('hero.stat1Text')}
                  </div>
                </div>

                <div className="pl-1.5 xs:pl-2 min-w-0">
                  <div className="text-xl xs:text-3xl sm:text-4xl font-black text-white tracking-tight leading-none">
                    {isHy ? settings.heroStat2Num : t('hero.stat2Num')}
                  </div>
                  <div className="mt-1.5 xs:mt-2 text-[10.5px] xs:text-xs text-gray-300 font-medium leading-tight break-words">
                    {isHy ? settings.heroStat2Text : t('hero.stat2Text')}
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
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
