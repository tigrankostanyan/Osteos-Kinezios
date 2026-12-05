import { Star } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { TestimonialItemConfig } from '@/types';
import { getInitialAvatarStyle } from '@/features/testimonials/avatarStyle';

interface TestimonialCardProps {
  item: TestimonialItemConfig & { rating?: number };
}

export function TestimonialCard({ item }: TestimonialCardProps) {
  const { t } = useTranslation();
  const stars = Math.min(Math.max(item.rating ?? 5, 1), 5);
  const displayName = t(item.nameKey, { defaultValue: item.nameKey });
  const displayCase = t(item.caseKey, { defaultValue: item.caseKey });
  const displayQuote = t(item.quoteKey, { defaultValue: item.quoteKey });
  const { initial, backgroundColor } = getInitialAvatarStyle(displayName);

  return (
    <div className="flex h-full flex-col rounded-2xl border border-[#e6f0f0] bg-white/95 p-5 shadow-[0_6px_22px_rgba(12,35,44,0.06)] transition-all duration-300 hover:shadow-[0_12px_30px_rgba(2,176,175,0.14)] hover:border-[#02B0AF]/35">
      <div className="flex items-center gap-3">
        <div
          aria-hidden="true"
          style={{ backgroundColor }}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[17px] font-extrabold leading-none text-white shadow-2xs select-none"
        >
          {initial}
        </div>
        <div className="min-w-0">
          <p className="text-[13.5px] font-black text-ink-primary truncate">
            {displayName}
          </p>
          <p className="text-[11px] font-medium text-ink-muted truncate">
            {displayCase}
          </p>
        </div>
      </div>

      <div className="mt-3 flex items-center gap-0.5 text-amber-400">
        {Array.from({ length: stars }).map((_, idx) => (
          <Star key={idx} className="h-3.5 w-3.5 fill-current" />
        ))}
      </div>

      <blockquote className="mt-2.5 text-xs sm:text-[12.5px] leading-relaxed text-ink-secondary line-clamp-4">
        {displayQuote}
      </blockquote>
    </div>
  );
}
