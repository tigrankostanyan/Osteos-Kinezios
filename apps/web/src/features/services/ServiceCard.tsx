import { ArrowUpRight, Clock } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { ServiceItemConfig } from '@/types';

interface ServiceCardProps {
  service: ServiceItemConfig & {
    price?: string;
    duration?: string;
  };
  onSelect: () => void;
}

export function ServiceCard({ service, onSelect }: ServiceCardProps) {
  const { t } = useTranslation();
  const Icon = service.icon;

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onSelect}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect();
        }
      }}
      className="group relative flex h-full min-h-[250px] xs:min-h-[265px] flex-col justify-between rounded-[24px] xs:rounded-[28px] bg-white p-5 xs:p-6 sm:p-7 shadow-2xs transition-all duration-300 hover:-translate-y-1.5 hover:bg-[#02B0AF] hover:shadow-xl cursor-pointer border border-slate-100/90 overflow-hidden select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#02B0AF]"
    >
      {/* Background Watermark Icon */}
      <Icon
        className="absolute -right-3 -top-2 h-28 w-28 sm:h-32 sm:w-32 stroke-[1.1] text-slate-900/[0.04] transition-colors duration-300 group-hover:text-white/[0.14] pointer-events-none select-none"
        aria-hidden="true"
      />

      {/* Top Part: Icon Container + Titles */}
      <div className="relative z-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          {/* Rounded Icon Badge */}
          <div className="flex h-11 w-11 xs:h-12 xs:w-12 sm:h-13 sm:w-13 shrink-0 items-center justify-center rounded-2xl bg-[#02B0AF]/10 text-[#02B0AF] transition-colors duration-300 group-hover:bg-white/20 group-hover:text-white">
            <Icon className="h-5 w-5 sm:h-6 sm:w-6 stroke-[2]" aria-hidden="true" />
          </div>

          {service.price && (
            <span className="inline-flex items-center rounded-full bg-teal-50 px-2.5 py-1 text-[11px] font-extrabold text-[#006e6d] transition-colors duration-300 group-hover:bg-white/20 group-hover:text-white shrink-0">
              {service.price}
            </span>
          )}
        </div>

        {/* Title */}
        <h3 className="mt-4 text-base xs:text-lg sm:text-[19px] font-black tracking-tight text-[#112327] transition-colors duration-300 group-hover:text-white break-words">
          {t(service.titleKey, { defaultValue: service.titleKey })}
        </h3>

        {/* Description */}
        <p className="mt-2 text-xs sm:text-[13px] leading-relaxed text-slate-600 transition-colors duration-300 group-hover:text-white/90 line-clamp-3">
          {t(service.descKey, { defaultValue: service.descKey })}
        </p>
      </div>

      {/* Bottom Part: Duration + Badge Info */}
      <div className="relative z-1 mt-5 flex flex-wrap items-center gap-x-3 gap-y-1.5 pr-14">
        {service.duration && (
          <div className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-600 transition-colors duration-300 group-hover:text-teal-50">
            <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{service.duration}</span>
          </div>
        )}

        {service.badgeKey && (
          <div className="flex items-center gap-1.5 text-[11px] xs:text-xs font-bold text-[#007675] transition-colors duration-300 group-hover:text-white min-w-0">
            <span className="inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-[#007675] transition-colors duration-300 group-hover:bg-white" />
            <span className="truncate">{t(service.badgeKey, { defaultValue: service.badgeKey })}</span>
          </div>
        )}
      </div>

      {/* Bottom-right Cutout Notch with Inverted Curves */}
      <svg
        className="absolute bottom-[56px] right-0 h-4 w-4 pointer-events-none text-[#F0F7FA]"
        viewBox="0 0 16 16"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M16 0 A 16 16 0 0 1 0 16 H 16 Z" />
      </svg>
      <svg
        className="absolute bottom-0 right-[56px] h-4 w-4 pointer-events-none text-[#F0F7FA]"
        viewBox="0 0 16 16"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M0 16 A 16 16 0 0 1 16 0 V 16 Z" />
      </svg>

      {/* Corner Dock Box with Circular Arrow Button */}
      <div className="absolute bottom-0 right-0 z-10 flex h-[56px] w-[56px] items-center justify-center rounded-tl-[24px] bg-[#F0F7FA] pointer-events-none">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#02B0AF] text-white shadow-sm transition-transform duration-300 group-hover:scale-110">
          <ArrowUpRight className="h-5 w-5 stroke-[2.3]" aria-hidden="true" />
        </div>
      </div>
    </div>
  );
}
