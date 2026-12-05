import { Play } from 'lucide-react';
import { extractYouTubeId } from '@/data/consultations';
import type { AdminConsultationItem } from '@/features/admin/types';

// Static lookup so Tailwind always generates every staggered card height in the public bundle
// and any unknown DB value falls back safely instead of collapsing to height: 0.
const SAFE_HEIGHT_CLASSES: Record<string, string> = {
  'h-[360px] sm:h-[420px]': 'h-[360px] sm:h-[420px]',
  'h-[280px] sm:h-[320px]': 'h-[280px] sm:h-[320px]',
  'h-[350px] sm:h-[400px]': 'h-[350px] sm:h-[400px]',
  'h-[440px] sm:h-[510px]': 'h-[440px] sm:h-[510px]',
  'h-[330px] sm:h-[370px]': 'h-[330px] sm:h-[370px]',
  'h-[400px] sm:h-[460px]': 'h-[400px] sm:h-[460px]',
};
const DEFAULT_HEIGHT_CLASS = 'h-[360px] sm:h-[420px]';

interface ConsultationCardProps {
  item: AdminConsultationItem;
  isHovered: boolean;
  tabIndex: number;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
  onSelect: () => void;
}

export function ConsultationCard({
  item,
  isHovered,
  tabIndex,
  onMouseEnter,
  onMouseLeave,
  onSelect,
}: ConsultationCardProps) {
  const videoId = extractYouTubeId(item.youtubeId || item.youtubeUrl);
  const resolvedHeightClass =
    SAFE_HEIGHT_CLASSES[item.heightClass?.trim()] ?? DEFAULT_HEIGHT_CLASS;

  return (
    <div
      role="button"
      tabIndex={tabIndex}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      onClick={onSelect}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect();
        }
      }}
      className={`group relative shrink-0 w-[220px] xs:w-[255px] sm:w-[285px] md:w-[310px] ${resolvedHeightClass} rounded-[22px] xs:rounded-[28px] sm:rounded-[34px] overflow-hidden shadow-2xs hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 cursor-pointer bg-slate-100 select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#02B0AF]`}
    >
      <img
        src={item.thumbnail}
        alt={item.title}
        width={310}
        height={410}
        draggable={false}
        className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        loading="lazy"
        decoding="async"
      />

      {isHovered && (
        <div className="absolute inset-0 z-10 pointer-events-none overflow-hidden">
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&mute=1&controls=0&modestbranding=1&rel=0&iv_load_policy=3&disablekb=1&fs=0&loop=1&playlist=${videoId}&playsinline=1`}
            title={item.title}
            referrerPolicy="strict-origin-when-cross-origin"
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[115%] aspect-video min-w-full min-h-full border-0 pointer-events-none"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          />
        </div>
      )}

      <div
        className="absolute inset-0 z-20 bg-gradient-to-t from-black/85 via-black/30 to-transparent opacity-100 lg:opacity-75 lg:group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
        aria-hidden="true"
      />

      <div className="absolute inset-0 z-30 flex items-center justify-center pointer-events-none opacity-90 lg:opacity-0 lg:group-hover:opacity-100 transition-all duration-300">
        <div className="flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-full bg-[#02B0AF]/95 text-white shadow-[0_4px_22px_rgba(2,176,175,0.65)] transition-all duration-300 group-hover:scale-110">
          <Play className="h-5 w-5 sm:h-6 sm:w-6 fill-current translate-x-0.5" />
        </div>
      </div>

      <div className="absolute bottom-0 inset-x-0 p-4 sm:p-5 z-30 text-white pointer-events-none transition-all duration-300">
        <span className="inline-block rounded-full bg-[#02B0AF] px-2.5 py-0.5 text-[10px] font-bold tracking-wide uppercase text-white mb-1.5 shadow-2xs">
          {item.diagnosis}
        </span>

        <div className="text-[11px] sm:text-xs font-semibold text-teal-100">{item.patientName}</div>

        <h3 className="mt-0.5 text-xs sm:text-[13px] font-bold leading-snug line-clamp-2 text-white">
          {item.title}
        </h3>
      </div>
    </div>
  );
}
