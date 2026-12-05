import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  CalendarClock,
  CheckCircle2,
  Clock,
  MessageCircleQuestion,
  ShieldCheck,
  Sparkles,
  type LucideIcon,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useReducedMotionSafe } from '@/hooks/useReducedMotionSafe';

interface SymptomDetailPanelProps {
  selectedKey: string;
  baseKey: string;
  number: string;
  icon: LucideIcon;
  onAskDoctor: () => void;
  onBookWithSymptom: () => void;
}

export function SymptomDetailPanel({
  selectedKey,
  baseKey,
  number,
  icon: Icon,
  onAskDoctor,
  onBookWithSymptom,
}: SymptomDetailPanelProps) {
  const { t } = useTranslation();
  const prefersReducedMotion = useReducedMotionSafe();

  return (
    <motion.div
      id={`symptom-panel-${selectedKey}`}
      role="region"
      aria-labelledby={`symptom-trigger-${selectedKey}`}
      initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
      animate={{
        opacity: 1,
        y: 0,
        transition: {
          duration: prefersReducedMotion ? 0.01 : 0.34,
          ease: [0.22, 1, 0.36, 1],
        },
      }}
      exit={
        prefersReducedMotion
          ? { opacity: 0 }
          : {
              opacity: 0,
              y: -8,
              transition: { duration: 0.2, ease: [0.4, 0, 1, 1] },
            }
      }
      className="relative w-full rounded-[24px] sm:rounded-[32px] bg-[#0b1b1e] border border-white/[0.1] shadow-[0_24px_60px_rgba(0,0,0,0.42)] p-4.5 xs:p-5 sm:p-7 xl:p-8 overflow-hidden"
    >
      {/* Subtle top-right ambient sheen */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-12 -right-12 h-44 w-44 rounded-full bg-[radial-gradient(circle_at_center,rgba(2,176,175,0.16)_0%,transparent_70%)]"
      />

      {/* Header Row */}
      <div className="relative flex items-start gap-3.5 sm:gap-4">
        <div className="relative flex h-12 w-12 sm:h-14 sm:w-14 shrink-0 items-center justify-center rounded-2xl bg-[#02B0AF]/15 text-[#3ee0df] border border-[#02B0AF]/35 shadow-[0_0_24px_rgba(2,176,175,0.22)]">
          <Icon className="relative z-10 h-5 w-5 sm:h-6 sm:w-6 stroke-[1.9]" aria-hidden="true" />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex h-5 items-center rounded-full bg-[#02B0AF]/20 px-2.5 text-[10.5px] font-extrabold tabular-nums text-[#3ee0df]">
              {number}
            </span>
            <span className="text-[11px] sm:text-xs font-bold text-[#3ee0df]">
              {t(`${baseKey}.badge`)}
            </span>
          </div>
          <h3 className="mt-1.5 text-base xs:text-[18px] sm:text-[21px] xl:text-[23px] font-black tracking-tight text-white leading-snug break-words">
            {t(`${baseKey}.title`)}
          </h3>
          <p className="mt-1.5 text-xs sm:text-[13.5px] text-slate-400 font-medium leading-relaxed">
            {t(`${baseKey}.summary`)}
          </p>
        </div>
      </div>

      {/* Balanced 2-Column Layout: Active Treatment Protocol (Left) + Compact Visit Facts (Right) */}
      <div className="relative mt-5 pt-5 border-t border-white/[0.08] grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-5 items-stretch">
        {/* Left: How We Treat (Active Brand Teal with White Typography) */}
        <div className="md:col-span-7 relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#006968] via-[#007675] to-[#006669] p-4.5 sm:p-5.5 text-white shadow-[0_14px_32px_rgba(0,118,117,0.22)] flex flex-col justify-center">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-10 -right-10 h-36 w-36 rounded-full bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.16)_0%,transparent_70%)]"
          />

          <h4 className="relative z-10 text-[11px] sm:text-xs font-extrabold uppercase tracking-wider text-white/85 mb-3.5 flex items-center gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5 text-white shrink-0" />
            <span>{t('symptoms.protocolTitle')}</span>
          </h4>

          <ol className="relative z-10 space-y-3">
            {(['p1', 'p2', 'p3'] as const).map((pKey, idx) => (
              <li
                key={pKey}
                className="flex items-start gap-2.5 text-xs sm:text-[13.5px] text-white/95 font-medium leading-relaxed"
              >
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/20 text-[10.5px] font-black text-white ring-1 ring-inset ring-white/30 mt-0.5 tabular-nums">
                  {idx + 1}
                </span>
                <span className="min-w-0 break-words">{t(`${baseKey}.${pKey}`)}</span>
              </li>
            ))}
          </ol>
        </div>

        {/* Right: Compact Clinical Facts List (Duration, Course, First Relief) */}
        <div className="md:col-span-5 rounded-2xl bg-white/[0.04] border border-white/[0.09] px-4 sm:px-5 py-3.5 sm:py-4 flex flex-col justify-center divide-y divide-white/[0.08]">
          <div className="flex items-start gap-3 py-2.5 first:pt-0.5">
            <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#02B0AF]/15 text-[#3ee0df]">
              <Clock className="h-3.5 w-3.5 stroke-[2.2]" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-bold text-slate-400 leading-tight">
                {t('symptoms.firstVisit')}
              </p>
              <p className="mt-0.5 text-xs sm:text-[13.5px] font-black text-white leading-snug">
                {t(`${baseKey}.firstVisitVal`)}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 py-2.5">
            <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#02B0AF]/15 text-[#3ee0df]">
              <CalendarClock className="h-3.5 w-3.5 stroke-[2.2]" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-bold text-slate-400 leading-tight">
                {t('symptoms.course')}
              </p>
              <p className="mt-0.5 text-xs sm:text-[13.5px] font-black text-white leading-snug">
                {t(`${baseKey}.courseVal`)}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 py-2.5 last:pb-0.5">
            <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#02B0AF]/20 text-[#3ee0df]">
              <Sparkles className="h-3.5 w-3.5 stroke-[2.2]" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-bold text-[#3ee0df] leading-tight">
                {t('symptoms.relief')}
              </p>
              <p className="mt-0.5 text-xs sm:text-[13.5px] font-black text-white leading-snug">
                {t(`${baseKey}.reliefVal`)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons + Clinical Safety Note */}
      <div className="relative mt-5 pt-1 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
        <button
          type="button"
          onClick={onBookWithSymptom}
          className="group flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#006e6d] via-[#007b7a] to-[#008281] hover:brightness-110 active:scale-[0.98] px-5 py-3 text-xs sm:text-[13.5px] font-bold text-white shadow-[0_8px_24px_rgba(0,118,117,0.34)] transition-all cursor-pointer border border-teal-300/30"
        >
          <span>{t('symptoms.bookCta')}</span>
          <ArrowUpRight className="h-4 w-4 stroke-[2.3] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </button>

        <button
          type="button"
          onClick={onAskDoctor}
          aria-label={t('symptoms.askDoctor')}
          title={t('symptoms.askDoctor')}
          className="inline-flex items-center justify-center gap-1.5 rounded-full border border-white/[0.14] bg-white/[0.04] hover:border-[#02B0AF]/60 hover:bg-[#02B0AF]/12 hover:text-white px-4 py-3 text-xs sm:text-[13px] font-bold text-slate-200 transition-colors cursor-pointer shrink-0"
        >
          <MessageCircleQuestion className="h-4 w-4 shrink-0 text-[#3ee0df]" />
          <span>{t('symptoms.askDoctor')}</span>
        </button>
      </div>

      <div className="relative mt-3.5 flex items-center gap-2 text-[11px] text-slate-300 font-medium">
        <ShieldCheck className="h-3.5 w-3.5 text-[#3ee0df] shrink-0" />
        <span>{t('symptoms.safetyNote')}</span>
      </div>
    </motion.div>
  );
}
