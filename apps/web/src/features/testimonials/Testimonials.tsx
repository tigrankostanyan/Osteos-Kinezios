import { useMemo, useState } from 'react';
import { MessageSquarePlus } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Container } from '@/components/ui/Container';
import { Reveal } from '@/components/ui/Reveal';
import { SectionTitle } from '@/components/ui/SectionTitle';
import { usePublicSite } from '@/context/PublicSiteContext';
import type { AdminTestimonialItem } from '@/features/admin/types';
import { TestimonialCard } from '@/features/testimonials/TestimonialCard';
import { TestimonialReviewModal } from '@/features/testimonials/TestimonialReviewModal';

function ensureMinimumRowItems(
  items: AdminTestimonialItem[],
  minCount = 8,
): AdminTestimonialItem[] {
  if (items.length === 0) return [];
  if (items.length >= minCount) return items;
  const result: AdminTestimonialItem[] = [];
  while (result.length < minCount) {
    result.push(...items);
  }
  return result;
}

function TestimonialMarqueeRow({
  items,
  direction,
  prefix,
}: {
  items: AdminTestimonialItem[];
  direction: 'left' | 'right';
  prefix: string;
}) {
  return (
    <div className="testimonial-marquee-row w-full overflow-hidden py-1">
      <div
        className={
          direction === 'left'
            ? 'testimonial-marquee-track-left flex w-max'
            : 'testimonial-marquee-track-right flex w-max'
        }
      >
        {[0, 1].map((copyIdx) => (
          <div
            key={`${prefix}-copy-${copyIdx}`}
            aria-hidden={copyIdx === 1}
            className="flex shrink-0 items-stretch gap-5 pr-5"
          >
            {items.map((item, idx) => (
              <div
                key={`${prefix}-${copyIdx}-${item.id}-${idx}`}
                className="w-[255px] xs:w-[275px] sm:w-[305px] lg:w-[325px] shrink-0"
              >
                <TestimonialCard
                  item={{
                    id: item.id,
                    avatar: item.avatar,
                    nameKey: item.name,
                    caseKey: item.caseTitle,
                    quoteKey: item.quote,
                    rating: item.rating,
                  }}
                />
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function Testimonials() {
  const { t } = useTranslation();
  const { testimonials, settings } = usePublicSite();
  const [formOpen, setFormOpen] = useState(false);

  const visibleTestimonials = useMemo(
    () => testimonials.filter((item) => item.isActive !== false),
    [testimonials],
  );

  const { topRow, bottomRow } = useMemo(() => {
    const first: AdminTestimonialItem[] = [];
    const second: AdminTestimonialItem[] = [];
    visibleTestimonials.forEach((item, idx) => {
      if (idx % 2 === 0) {
        first.push(item);
      } else {
        second.push(item);
      }
    });
    return {
      topRow: ensureMinimumRowItems(first.length > 0 ? first : visibleTestimonials),
      bottomRow: ensureMinimumRowItems(second.length > 0 ? second : visibleTestimonials),
    };
  }, [visibleTestimonials]);

  return (
    <section id="testimonials" className="relative bg-white py-12 sm:py-16 overflow-x-clip">
      <Container>
        <Reveal>
          <div className="text-center mb-6 sm:mb-8">
            <SectionTitle text={settings.testimonialsTitle || t('testimonials.title')} />
            <span className="block h-1 w-10 bg-brand-500 rounded-full mx-auto mt-2.5" />

            <div className="mt-5">
              <button
                type="button"
                onClick={() => setFormOpen(true)}
                className="inline-flex items-center gap-2 rounded-full border border-[#02B0AF]/30 bg-[#f4fbfa] px-5 py-2.5 text-xs sm:text-sm font-bold text-[#018584] hover:bg-[#02B0AF] hover:text-white transition-colors cursor-pointer shadow-2xs"
              >
                <MessageSquarePlus className="h-4 w-4" />
                <span>Թողնել կարծիք</span>
              </button>
            </div>
          </div>
        </Reveal>
      </Container>

      {visibleTestimonials.length > 0 && (
        <div
          className="relative mx-auto w-full max-w-[1600px] h-[440px] sm:h-[470px] lg:h-[500px] overflow-hidden"
          aria-label={settings.testimonialsTitle || t('testimonials.title')}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 z-10 w-12 sm:w-24 lg:w-32 bg-gradient-to-r from-white via-white/80 to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 z-10 w-12 sm:w-24 lg:w-32 bg-gradient-to-l from-white via-white/80 to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 z-10 h-10 sm:h-12 bg-gradient-to-b from-white via-white/60 to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-10 sm:h-12 bg-gradient-to-t from-white via-white/60 to-transparent"
          />

          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-[122%] sm:w-[116%] lg:w-[112%] flex flex-col gap-5 -rotate-[3deg] sm:-rotate-[5deg] lg:-rotate-[6deg]">
              <TestimonialMarqueeRow items={topRow} direction="left" prefix="top" />
              <TestimonialMarqueeRow items={bottomRow} direction="right" prefix="bottom" />
            </div>
          </div>
        </div>
      )}

      <TestimonialReviewModal open={formOpen} onClose={() => setFormOpen(false)} />
    </section>
  );
}
