import { useTranslation } from 'react-i18next';
import {
  ArrowUpRight,
  Check,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Crown,
  Activity,
  type LucideIcon,
} from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { Reveal } from '@/components/ui/Reveal';
import { SectionTitle } from '@/components/ui/SectionTitle';
import { useScrollToSection } from '@/hooks/useScrollToSection';
import { dispatchBookingPrefill } from '@/lib/bookingPrefill';
import { cn } from '@/lib/cn';

interface PlanConfig {
  id: 'diagnostic' | 'course8' | 'course12';
  icon: LucideIcon;
  featured?: boolean;
  hasSavings?: boolean;
  featureKeys: ReadonlyArray<string>;
  serviceId: string;
}

const PLANS: ReadonlyArray<PlanConfig> = [
  {
    id: 'diagnostic',
    icon: Stethoscope,
    featureKeys: ['f1', 'f2', 'f3', 'f4'],
    serviceId: 'initial',
  },
  {
    id: 'course8',
    icon: Activity,
    featured: true,
    hasSavings: true,
    featureKeys: ['f1', 'f2', 'f3', 'f4', 'f5'],
    serviceId: 'kinesitherapy',
  },
  {
    id: 'course12',
    icon: Crown,
    hasSavings: true,
    featureKeys: ['f1', 'f2', 'f3', 'f4', 'f5'],
    serviceId: 'spine',
  },
];

interface PricingPackagesProps {
  compactTop?: boolean;
}

