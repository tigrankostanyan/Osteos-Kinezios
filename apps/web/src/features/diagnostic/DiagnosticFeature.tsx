import { useState } from 'react';
import { Check, Activity, ShieldCheck } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import { Container } from '@/components/ui/Container';
import { Reveal } from '@/components/ui/Reveal';
import { SectionTitle } from '@/components/ui/SectionTitle';
import { useScrollToSection } from '@/hooks/useScrollToSection';
import { dispatchBookingPrefill } from '@/lib/bookingPrefill';
import { cn } from '@/lib/cn';
import { usePublicSite } from '@/context/PublicSiteContext';

type StepKey = 'step1' | 'step2' | 'step3';

const STEPS: ReadonlyArray<StepKey> = ['step1', 'step2', 'step3'];

export function DiagnosticFeature() {
  const { t, i18n } = useTranslation();
  const { settings, media } = usePublicSite();
  const isHy = i18n.language === 'hy';
  const scrollToSection = useScrollToSection();
  const [activeStep, setActiveStep] = useState<StepKey>('step1');

  const stepContent = {
    step1: {
      title: isHy ? settings.diagnosticStep1Title : t('diagnostic.tabs.step1.title'),
      subtitle: isHy ? settings.diagnosticStep1Subtitle : t('diagnostic.tabs.step1.subtitle'),
      f1: isHy ? settings.diagnosticStep1F1 : t('diagnostic.tabs.step1.f1'),
      f2: isHy ? settings.diagnosticStep1F2 : t('diagnostic.tabs.step1.f2'),
      f3: isHy ? settings.diagnosticStep1F3 : t('diagnostic.tabs.step1.f3'),
    },
    step2: {
      title: isHy ? settings.diagnosticStep2Title : t('diagnostic.tabs.step2.title'),
      subtitle: isHy ? settings.diagnosticStep2Subtitle : t('diagnostic.tabs.step2.subtitle'),
      f1: isHy ? settings.diagnosticStep2F1 : t('diagnostic.tabs.step2.f1'),
      f2: isHy ? settings.diagnosticStep2F2 : t('diagnostic.tabs.step2.f2'),
      f3: isHy ? settings.diagnosticStep2F3 : t('diagnostic.tabs.step2.f3'),
    },
    step3: {
      title: isHy ? settings.diagnosticStep3Title : t('diagnostic.tabs.step3.title'),
      subtitle: isHy ? settings.diagnosticStep3Subtitle : t('diagnostic.tabs.step3.subtitle'),
      f1: isHy ? settings.diagnosticStep3F1 : t('diagnostic.tabs.step3.f1'),
      f2: isHy ? settings.diagnosticStep3F2 : t('diagnostic.tabs.step3.f2'),
      f3: isHy ? settings.diagnosticStep3F3 : t('diagnostic.tabs.step3.f3'),
    },
  }[activeStep];

  const handleBookDiagnostic = () => {
    dispatchBookingPrefill({
      service: 'initial',
      notes: t(`diagnostic.${activeStep}`),
    });
    scrollToSection('booking');
  };

  return (
    <section className="relative overflow-hidden bg-[#071113] py-16 sm:py-24 border-y border-white/[0.08]">
      {/* Subtle Diffused Center + Side Brand Teal Ambient Glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-[540px] w-[780px] max-w-[92vw] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(2,176,175,0.16)_0%,rgba(2,176,175,0.05)_46%,transparent_74%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-28 top-1/4 h-80 w-80 rounded-full bg-[radial-gradient(circle_at_center,rgba(2,176,175,0.12)_0%,rgba(2,176,175,0.03)_45%,transparent_72%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-28 bottom-1/4 h-80 w-80 rounded-full bg-[radial-gradient(circle_at_center,rgba(2,176,175,0.12)_0%,rgba(2,176,175,0.03)_45%,transparent_72%)]"
      />

      <Container className="relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center">
          {/* Left Column: Visual with floating health metrics */}
          <div className="lg:col-span-6 relative">
            <Reveal>
              <div className="relative rounded-3xl overflow-hidden shadow-[0_24px_60px_rgba(0,0,0,0.45)] border border-white/[0.12] bg-[#0c1c20]">
                <img
                  src={media.diagnostic}
                  alt={stepContent.title}
                  width={640}
                  height={480}
                  className="w-full h-[320px] xs:h-[360px] sm:h-[440px] lg:h-[480px] object-cover"
                  loading="lazy"
                  decoding="async"
                />

                {/* Gradient vignette for card contrast */}
                <div
                  className="absolute inset-0 bg-gradient-to-t from-[#071113]/75 via-black/15 to-transparent pointer-events-none"
                  aria-hidden="true"
                />

                {/* Floating Glassmorphism Metric Cards */}
                <div className="absolute left-2.5 right-2.5 bottom-2.5 sm:right-auto sm:left-6 sm:bottom-6 sm:w-full sm:max-w-[320px] space-y-2">
                  <div className="relative">
                    {/* Badge 1: Mobility */}
                    <motion.div
                      initial={{ opacity: 0, x: -15 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: 0.2, duration: 0.4 }}
                      className="bg-[#071113]/88 backdrop-blur-xl rounded-2xl p-2.5 xs:p-3 sm:p-3.5 shadow-lg border border-white/[0.14] flex items-center justify-between gap-2 sm:gap-3"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
                          <Activity className="h-4 w-4 stroke-[2.2]" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-[11px] sm:text-[12px] font-bold text-white leading-tight truncate">
                            {isHy ? settings.diagnosticBadge1Title : t('diagnostic.badge1.title')}
                          </div>
                          <div className="text-[10px] sm:text-[10.5px] font-medium text-slate-400 mt-0.5">
                            {isHy ? settings.diagnosticBadge1Val : t('diagnostic.badge1.val')}
                          </div>
                        </div>
                      </div>

                      <span className="inline-flex shrink-0 items-center gap-1 text-[10px] sm:text-[10.5px] font-bold text-emerald-300 bg-emerald-500/15 border border-emerald-400/20 px-2 py-0.5 rounded-full">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                        {isHy ? settings.diagnosticBadge1Status : t('diagnostic.badge1.status')}
                      </span>
                    </motion.div>

                    {/* Teal checkmark connector */}
                    <div
                      className="absolute right-2 sm:-right-2 top-full -translate-y-1/2 z-20 flex h-5 w-5 sm:h-6 sm:w-6 items-center justify-center rounded-full bg-[#02B0AF] text-white shadow-md border-2 border-[#071113]"
                      aria-hidden="true"
                    >
                      <Check className="h-3 w-3 stroke-[3]" />
                    </div>

                    {/* Badge 2: Muscle Tone */}
                    <motion.div
                      initial={{ opacity: 0, x: -15 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: 0.35, duration: 0.4 }}
                      className="mt-2 bg-[#071113]/88 backdrop-blur-xl rounded-2xl p-2.5 xs:p-3 sm:p-3.5 shadow-lg border border-white/[0.14] flex items-center justify-between gap-2 sm:gap-3"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#02B0AF]/15 text-[#3ee0df]">
                          <ShieldCheck className="h-4 w-4 stroke-[2.2]" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-[11px] sm:text-[12px] font-bold text-white leading-tight truncate">
                            {isHy ? settings.diagnosticBadge2Title : t('diagnostic.badge2.title')}
                          </div>
                          <div className="text-[10px] sm:text-[10.5px] font-medium text-slate-400 mt-0.5">
                            {isHy ? settings.diagnosticBadge2Val : t('diagnostic.badge2.val')}
                          </div>
                        </div>
                      </div>

                      <span className="inline-flex shrink-0 items-center gap-1 text-[10px] sm:text-[10.5px] font-bold text-[#3ee0df] bg-[#02B0AF]/15 border border-[#02B0AF]/25 px-2 py-0.5 rounded-full">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#3ee0df]" />
                        {isHy ? settings.diagnosticBadge2Status : t('diagnostic.badge2.status')}
                      </span>
                    </motion.div>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>

          {/* Right Column: Interactive Step Content & CTA (per-row scroll reveal) */}
          <div className="lg:col-span-6 min-w-0">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeStep}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="min-w-0"
              >
                <Reveal yOffset={40}>
                  <span className="inline-block rounded-full bg-[#02B0AF]/15 border border-[#02B0AF]/25 px-3.5 py-1 text-[11px] font-extrabold text-[#3ee0df] mb-3">
                    {t(`diagnostic.${activeStep}`)}
                  </span>

                  <SectionTitle text={stepContent.title} tone="dark" />

                  <p className="mt-3.5 text-xs sm:text-[14px] text-slate-400 font-medium leading-relaxed">
                    {stepContent.subtitle}
                  </p>
                </Reveal>

                {/* 3 Bullet items rising individually with scroll */}
                <div className="mt-7 space-y-4">
                  {([stepContent.f1, stepContent.f2, stepContent.f3] as const).map((text, idx) => (
                    <Reveal key={idx} yOffset={36} delay={idx * 0.06}>
                      <div className="flex items-start gap-3 pb-4 border-b border-white/[0.08] last:border-b-0">
                        <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#02B0AF]/20 border border-[#02B0AF]/40 text-[#3ee0df]">
                          <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                        </div>
                        <span className="text-xs sm:text-[13.5px] font-medium text-slate-200 leading-snug">
                          {text}
                        </span>
                      </div>
                    </Reveal>
                  ))}
                </div>

                {/* Action Button */}
                <Reveal yOffset={34} delay={0.1}>
                  <div className="mt-7">
                    <button
                      type="button"
                      onClick={handleBookDiagnostic}
                      className="w-full xs:w-auto rounded-full bg-gradient-to-r from-[#019897] via-[#02B0AF] to-[#00c5c3] hover:brightness-110 active:scale-[0.98] text-white font-bold text-xs sm:text-[13.5px] px-7 sm:px-8 py-3.5 transition-all shadow-[0_8px_24px_rgba(2,176,175,0.32)] cursor-pointer focus-visible:outline-none border border-teal-300/30"
                    >
                      {t('diagnostic.cta')}
                    </button>
                  </div>
                </Reveal>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Bottom Interactive Step Selector Tabs (stacks cleanly at 300px) */}
        <div
          role="tablist"
          aria-label={t('diagnostic.title')}
          className="mt-10 sm:mt-14 pt-6 border-t border-white/[0.08] grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-6"
        >
          {STEPS.map((stepKey) => {
            const isActive = activeStep === stepKey;
            return (
              <button
                key={stepKey}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveStep(stepKey)}
                className={cn(
                  'group text-left rounded-xl p-2.5 sm:p-0 sm:rounded-none transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3ee0df]',
                  isActive
                    ? 'bg-[#02B0AF]/15 sm:bg-transparent'
                    : 'bg-white/[0.04] hover:bg-white/[0.08] sm:bg-transparent sm:hover:bg-transparent'
                )}
              >
                <div
                  className={cn(
                    'h-1 w-full mb-2 rounded-full transition-colors',
                    isActive
                      ? 'bg-[#02B0AF] shadow-[0_0_12px_rgba(2,176,175,0.6)]'
                      : 'bg-white/[0.12] group-hover:bg-white/[0.25]'
                  )}
                />
                <span
                  className={cn(
                    'block text-xs sm:text-[13.5px] transition-colors',
                    isActive
                      ? 'font-black text-white'
                      : 'font-semibold text-slate-400 group-hover:text-white'
                  )}
                >
                  {t(`diagnostic.${stepKey}`)}
                </span>
              </button>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
