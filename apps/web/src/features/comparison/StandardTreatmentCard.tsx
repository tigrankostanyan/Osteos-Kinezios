import { motion, type MotionValue } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import type { AdminSiteSettings } from '@/features/admin/types';
import { ScrollNumberText, ScrollProgressBar } from './ScrollMetricPrimitives';

interface StandardTreatmentCardProps {
  settings: AdminSiteSettings;
  isHy: boolean;
  prefersReducedMotion: boolean | null;
  smoothProgress: MotionValue<number>;
  y: MotionValue<number>;
  opacity: MotionValue<number>;
  scale: MotionValue<number>;
}

export function StandardTreatmentCard({
  settings,
  isHy,
  prefersReducedMotion,
  smoothProgress,
  y,
  opacity,
  scale,
}: StandardTreatmentCardProps) {
  const { t } = useTranslation();

  return (
    <motion.div
      style={prefersReducedMotion ? undefined : { y, opacity, scale }}
      className="h-full will-change-transform"
    >
      <div className="h-full bg-white rounded-[22px] xs:rounded-[28px] sm:rounded-[36px] p-4 xs:p-6 sm:p-10 lg:p-12 xl:p-14 border border-slate-200/90 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between">
        <div>
          <span className="inline-block rounded-full bg-red-50 border border-red-200/70 px-3 xs:px-4 py-1.5 text-[11px] xs:text-xs font-bold uppercase tracking-wider text-red-600 shadow-2xs">
            {isHy ? settings.standardBadge : t('comparison.standard.badge')}
          </span>

          <div className="mt-5 sm:mt-8">
            <div className="text-2xl xs:text-4xl sm:text-5xl lg:text-[54px] font-black text-[#112327] tracking-tight leading-none">
              <ScrollNumberText
                value={isHy ? settings.standardTreatmentPrice : t('comparison.standard.price')}
                progress={smoothProgress}
              />
            </div>
            <p className="mt-2.5 text-xs sm:text-sm text-gray-500 font-medium leading-relaxed max-w-md">
              {isHy ? settings.standardCaption : t('comparison.standard.caption')}
            </p>
          </div>
        </div>

        <div className="mt-8 sm:mt-12 space-y-4 sm:space-y-6 pt-6 sm:pt-8 border-t border-gray-100">
          <div className="space-y-1.5 sm:space-y-0 sm:grid sm:grid-cols-12 sm:items-center text-xs sm:text-sm sm:gap-4">
            <div className="flex justify-between items-center sm:contents">
              <span className="sm:col-span-4 font-semibold text-gray-700">
                {t('comparison.standard.waitLabel')}
              </span>
              <span className="sm:col-span-3 sm:order-last text-right font-bold text-gray-800">
                {isHy ? settings.standardWaitVal : t('comparison.standard.waitValue')}
              </span>
            </div>
            <div className="sm:col-span-5 px-0 sm:px-1">
              <div className="h-2.5 sm:h-3 w-full rounded-full bg-gray-100 overflow-hidden">
                <ScrollProgressBar
                  targetPercent={85}
                  progress={smoothProgress}
                  startAt={0.12}
                  endAt={0.88}
                  className="bg-[#FB7185]"
                />
              </div>
            </div>
          </div>

          <div className="space-y-1.5 sm:space-y-0 sm:grid sm:grid-cols-12 sm:items-center text-xs sm:text-sm sm:gap-4">
            <div className="flex justify-between items-center sm:contents">
              <span className="sm:col-span-4 font-semibold text-gray-700">
                {t('comparison.standard.costLabel')}
              </span>
              <span className="sm:col-span-3 sm:order-last text-right font-bold text-gray-800">
                <ScrollNumberText
                  value={isHy ? settings.standardCostVal : t('comparison.standard.costValue')}
                  progress={smoothProgress}
                  startAt={0.16}
                  endAt={0.96}
                />
              </span>
            </div>
            <div className="sm:col-span-5 px-0 sm:px-1">
              <div className="h-2.5 sm:h-3 w-full rounded-full bg-gray-100 overflow-hidden">
                <ScrollProgressBar
                  targetPercent={90}
                  progress={smoothProgress}
                  startAt={0.2}
                  endAt={0.94}
                  className="bg-[#FB7185]"
                />
              </div>
            </div>
          </div>

          <div className="space-y-1.5 sm:space-y-0 sm:grid sm:grid-cols-12 sm:items-center text-xs sm:text-sm sm:gap-4">
            <div className="flex justify-between items-center sm:contents">
              <span className="sm:col-span-4 font-semibold text-gray-700">
                {t('comparison.standard.rootLabel')}
              </span>
              <span className="sm:col-span-3 sm:order-last text-right font-bold text-gray-800">
                {isHy ? settings.standardRootVal : t('comparison.standard.rootValue')}
              </span>
            </div>
            <div className="sm:col-span-5 px-0 sm:px-1">
              <div className="h-2.5 sm:h-3 w-full rounded-full bg-gray-100 overflow-hidden">
                <ScrollProgressBar
                  targetPercent={25}
                  progress={smoothProgress}
                  startAt={0.28}
                  endAt={1}
                  className="bg-[#FB7185]"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