export function PricingPackages({ compactTop = false }: PricingPackagesProps) {
  const { t } = useTranslation();
  const scrollToSection = useScrollToSection();

  const handleSelectPlan = (plan: PlanConfig) => {
    dispatchBookingPrefill({
      service: plan.serviceId,
      notes: t(`pricing.plans.${plan.id}.prefillNote`),
    });
    scrollToSection('booking');
  };

  return (
    <section
      id="pricing"
      className={`relative bg-gradient-to-b from-[#f6fbfb] via-white to-[#f6fbfb] ${
        compactTop ? 'pt-7 sm:pt-10 pb-14 sm:pb-20' : 'py-14 sm:py-22'
      } border-t border-gray-100 scroll-mt-16 overflow-hidden`}
    >
      {/* Ambient soft background glow */}
      <div
        className="pointer-events-none absolute left-1/2 top-16 -translate-x-1/2 h-80 w-[680px] max-w-full rounded-full bg-[radial-gradient(ellipse_at_center,rgba(2,176,175,0.08)_0%,transparent_70%)]"
        aria-hidden="true"
      />

      <Container>
        {/* Header */}
        <Reveal>
          <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-14 relative z-1">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#02B0AF]/10 px-3.5 py-1 text-[10.5px] xs:text-[11px] font-extrabold uppercase tracking-wider text-[#006e6d] mb-3">
              <Sparkles className="h-3.5 w-3.5 shrink-0" />
              <span>{t('pricing.tag')}</span>
            </span>

            <SectionTitle text={t('pricing.title')} />

            <p className="mt-3 text-xs sm:text-[14.5px] text-gray-500 font-medium leading-relaxed">
              {t('pricing.subtitle')}
            </p>
          </div>
        </Reveal>

        {/* 3-Column Pricing Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 sm:gap-6 lg:gap-7 items-stretch relative z-1">
          {PLANS.map((plan, index) => {
            const Icon = plan.icon;
            const base = `pricing.plans.${plan.id}`;
            const isFeatured = Boolean(plan.featured);

            return (
              <Reveal key={plan.id} delay={index * 0.08} className="h-full">
                <div
                  className={cn(
                    'relative h-full flex flex-col justify-between rounded-[24px] xs:rounded-[28px] sm:rounded-[32px] p-4.5 xs:p-6 sm:p-7 lg:p-8 transition-all duration-300 overflow-hidden',
                    isFeatured
                      ? 'bg-gradient-to-br from-[#0b2428] via-[#0e3238] to-[#0a292e] text-white border border-[#02B0AF]/45 shadow-[0_24px_60px_-15px_rgba(2,176,175,0.35)] lg:-translate-y-2'
                      : 'bg-white text-[#0c232c] border border-slate-200/85 shadow-[0_8px_30px_rgba(12,35,44,0.04)] hover:border-[#02B0AF]/40 hover:shadow-[0_14px_36px_rgba(2,176,175,0.12)]'
                  )}
                >
                  {/* Featured luminous glow */}
                  {isFeatured && (
                    <>
                      <div
                        className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full bg-[radial-gradient(circle_at_center,rgba(2,176,175,0.28)_0%,transparent_70%)]"
                        aria-hidden="true"
                      />
                      <div
                        className="pointer-events-none absolute -left-16 bottom-12 h-48 w-48 rounded-full bg-[radial-gradient(circle_at_center,rgba(45,212,191,0.14)_0%,transparent_70%)]"
                        aria-hidden="true"
                      />
                    </>
                  )}

                  <div className="relative z-1">
                    {/* Top Row: Icon + Popular / Savings Badge */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div
                        className={cn(
                          'flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl',
                          isFeatured
                            ? 'bg-[#02B0AF]/25 text-[#5de6e3] border border-[#02B0AF]/30'
                            : 'bg-[#02B0AF]/10 text-[#02B0AF]'
                        )}
                      >
                        <Icon className="h-5 w-5 stroke-[2]" />
                      </div>

                      {isFeatured ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#FDE047] to-[#F59E0B] px-3 py-1 text-[10.5px] font-black uppercase tracking-wider text-[#112327] shadow-sm">
                          <Sparkles className="h-3 w-3 shrink-0" />
                          <span>{t('pricing.popularBadge')}</span>
                        </span>
                      ) : plan.hasSavings ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200/70 px-2.5 py-1 text-[10.5px] font-extrabold text-emerald-700">
                          {t('pricing.saveLabel')} {t(`${base}.save`)}
                        </span>
                      ) : null}
                    </div>

                    {/* Title & Subtitle */}
                    <h3
                      className={cn(
                        'mt-5 text-lg xs:text-xl sm:text-[22px] font-black tracking-tight leading-snug',
                        isFeatured ? 'text-white' : 'text-[#0c232c]'
                      )}
                    >
                      {t(`${base}.name`)}
                    </h3>

                    <p
                      className={cn(
                        'mt-1.5 text-xs sm:text-[13px] font-medium leading-relaxed',
                        isFeatured ? 'text-teal-100/80' : 'text-gray-500'
                      )}
                    >
                      {t(`${base}.subtitle`)}
                    </p>

                    {/* Price Block */}
                    <div
                      className={cn(
                        'mt-5 pb-5 border-b',
                        isFeatured ? 'border-white/15' : 'border-slate-100'
                      )}
                    >
                      <div className="flex flex-wrap items-baseline gap-2.5">
                        <span
                          className={cn(
                            'text-2xl xs:text-3xl sm:text-[36px] font-black tracking-tight leading-none',
                            isFeatured ? 'text-white' : 'text-[#0c232c]'
                          )}
                        >
                          {t(`${base}.price`)}
                        </span>

                        {plan.hasSavings && (
                          <span
                            className={cn(
                              'text-xs xs:text-sm font-bold line-through',
                              isFeatured ? 'text-teal-100/90' : 'text-slate-600'
                            )}
                          >
                            {t(`${base}.oldPrice`)}
                          </span>
                        )}
                      </div>

                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        <span
                          className={cn(
                            'inline-block rounded-lg px-2.5 py-1 text-[11px] font-bold',
                            isFeatured
                              ? 'bg-white/10 text-teal-100'
                              : 'bg-slate-100 text-slate-600'
                          )}
                        >
                          {t(`${base}.meta`)}
                        </span>

                        {isFeatured && plan.hasSavings && (
                          <span className="inline-block rounded-lg bg-emerald-400/20 border border-emerald-300/30 px-2.5 py-1 text-[11px] font-extrabold text-emerald-200">
                            {t('pricing.saveLabel')} {t(`${base}.save`)}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Features Checklist */}
                    <ul className="mt-5 space-y-3">
                      {plan.featureKeys.map((fKey) => (
                        <li key={fKey} className="flex items-start gap-2.5">
                          <span
                            className={cn(
                              'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full',
                              isFeatured
                                ? 'bg-[#02B0AF] text-white'
                                : 'bg-[#02B0AF]/12 text-[#02B0AF]'
                            )}
                          >
                            <Check className="h-3 w-3 stroke-[3]" />
                          </span>
                          <span
                            className={cn(
                              'text-xs sm:text-[13px] leading-snug font-medium min-w-0 break-words',
                              isFeatured ? 'text-slate-100' : 'text-slate-600'
                            )}
                          >
                            {t(`${base}.${fKey}`)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* CTA Button */}
                  <div className="relative z-1 mt-7 pt-2">
                    <button
                      type="button"
                      onClick={() => handleSelectPlan(plan)}
                      className={cn(
                        'group w-full inline-flex items-center justify-center gap-2 rounded-full py-3.5 px-6 text-xs sm:text-[13.5px] font-bold transition-all duration-200 cursor-pointer active:scale-[0.98] focus-visible:outline-none',
                        isFeatured
                          ? 'bg-gradient-to-r from-[#006e6d] via-[#007b7a] to-[#008281] hover:brightness-110 text-white shadow-[0_8px_24px_rgba(0,118,117,0.45)] border border-teal-300/30'
                          : 'bg-[#0c232c] hover:bg-[#007675] text-white shadow-sm'
                      )}
                    >
                      <span>{t('pricing.cta')}</span>
                      <ArrowUpRight className="h-4 w-4 stroke-[2.3] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </button>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>

        {/* Bottom Insurance & Transparency Trust Pill */}
        <Reveal delay={0.18}>
          <div className="mt-8 sm:mt-10 flex justify-center relative z-1">
            <div className="inline-flex items-center gap-2.5 rounded-2xl sm:rounded-full bg-[#edf7f6] border border-[#cde8e4] px-4 sm:px-5 py-2.5 text-xs sm:text-[13px] font-semibold text-[#0c232c] shadow-2xs">
              <ShieldCheck className="h-4.5 w-4.5 text-[#02B0AF] shrink-0" />
              <span>{t('pricing.insuranceBadge')}</span>
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
