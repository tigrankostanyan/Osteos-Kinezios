import { useTranslation } from 'react-i18next';
import { useCountUp } from '@/features/stats/useCountUp';
import type { StatItemConfig } from '@/types';

interface StatItemProps {
  item: StatItemConfig;
}

export function StatItem({ item }: StatItemProps) {
  const { t } = useTranslation();
  const { ref, count } = useCountUp(item.numericValue ?? 0);
  const Icon = item.icon;

  return (
    <div className="group relative flex items-center gap-3 xs:gap-3.5 sm:gap-4 lg:gap-5 px-3 xs:px-4 sm:px-6 lg:px-7 py-4 xs:py-5 sm:py-6 justify-start transition-colors min-w-0">
      {/* Subtle Hover Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-[radial-gradient(ellipse_75%_90%_at_50%_50%,rgba(0,153,0,0.16),transparent_72%)]"
      />

      <div className="relative z-10 flex h-11 w-11 xs:h-12 xs:w-12 sm:h-13 sm:w-13 shrink-0 items-center justify-center rounded-2xl bg-white/[0.05] text-[#3ee0df] border border-white/[0.1] group-hover:scale-105 group-hover:border-[#009900]/55 group-hover:bg-[#009900]/15 group-hover:text-[#4ade80] transition-all duration-300">
        <Icon className="h-5 w-5 xs:h-6 xs:w-6 sm:h-7 sm:w-7 stroke-[2]" />
      </div>

      <div className="relative z-10 min-w-0 flex-1">
        <span
          ref={ref}
          className="block text-xl xs:text-2xl sm:text-[28px] lg:text-[30px] font-black tracking-tight text-white leading-none"
        >
          {item.numericValue !== undefined
            ? `${count}${item.suffix ?? ''}`
            : item.valueKey
              ? t(item.valueKey)
              : ''}
        </span>
        <p className="mt-1 xs:mt-1.5 text-[11px] xs:text-xs sm:text-[12.5px] font-medium text-slate-400 group-hover:text-slate-200 transition-colors leading-tight">
          {t(item.labelKey)}
        </p>
      </div>
    </div>
  );
}
