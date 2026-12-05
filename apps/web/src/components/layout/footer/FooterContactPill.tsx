import { ArrowUpRight, Mail, MapPin, Phone } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface FooterContactPillProps {
  displayPhone: string;
  phoneHref: string;
  displayEmail: string;
  displayAddress: string;
  onBookVisit: () => void;
}

export function FooterContactPill({
  displayPhone,
  phoneHref,
  displayEmail,
  displayAddress,
  onBookVisit,
}: FooterContactPillProps) {
  const { t } = useTranslation();

  return (
    <div className="my-8 sm:my-10 rounded-2xl sm:rounded-full bg-white/5 border border-white/10 px-4 xs:px-6 sm:px-8 py-5 flex flex-col lg:flex-row items-center justify-between gap-5 sm:gap-6 backdrop-blur-xs">
      <div className="flex flex-wrap items-center gap-3 sm:gap-4 w-full lg:w-auto">
        <div className="flex h-10 w-10 xs:h-11 xs:w-11 shrink-0 items-center justify-center rounded-full bg-[#02B0AF] text-white shadow-sm">
          <Phone className="h-4.5 w-4.5 xs:h-5 xs:w-5" />
        </div>
        <div className="min-w-0">
          <span className="block text-[11px] text-gray-400 font-medium">
            {t('footer.needHelp')}
          </span>
          <a
            href={phoneHref}
            className="text-sm xs:text-base sm:text-lg font-black text-white hover:text-[#02B0AF] transition-colors"
          >
            {displayPhone}
          </a>
        </div>
        <button
          type="button"
          onClick={onBookVisit}
          className="group w-full xs:w-auto xs:ml-auto lg:ml-4 inline-flex items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-[#019897] via-[#02B0AF] to-[#00c5c3] hover:brightness-105 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] text-white px-5 py-2.5 text-xs font-bold transition-all duration-200 shadow-[0_4px_16px_rgba(2,176,175,0.35)] hover:shadow-[0_6px_22px_rgba(2,176,175,0.48)] cursor-pointer border border-teal-300/30"
        >
          <span>{t('footer.bookVisit')}</span>
          <ArrowUpRight className="h-3.5 w-3.5 stroke-[2.3] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </button>
      </div>

      <div className="flex items-center gap-3 w-full lg:w-auto">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-teal-300">
          <Mail className="h-4 w-4" />
        </div>
        <a
          href={`mailto:${displayEmail}`}
          className="text-xs sm:text-sm font-semibold text-gray-200 hover:text-white transition-colors"
        >
          {displayEmail}
        </a>
      </div>

      <div className="flex items-center gap-3 w-full lg:w-auto">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-teal-300">
          <MapPin className="h-4 w-4" />
        </div>
        <span className="text-xs sm:text-sm font-semibold text-gray-200">{displayAddress}</span>
      </div>
    </div>
  );
}
