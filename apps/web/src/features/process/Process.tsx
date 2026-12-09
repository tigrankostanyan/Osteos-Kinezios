import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Infinity as InfinityIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { PROCESS_STEPS } from '@/data/process';
import { Container } from '@/components/ui/Container';
import { Reveal } from '@/components/ui/Reveal';
import { SectionTitle } from '@/components/ui/SectionTitle';
import { usePublicSite } from '@/context/PublicSiteContext';
import { ProcessStep } from '@/features/process/ProcessStep';
import { useReducedMotionSafe } from '@/hooks/useReducedMotionSafe';
import { useScrollToSection } from '@/hooks/useScrollToSection';
import { cn } from '@/lib/cn';

const STEP_Y_POSITIONS = [74, 211, 349, 486] as const;
const SVG_WIDTH = 140;
const SVG_HEIGHT = 560;
const CURVE_BASE_X = 116;
const CURVE_DIP_X = 32;

function buildOrganicCurvePath(activeY: number): string {
  const spread = 124;
  const topY = Math.max(0, activeY - spread);
  const bottomY = Math.min(SVG_HEIGHT, activeY + spread);

  return [
    `M ${CURVE_BASE_X} 0`,
    `L ${CURVE_BASE_X} ${topY}`,
    `C ${CURVE_BASE_X} ${activeY - spread * 0.45}, ${CURVE_DIP_X} ${activeY - spread * 0.55}, ${CURVE_DIP_X} ${activeY}`,
    `C ${CURVE_DIP_X} ${activeY + spread * 0.55}, ${CURVE_BASE_X} ${activeY + spread * 0.45}, ${CURVE_BASE_X} ${bottomY}`,
    `L ${CURVE_BASE_X} ${SVG_HEIGHT}`,
  ].join(' ');
}

