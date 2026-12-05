import { cn } from '@/lib/cn';

type BadgeTone = 'teal' | 'emerald' | 'amber' | 'violet' | 'rose' | 'slate';

interface AdminBadgeProps {
  label: string;
  tone?: BadgeTone;
  className?: string;
}

const TONE_CLASSES: Record<BadgeTone, string> = {
  teal: 'bg-[#02B0AF]/12 text-[#008587] border-[#02B0AF]/25',
  emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200/70',
  amber: 'bg-amber-50 text-amber-700 border-amber-200/70',
  violet: 'bg-violet-50 text-violet-700 border-violet-200/70',
  rose: 'bg-rose-50 text-rose-600 border-rose-200/70',
  slate: 'bg-slate-100 text-slate-600 border-slate-200/70',
};

export function AdminBadge({ label, tone = 'teal', className }: AdminBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold whitespace-nowrap',
        TONE_CLASSES[tone],
        className
      )}
    >
      {label}
    </span>
  );
}

