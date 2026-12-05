import { useTranslation } from 'react-i18next';
import type { ProcessStepConfig } from '@/types';
import { cn } from '@/lib/cn';

interface ProcessStepProps {
  step: ProcessStepConfig;
  isActive: boolean;
  onSelect: () => void;
}

export function ProcessStep({ step, isActive, onSelect }: ProcessStepProps) {
  const { t } = useTranslation();
  const Icon = step.icon;

  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={isActive}
      className="group relative flex w-full items-center justify-end gap-4 sm:gap-5 text-right cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3ee0df]/70 rounded-2xl py-2.5 px-3"
    >
      {/* Subtle Brand Teal Radial Hover / Active Glow */}
      <span
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute inset-0 -z-10 rounded-2xl transition-opacity duration-500 bg-[radial-gradient(ellipse_75%_95%_at_75%_50%,rgba(2,176,175,0.22),transparent_72%)]',
          isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
        )}
      />

      {/* Step Title */}
      <span
        className={cn(
          'max-w-[190px] xl:max-w-[220px] text-sm xl:text-[15.5px] leading-snug tracking-tight transition-all duration-500 ease-out',
          isActive
            ? 'font-bold text-white drop-shadow-xs'
            : 'font-medium text-slate-400 group-hover:text-white'
        )}
      >
        {t(step.titleKey)}
      </span>

      {/* Circular Frosted Icon Orb */}
      <span
        className={cn(
          'relative flex h-16 w-16 xl:h-[74px] xl:w-[74px] shrink-0 items-center justify-center rounded-full backdrop-blur-md transition-all duration-500 ease-out',
          isActive
            ? 'bg-[#02B0AF]/24 text-[#3ee0df] ring-1 ring-[#02B0AF]/70 shadow-[0_0_32px_rgba(2,176,175,0.34)] scale-[1.06]'
            : 'bg-white/[0.05] text-slate-300 ring-1 ring-white/[0.12] group-hover:bg-[#02B0AF]/16 group-hover:text-[#3ee0df] group-hover:ring-[#02B0AF]/45 group-hover:scale-[1.03]'
        )}
      >
        {isActive && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -inset-1.5 rounded-full border border-[#02B0AF]/35"
          />
        )}
        <Icon className="h-7 w-7 xl:h-8 xl:w-8 stroke-[1.8]" aria-hidden="true" />
      </span>
    </button>
  );
}