export function Process() {
  const { t, i18n } = useTranslation();
  const { settings } = usePublicSite();
  const scrollToSection = useScrollToSection();
  const prefersReducedMotion = useReducedMotionSafe();
  const isHy = i18n.language === 'hy';
  const [activeIndex, setActiveIndex] = useState(0);

  const activeStep = PROCESS_STEPS[activeIndex] ?? PROCESS_STEPS[0];
  const activeY = STEP_Y_POSITIONS[activeIndex] ?? STEP_Y_POSITIONS[0];
  const curvePath = buildOrganicCurvePath(activeY);

  return (
    <section
      id="process"
      className="relative w-full bg-[#071113] py-16 sm:py-24 lg:py-28 border-y border-white/[0.08] scroll-mt-16 overflow-hidden"
    >
      {/* Subtle Atmospheric Center Teal Glow (matching FAQ dark canvas) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-[600px] w-[820px] max-w-[92vw] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(2,176,175,0.16)_0%,rgba(2,176,175,0.06)_44%,transparent_72%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 -left-24 h-80 w-80 rounded-full bg-[radial-gradient(circle_at_center,rgba(2,176,175,0.13)_0%,rgba(2,176,175,0.03)_45%,transparent_72%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 right-8 h-96 w-96 rounded-full bg-[radial-gradient(circle_at_center,rgba(2,176,175,0.12)_0%,rgba(2,176,175,0.03)_45%,transparent_72%)]"
      />

      <Container className="relative z-10">
        {/* Section Header (scroll-driven) */}
        <Reveal yOffset={46} className="max-w-2xl mx-auto mb-12 sm:mb-16 text-center">
          <span className="inline-flex items-center gap-2 rounded-full bg-[#02B0AF]/15 border border-[#02B0AF]/25 px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-widest text-[#3ee0df]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#3ee0df]" />
            {isHy ? 'Քայլ առ քայլ' : i18n.language === 'ru' ? 'Шаг за шагом' : 'Step by Step'}
          </span>
          <SectionTitle
            text={isHy ? settings.processTitle || t('process.title') : t('process.title')}
            tone="dark"
            className="mt-3.5"
          />
        </Reveal>

        {/* Full-Bleed Atmospheric Curved-Path Stage (each item rises individually with scroll) */}
        <div className="relative w-full">

          {/* Mobile / Tablet Step Selector Pills (< lg) */}
          <div className="lg:hidden relative z-10 mb-7">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 xs:gap-2.5">
              {PROCESS_STEPS.map((step, idx) => {
                const Icon = step.icon;
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={step.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-pressed={isActive}
                    className={cn(
                      'group relative overflow-hidden flex flex-col items-center justify-center gap-1.5 xs:gap-2 rounded-2xl p-2.5 xs:p-3 text-center backdrop-blur-md transition-all duration-400 ease-out cursor-pointer border min-w-0',
                      isActive
                        ? 'bg-[#02B0AF]/18 border-[#02B0AF]/50 text-white shadow-[0_8px_24px_rgba(2,176,175,0.2)]'
                        : 'bg-white/[0.04] border-white/[0.1] text-white/75 hover:bg-[#02B0AF]/12 hover:border-[#02B0AF]/35 hover:text-white'
                    )}
                  >
                    <span
                      className={cn(
                        'flex h-10 w-10 items-center justify-center rounded-full transition-colors duration-400',
                        isActive ? 'bg-[#02B0AF]/30 text-[#3ee0df]' : 'bg-white/[0.07] text-white/80 group-hover:text-[#3ee0df]'
                      )}
                    >
                      <Icon className="h-5 w-5 stroke-[1.9]" aria-hidden="true" />
                    </span>
                    <span className="text-[11px] font-bold leading-tight line-clamp-2">
                      {t(step.titleKey)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Main 3-Column Desktop Composition (locked 560px height on lg+ so switching never wobbles or clips) */}
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 items-center gap-8 lg:gap-4">
            {/* Left Column: 4 Vertical Interactive Step Orbs (each rises individually with scroll) */}
            <div className="hidden lg:flex lg:col-span-4 flex-col justify-between h-[560px] py-8 pr-2">
              {PROCESS_STEPS.map((step, idx) => (
                <Reveal key={step.id} yOffset={44} delay={idx * 0.05}>
                  <ProcessStep
                    step={step}
                    isActive={idx === activeIndex}
                    onSelect={() => setActiveIndex(idx)}
                  />
                </Reveal>
              ))}
            </div>

            {/* Center Column: Organic Animated Curved Spine + Dead-Center Glowing Node */}
            <Reveal yOffset={48} delay={0.08} className="hidden lg:block lg:col-span-2 relative h-[560px] select-none">
              <svg
                viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
                preserveAspectRatio="none"
                className="h-full w-full overflow-visible"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="process-curve-grad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="rgba(2,176,175,0.28)" />
                    <stop offset="45%" stopColor="rgba(62,224,223,0.78)" />
                    <stop offset="100%" stopColor="rgba(2,176,175,0.95)" />
                  </linearGradient>
                </defs>
                {/* Soft outer glow */}
                <motion.path
                  animate={{ d: curvePath }}
                  transition={{
                    duration: prefersReducedMotion ? 0.01 : 0.72,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  fill="none"
                  stroke="rgba(2,176,175,0.22)"
                  strokeWidth="8"
                  strokeLinecap="round"
                />
                {/* Crisp main luminous stroke */}
                <motion.path
                  animate={{ d: curvePath }}
                  transition={{
                    duration: prefersReducedMotion ? 0.01 : 0.72,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  fill="none"
                  stroke="url(#process-curve-grad)"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              </svg>

              {/* Zero-size anchor centered strictly on the curve apex (CURVE_DIP_X, activeY) */}
              <motion.div
                animate={{ top: `${(activeY / SVG_HEIGHT) * 100}%` }}
                transition={{
                  duration: prefersReducedMotion ? 0.01 : 0.72,
                  ease: [0.22, 1, 0.36, 1],
                }}
                style={{ left: `${(CURVE_DIP_X / SVG_WIDTH) * 100}%` }}
                className="absolute h-0 w-0 pointer-events-none"
              >
                {/* Glowing dot dead-center on the white curve */}
                <span className="absolute left-0 top-0 -translate-x-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-full bg-white/25 backdrop-blur-xs shadow-[0_0_24px_rgba(255,255,255,0.65)]">
                  <span className="h-3.5 w-3.5 rounded-full bg-white shadow-[0_0_12px_rgba(255,255,255,0.95)]" />
                </span>

                {/* Step label cleanly positioned inside the open curve belly, never overlapping the line */}
                <AnimatePresence mode="wait">
                  <motion.span
                    key={activeStep.stepNumber}
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReducedMotion ? undefined : { opacity: 0, y: -4 }}
                    transition={{ duration: prefersReducedMotion ? 0.01 : 0.32, ease: 'easeOut' }}
                    className="absolute left-6 top-0 -translate-y-1/2 whitespace-nowrap text-[13.5px] font-bold tracking-wide text-white/95 drop-shadow-xs"
                  >
                    {t('process.stepLabel', { number: activeStep.stepNumber })}
                  </motion.span>
                </AnimatePresence>
              </motion.div>
            </Reveal>

            {/* Right Column: Single-Cell CSS Grid Cross-Fade (scroll-driven per block) */}
            <div className="lg:col-span-6 lg:pl-6 xl:pl-10 min-w-0">
              <div className="grid items-center lg:min-h-[560px]">
                <AnimatePresence initial={false}>
                  <motion.div
                    key={activeStep.id}
                    initial={
                      prefersReducedMotion
                        ? { opacity: 1 }
                        : { opacity: 0, y: 12, filter: 'blur(4px)' }
                    }
                    animate={{
                      opacity: 1,
                      y: 0,
                      filter: 'blur(0px)',
                      transition: {
                        duration: prefersReducedMotion ? 0.01 : 0.55,
                        ease: [0.22, 1, 0.36, 1],
                      },
                    }}
                    exit={
                      prefersReducedMotion
                        ? { opacity: 0 }
                        : {
                            opacity: 0,
                            y: -10,
                            filter: 'blur(4px)',
                            transition: {
                              duration: 0.32,
                              ease: [0.4, 0, 0.2, 1],
                            },
                          }
                    }
                    className="col-start-1 row-start-1 w-full"
                  >
                    {/* Dark Frosted Glass Card with Subtle Brand Teal Hover Glow */}
                    <Reveal yOffset={50} delay={0.04}>
                    <div className="group relative rounded-[24px] sm:rounded-[28px] bg-white/[0.03] backdrop-blur-xl border border-white/[0.1] hover:border-[#02B0AF]/40 p-5 sm:p-7 shadow-[0_24px_60px_rgba(0,0,0,0.38)] overflow-hidden transition-colors duration-500">
                      {/* Soft Brand Teal Ambient Hover Glow behind content */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 opacity-55 group-hover:opacity-100 transition-opacity duration-500 bg-[radial-gradient(ellipse_70%_80%_at_50%_40%,rgba(2,176,175,0.18),transparent_72%)]"
                      />
                      {/* Subtle top sheen */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-white/[0.06] to-transparent"
                      />

                      <div className="relative z-10 flex items-center justify-between gap-3 mb-4">
                        <h3 className="text-base xs:text-lg sm:text-[19px] font-bold text-white tracking-tight">
                          {t(activeStep.titleKey)}
                        </h3>
                        <span className="lg:hidden shrink-0 rounded-full bg-[#02B0AF]/20 border border-[#02B0AF]/30 px-2.5 py-0.5 text-[11px] font-bold text-[#3ee0df]">
                          {t('process.stepLabel', { number: activeStep.stepNumber })}
                        </span>
                      </div>

                      <ul className="relative z-10 space-y-2.5">
                        {activeStep.pointKeys.map((pointKey) => (
                          <li
                            key={pointKey}
                            className="flex items-start gap-3 text-xs xs:text-[13px] sm:text-[14px] text-slate-200 group-hover:text-white font-medium leading-snug transition-colors duration-300"
                          >
                            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#02B0AF]/90 text-[#052329] shadow-[0_0_12px_rgba(2,176,175,0.45)]">
                              <Check className="h-3 w-3 stroke-[3]" aria-hidden="true" />
                            </span>
                            <span className="min-w-0 break-words">{t(pointKey)}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    </Reveal>

                    {/* Bold Action Title + Subtitle */}
                    <Reveal yOffset={44} delay={0.12}>
                    <div className="mt-5 sm:mt-6">
                      <h4 className="text-xl xs:text-2xl sm:text-[26px] xl:text-[28px] font-black text-white tracking-tight leading-tight">
                        {t(activeStep.actionTitleKey)}
                      </h4>
                      <p className="mt-2 text-xs xs:text-[13.5px] sm:text-[14.5px] text-slate-400 font-medium leading-relaxed max-w-xl">
                        {t(activeStep.actionDescKey)}
                      </p>

                      {/* Frosted Translucent Bottom Pill */}
                      <button
                        type="button"
                        onClick={() => scrollToSection('booking')}
                        className="mt-4 inline-flex items-center gap-2.5 rounded-2xl bg-[#02B0AF]/15 hover:bg-[#02B0AF]/25 active:scale-[0.98] backdrop-blur-md border border-[#02B0AF]/35 px-5 py-2.5 sm:py-3 text-xs sm:text-[13.5px] font-bold text-white shadow-[0_8px_24px_rgba(2,176,175,0.16)] transition-all duration-300 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3ee0df]"
                      >
                        <InfinityIcon
                          className="h-4 w-4 sm:h-5 sm:w-5 text-[#3ee0df] shrink-0"
                          aria-hidden="true"
                        />
                        <span>{t(activeStep.pillKey)}</span>
                      </button>
                    </div>
                    </Reveal>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
