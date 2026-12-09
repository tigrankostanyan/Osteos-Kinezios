import { motion, type MotionValue } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import type { AdminSiteSettings } from '@/features/admin/types';
import { ScrollNumberText, ScrollProgressBar } from './ScrollMetricPrimitives';

interface KinezoTreatmentCardProps {
  settings: AdminSiteSettings;
  isHy: boolean;
  prefersReducedMotion: boolean | null;
  smoothProgress: MotionValue<number>;
  y: MotionValue<number>;
  opacity: MotionValue<number>;
  scale: MotionValue<number>;
}

export function KinezoTreatmentCard({
  settings,
  isHy,
  prefersReducedMotion,
  smoothProgress,
  y,
  opacity,
  scale,
}: KinezoTreatmentCardProps) {
  const { t } = useTranslation();

  return (
    <motion.div
      style={prefersReducedMotion ? undefined : { y, opacity, scale }}
      className="h-full will-change-transform"
    >
      <div className="h-full bg-gradient-to-br from-[#019897] via-[#02B0AF] to-[#01a8a7] text-white rounded-[22px] xs:rounded-[28px] sm:rounded-[36px] p-4 xs:p-6 sm:p-10 lg:p-12 xl:p-14 shadow-[0_20px_50px_rgba(2,176,175,0.36)] md:scale-[1.01] flex flex-col justify-between relative overflow-hidden border border-teal-300/40 z-10">
        <div
          className="pointer-events-none absolute -right-12 -top-12 h-64 w-64 rounded-full bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.18)_0%,transparent_70%)]"
          aria-hidden="true"
        />

        <div>
          <span className="inline-block rounded-full bg-[#FEF3C7] px-3 xs:px-4 py-1.5 text-[11px] xs:text-xs font-bold uppercase tracking-wider text-[#92400E] shadow-sm">
            {isHy ? settings.kinezoBadge : t('comparison.kinezo.badge')}
          </span>

          <div className="mt-5 sm:mt-8">
            <div className="text-2xl xs:text-4xl sm:text-5xl lg:text-[54px] font-black text-white tracking-tight leading-none">
              <ScrollNumberText
                value={isHy ? settings.kinezoPrice : t('comparison.kinezo.price')}
                progress={smoothProgress}
              />
            </div>
            <p className="mt-2.5 text-xs sm:text-sm text-teal-50/95 font-medium leading-relaxed max-w-md">
              {isHy ? settings.kinezoCaption : t('comparison.kinezo.caption')}
            </p>
          </div>
        </div>

        <div className="mt-8 sm:mt-12 space-y-4 sm:space-y-6 pt-6 sm:pt-8 border-t border-white/20 relative z-10">
          <div className="space-y-1.5 sm:space-y-0 sm:grid sm:grid-cols-12 sm:items-center text-xs sm:text-sm sm:gap-4">
            <div className="flex justify-between items-center sm:contents">
              <span className="sm:col-span-4 font-semibold text-white">
                {t('comparison.kinezo.waitLabel')}
              </span>
              <span className="sm:col-span-3 sm:order-last text-right font-bold text-white">
                {isHy ? settings.kinezoWaitVal : t('comparison.kinezo.waitValue')}
              </span>
            </div>
            <div className="sm:col-span-5 px-0 sm:px-1">
              <div className="h-2.5 sm:h-3 w-full rounded-full bg-white/30 overflow-hidden">
                <ScrollProgressBar
                  targetPercent={20}
                  progress={smoothProgress}
                  startAt={0.14}
                  endAt={0.88}
                  className="bg-[#FBBF24]"
                />
              </div>
            </div>
          </div>

          <div className="space-y-1.5 sm:space-y-0 sm:grid sm:grid-cols-12 sm:items-center text-xs sm:text-sm sm:gap-4">
            <div className="flex justify-between items-center sm:contents">
              <span className="sm:col-span-4 font-semibold text-white">
                {t('comparison.kinezo.costLabel')}
              </span>
              <span className="sm:col-span-3 sm:order-last text-right font-bold text-white">
                {isHy ? settings.kinezoCostVal : t('comparison.kinezo.costValue')}
              </span>
            </div>
            <div className="sm:col-span-5 px-0 sm:px-1">
              <div className="h-2.5 sm:h-3 w-full rounded-full bg-white/30 overflow-hidden">
                <ScrollProgressBar
                  targetPercent={15}
                  progress={smoothProgress}
                  startAt={0.22}
                  endAt={0.94}
                  className="bg-[#FBBF24]"
                />
              </div>
            </div>
          </div>

          <div className="space-y-1.5 sm:space-y-0 sm:grid sm:grid-cols-12 sm:items-center text-xs sm:text-sm sm:gap-4">
            <div className="flex justify-between items-center sm:contents">
              <span className="sm:col-span-4 font-semibold text-white">
                {t('comparison.kinezo.rootLabel')}
              </span>
              <span className="sm:col-span-3 sm:order-last text-right font-bold text-white">
                {isHy ? settings.kinezoRootVal : t('comparison.kinezo.rootValue')}
              </span>
            </div>
            <div className="sm:col-span-5 px-0 sm:px-1">
              <div className="h-2.5 sm:h-3 w-full rounded-full bg-white/30 overflow-hidden">
                <ScrollProgressBar
                  targetPercent={100}
                  progress={smoothProgress}
                  startAt={0.28}
                  endAt={1}
                  className="bg-[#FBBF24]"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
