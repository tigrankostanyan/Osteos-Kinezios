import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/cn';

export interface StatBreakdownRow {
  label: string;
  value: string | number;
}

export interface AdminStatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  gradientClass: string;
  footerLabel?: string;
  footerValue?: string | number;
  breakdownRows?: StatBreakdownRow[];
  actionLabel?: string;
  onAction?: () => void;
}

export function AdminStatCard({
  title,
  value,
  icon: Icon,
  gradientClass,
  footerLabel,
  footerValue,
  breakdownRows,
  actionLabel,
  onAction,
}: AdminStatCardProps) {
  return (
    <div
      onClick={onAction}
      className={cn(
        'group relative overflow-hidden rounded-[24px] p-4.5 xs:p-5 sm:p-5.5 text-white shadow-[0_12px_28px_-8px_rgba(12,35,44,0.16)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_18px_34px_-8px_rgba(12,35,44,0.22)] flex flex-col justify-between min-h-[164px] sm:min-h-[170px]',
        gradientClass,
        onAction && 'cursor-pointer'
      )}
    >
      <div className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-white/10 blur-xl" />

      <div className="relative z-10 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs sm:text-[13px] font-semibold text-white/90 tracking-wide truncate">
            {title}
          </p>
          <div className="mt-1.5 text-2xl xs:text-[28px] sm:text-[32px] font-black tracking-tight leading-none text-white">
            {value}
          </div>
        </div>

        <div className="flex h-11 w-11 xs:h-12 xs:w-12 sm:h-13 sm:w-13 shrink-0 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-xs border border-white/25 shadow-inner transition-transform duration-200 group-hover:scale-105">
          <Icon className="h-5 w-5 xs:h-6 xs:w-6 sm:h-7 sm:w-7 text-white stroke-[2]" />
        </div>
      </div>

      {actionLabel && (
        <div className="relative z-10 mt-3 text-right">
          <span className="text-[11px] font-bold text-white/95 group-hover:underline">
            {actionLabel}
          </span>
        </div>
      )}

      <div className="relative z-10 mt-3.5 border-t border-white/25 pt-2.5">
        {breakdownRows && breakdownRows.length > 0 ? (
          <div className="space-y-0.5">
            {breakdownRows.map((row) => (
              <div
                key={row.label}
                className="flex items-center justify-between gap-2 text-[11px] sm:text-xs"
              >
                <span className="text-white/85 font-medium truncate">{row.label}</span>
                <span className="font-bold text-white shrink-0">{row.value}</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="text-white/85 font-medium truncate">{footerLabel}</span>
            <span className="font-extrabold text-white shrink-0">{footerValue}</span>
          </div>
        )}
      </div>
    </div>
  );
}
