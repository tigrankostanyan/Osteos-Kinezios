import { Plus } from 'lucide-react';
import type { ReactNode } from 'react';

interface AdminPageHeaderProps {
  title: string;
  subtitle: string;
  count?: number;
  actionLabel?: string;
  onAction?: () => void;
  extra?: ReactNode;
}

export function AdminPageHeader({
  title,
  subtitle,
  count,
  actionLabel,
  onAction,
  extra,
}: AdminPageHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 sm:gap-4 mb-6">
      <div className="min-w-0">
        <div className="flex items-center gap-2.5 flex-wrap">
          <h2 className="text-lg xs:text-xl sm:text-2xl font-black text-[#112327] tracking-tight">
            {title}
          </h2>
          {typeof count === 'number' && (
            <span className="inline-flex items-center justify-center rounded-full bg-[#02B0AF]/12 px-2.5 py-0.5 text-xs font-extrabold text-[#02B0AF]">
              {count}
            </span>
          )}
        </div>
        <p className="mt-1 text-xs sm:text-[13px] text-slate-500 font-medium leading-relaxed">
          {subtitle}
        </p>
      </div>

      <div className="flex items-center gap-2.5 flex-wrap shrink-0">
        {extra}
        {actionLabel && onAction && (
          <button
            type="button"
            onClick={onAction}
            className="inline-flex items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-[#019897] via-[#02B0AF] to-[#00c5c3] px-4 xs:px-5 py-2.5 text-xs sm:text-[13px] font-bold text-white shadow-[0_6px_18px_rgba(2,176,175,0.28)] hover:brightness-105 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] transition-all duration-200 cursor-pointer"
          >
            <Plus className="h-4 w-4 stroke-[2.5]" />
            <span>{actionLabel}</span>
          </button>
        )}
      </div>
    </div>
  );
}
