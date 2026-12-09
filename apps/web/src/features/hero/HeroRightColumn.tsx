import type { RefObject } from 'react';
import { Star } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Reveal } from '@/components/ui/Reveal';
import type { AdminSiteSettings } from '@/features/admin/types';
import { DEFAULT_MEDIA_URLS, resolveMediaUrl } from '@/lib/apiClient';

const HERO_CLINIC_SM = resolveMediaUrl('/images/hero/hero-clinic-sm.webp');

export interface HeroReviewStats {
  count: number;
  formattedRating: string;
  filledStars: number;
  avatars: Array<{
    id: string;
    name: string;
    initial: string;
    backgroundColor: string;
  }>;
  extraCount: number;
}

interface HeroRightColumnProps {
  rightColRef: RefObject<HTMLDivElement>;
  clinicImgRef: RefObject<HTMLImageElement>;
  reviewStats: HeroReviewStats;
  settings: AdminSiteSettings;
  heroClinicUrl: string;
  isHy: boolean;
  onScrollToTestimonials: () => void;
}

export function HeroRightColumn({
  rightColRef,
  clinicImgRef,
  reviewStats,
  settings,
  heroClinicUrl,
  isHy,
  onScrollToTestimonials,
}: HeroRightColumnProps) {
  const { t } = useTranslation();

  return (
    <div
      ref={rightColRef}
      className="lg:col-span-4 flex flex-col gap-4 sm:gap-6 justify-between lg:will-change-transform"
    >
      {/* Card 1: Reviews & Rating Card in Brand Teal */}
      <Reveal yOffset={30} delay={0.08}>
        <button
          type="button"
          onClick={onScrollToTestimonials}
          className="w-full text-left rounded-[26px] xs:rounded-[30px] sm:rounded-[34px] p-4.5 xs:p-6 sm:p-7 bg-[#007675] hover:bg-[#006867] text-white shadow-sm flex flex-col justify-between relative overflow-hidden transition-colors cursor-pointer focus-visible:outline-none"
        >
          <div
            className="pointer-events-none absolute -right-10 -bottom-10 h-36 w-36 rounded-full bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.16)_0%,transparent_70%)]"
            aria-hidden="true"
          />

          <div className="flex items-center justify-between gap-2.5 relative z-10 flex-wrap w-full">
            <div className="flex -space-x-2.5 xs:-space-x-3 items-center min-h-8 xs:min-h-9 sm:min-h-10">
              {reviewStats.avatars.map((avatar) => (
                <div
                  key={avatar.id}
                  title={avatar.name}
                  aria-hidden="true"
                  style={{ backgroundColor: avatar.backgroundColor }}
                  className="flex h-8 w-8 xs:h-9 xs:w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full border-2 border-white text-xs sm:text-sm font-extrabold text-white shadow-2xs select-none"
                >
                  {avatar.initial}
                </div>
              ))}
              {reviewStats.extraCount > 0 && (
                <div
                  aria-hidden="true"
                  className="flex h-8 w-8 xs:h-9 xs:w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full border-2 border-white bg-[#0b2428] text-[10.5px] sm:text-xs font-extrabold text-white shadow-2xs select-none"
                >
                  +{reviewStats.extraCount}
                </div>
              )}
            </div>

            <div className="text-right">
              <div className="flex items-center justify-end gap-0.5">
                {Array.from({ length: 5 }).map((_, idx) => (
                  <Star
                    key={idx}
                    className={
                      idx < reviewStats.filledStars
                        ? 'h-3.5 w-3.5 sm:h-4 sm:w-4 fill-amber-300 text-amber-300'
                        : 'h-3.5 w-3.5 sm:h-4 sm:w-4 text-white/35'
                    }
                  />
                ))}
              </div>
              <span className="mt-0.5 block text-[10.5px] xs:text-[11px] sm:text-xs font-bold text-teal-50">
                {t('hero.ratingSummary', {
                  rating: reviewStats.formattedRating,
                  count: reviewStats.count,
                })}
              </span>
            </div>
          </div>

          <p className="mt-3 xs:mt-4 text-[11.5px] xs:text-xs sm:text-[13px] text-white font-medium leading-relaxed relative z-10">
            {isHy ? settings.heroRatingDesc : t('hero.ratingDesc')}
          </p>
        </button>
      </Reveal>

      {/* Card 2: Clinic Session Photo */}
      <Reveal yOffset={30} delay={0.15} className="flex-1 flex flex-col">
        <div className="rounded-[26px] xs:rounded-[30px] sm:rounded-[34px] overflow-hidden relative shadow-sm border border-gray-100 flex-1 min-h-[170px] xs:min-h-[190px] sm:min-h-[220px]">
          <img
            ref={clinicImgRef}
            src={heroClinicUrl}
            srcSet={
              heroClinicUrl === DEFAULT_MEDIA_URLS.heroClinic
                ? `${HERO_CLINIC_SM} 704w, ${DEFAULT_MEDIA_URLS.heroClinic} 1128w`
                : undefined
            }
            sizes={
              heroClinicUrl === DEFAULT_MEDIA_URLS.heroClinic
                ? '(max-width: 1023px) 92vw, 400px'
                : undefined
            }
            alt="KINEZO Clinic"
            width={600}
            height={400}
            className="w-full h-[115%] -mt-[5%] object-cover lg:will-change-transform"
            loading="lazy"
            decoding="async"
          />
        </div>
      </Reveal>

      {/* Card 3: Dark Stats Metric Card */}
      <Reveal yOffset={30} delay={0.22}>
        <div className="rounded-[24px] xs:rounded-[30px] sm:rounded-[34px] p-4 xs:p-6 sm:p-7 bg-[#112327] text-white shadow-sm grid grid-cols-2 gap-2.5 xs:gap-5 border border-[#1e3439]">
          <div className="border-r border-white/10 pr-2 xs:pr-4 min-w-0">
            <div className="text-xl xs:text-3xl sm:text-4xl font-black text-white tracking-tight leading-none">
              {isHy ? settings.heroStat1Num : t('hero.stat1Num')}
            </div>
            <div className="mt-1.5 xs:mt-2 text-[10.5px] xs:text-xs text-gray-300 font-medium leading-tight break-words">
              {isHy ? settings.heroStat1Text : t('hero.stat1Text')}
            </div>
          </div>

          <div className="pl-1.5 xs:pl-2 min-w-0">
            <div className="text-xl xs:text-3xl sm:text-4xl font-black text-white tracking-tight leading-none">
              {isHy ? settings.heroStat2Num : t('hero.stat2Num')}
            </div>
            <div className="mt-1.5 xs:mt-2 text-[10.5px] xs:text-xs text-gray-300 font-medium leading-tight break-words">
              {isHy ? settings.heroStat2Text : t('hero.stat2Text')}
            </div>
          </div>
        </div>
      </Reveal>
    </div>
  );
}
