import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { MapPin, Navigation } from 'lucide-react';
import { DeferredSection } from '@/components/ui/DeferredSection';
import { ContactSection } from '@/features/contact/ContactSection';
import { scrollWindowToTop } from '@/hooks/useScrollToSection';
import { CLINIC_CONTACT } from '@/lib/constants';
import { usePublicSite } from '@/context/PublicSiteContext';

export function ContactPage() {
  const { t, i18n } = useTranslation();
  const { settings } = usePublicSite();
  const isHy = i18n.language === 'hy';
  const displayAddress = isHy ? settings.address || t('footer.address') : t('footer.address');
  const brandName = settings.brandName || t('brand.name');
  const mapQuery = encodeURIComponent(settings.address || 'Abovyan 12, Yerevan, Armenia');
  const mapEmbedSrc = `https://maps.google.com/maps?q=${mapQuery}&t=&z=16&ie=UTF8&iwloc=&output=embed`;
  const mapExternalHref = settings.address
    ? `https://www.google.com/maps/search/?api=1&query=${mapQuery}`
    : CLINIC_CONTACT.mapUrl;

  useEffect(() => {
    scrollWindowToTop(true);
  }, []);

  return (
    <>
      <ContactSection />

      {/* Full-Width Interactive Map deferred until scrolled near viewport */}
      <DeferredSection minHeight={360} rootMargin="120px 0px">
        <div className="relative w-full h-[360px] sm:h-[440px] bg-slate-100 border-t border-slate-100">
          <iframe
            title={`${brandName} — ${displayAddress}`}
            src={mapEmbedSrc}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="absolute inset-0 h-full w-full border-0"
            allowFullScreen
          />

          {/* Floating Clinic Pin Card on top-left of map */}
          <div className="hidden sm:flex items-center gap-3.5 absolute top-5 left-5 z-10 max-w-xs rounded-2xl bg-white/95 border border-slate-200/80 px-4 py-3.5 shadow-[0_12px_32px_rgba(11,36,40,0.14)]">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#02B0AF]/10 text-[#007675]">
              <MapPin className="h-5 w-5 stroke-[2.2]" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-black text-[#0c232c] truncate">
                {brandName}
              </p>
              <p className="text-[11.5px] font-medium text-slate-600 truncate">
                {displayAddress}
              </p>
              <a
                href={mapExternalHref}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 inline-flex items-center gap-1 text-[11px] font-bold text-[#007675] hover:text-[#005e5d] transition-colors"
              >
                <Navigation className="h-3 w-3" />
                <span>{t('location.openMaps')}</span>
              </a>
            </div>
          </div>
        </div>
      </DeferredSection>
    </>
  );
}
