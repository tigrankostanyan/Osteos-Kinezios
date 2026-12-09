import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Container } from '@/components/ui/Container';
import { Reveal } from '@/components/ui/Reveal';
import { SectionTitle } from '@/components/ui/SectionTitle';
import { usePublicSite } from '@/context/PublicSiteContext';
import { KinezoTreatmentCard } from './KinezoTreatmentCard';
import { StandardTreatmentCard } from './StandardTreatmentCard';

export function Comparison() {
  const { t, i18n } = useTranslation();
  const { settings } = usePublicSite();
  const isHy = i18n.language === 'hy';
  const prefersReducedMotion = useReducedMotion();

  const cardsRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: cardsRef,
    offset: ['start 96%', 'center 54%'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 24,
    mass: 0.45,
    restDelta: 0.001,
  });

  const leftCardY = useTransform(smoothProgress, [0, 0.78], [96, 0]);
  const leftCardOpacity = useTransform(smoothProgress, [0, 0.48], [0.08, 1]);
  const leftCardScale = useTransform(smoothProgress, [0, 0.78], [0.95, 1]);

  const rightCardY = useTransform(smoothProgress, [0.06, 0.86], [116, 0]);
  const rightCardOpacity = useTransform(smoothProgress, [0.06, 0.54], [0.08, 1]);
  const rightCardScale = useTransform(smoothProgress, [0.06, 0.86], [0.95, 1]);

  const vsScale = useTransform(smoothProgress, [0.25, 0.85], [0.55, 1]);
  const vsOpacity = useTransform(smoothProgress, [0.25, 0.65], [0, 1]);
  const vsRotate = useTransform(smoothProgress, [0.25, 0.85], [-18, 0]);

  return (
    <section
      id="comparison"
      className="relative bg-[#f3f9f8] py-14 sm:py-24 border-y border-[#e2f0ee] overflow-hidden scroll-mt-20"
    >
      <div
        className="pointer-events-none absolute -left-40 top-1/4 h-96 w-96 rounded-full bg-[radial-gradient(circle_at_center,rgba(2,176,175,0.09)_0%,transparent_70%)]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -right-40 bottom-1/4 h-96 w-96 rounded-full bg-[radial-gradient(circle_at_center,rgba(2,176,175,0.09)_0%,transparent_70%)]"
        aria-hidden="true"
      />

      <Container>
        <Reveal>
          <div className="text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 mb-3">
              <span className="h-2 w-2 rounded-full bg-[#EAB308]" aria-hidden="true" />
              <span className="text-[11px] sm:text-[12px] font-extrabold uppercase tracking-widest text-[#008f90]">
                {isHy ? settings.comparisonTag : t('comparison.tag')}
              </span>
            </div>

            <SectionTitle
              text={isHy ? settings.comparisonTitle : t('comparison.title')}
              accentWords={2}
            />

            <p className="mt-3.5 text-xs sm:text-[14px] leading-relaxed text-gray-500 font-medium max-w-2xl mx-auto">
              {isHy ? settings.comparisonSubtitle : t('comparison.subtitle')}
            </p>
          </div>
        </Reveal>

        <div ref={cardsRef} className="mt-10 sm:mt-16 w-full relative">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-8 lg:gap-10 items-stretch relative">
            <div
              className="hidden md:block absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-30 pointer-events-none"
              aria-hidden="true"
            >
              <motion.div
                style={
                  prefersReducedMotion
                    ? undefined
                    : { scale: vsScale, opacity: vsOpacity, rotate: vsRotate }
                }
                className="flex h-16 w-16 lg:h-[74px] lg:w-[74px] items-center justify-center rounded-full bg-gradient-to-br from-[#FDE047] via-[#F59E0B] to-[#D97706] text-white font-black italic text-lg lg:text-xl shadow-[0_10px_32px_rgba(245,158,11,0.5)] border-4 border-white select-none will-change-transform"
              >
                <span className="drop-shadow-xs tracking-wider">{t('comparison.vs')}</span>
              </motion.div>
            </div>

            <StandardTreatmentCard
              settings={settings}
              isHy={isHy}
              prefersReducedMotion={prefersReducedMotion}
              smoothProgress={smoothProgress}
              y={leftCardY}
              opacity={leftCardOpacity}
              scale={leftCardScale}
            />

            <div className="flex md:hidden items-center justify-center -my-3 z-20">
              <div className="h-12 w-12 xs:h-14 xs:w-14 rounded-full bg-gradient-to-br from-[#FDE047] via-[#F59E0B] to-[#D97706] text-white font-black italic text-sm xs:text-base shadow-lg border-4 border-white flex items-center justify-center">
                <span className="drop-shadow-xs">{t('comparison.vs')}</span>
              </div>
            </div>

            <KinezoTreatmentCard
              settings={settings}
              isHy={isHy}
              prefersReducedMotion={prefersReducedMotion}
              smoothProgress={smoothProgress}
              y={rightCardY}
              opacity={rightCardOpacity}
              scale={rightCardScale}
            />
          </div>

          <p className="mt-8 sm:mt-12 text-center text-[11px] sm:text-[12.5px] text-gray-400 font-medium max-w-2xl mx-auto leading-relaxed">
            {t('comparison.footnote')}
          </p>
        </div>
      </Container>
    </section>
  );
}
