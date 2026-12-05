import { useTranslation } from 'react-i18next';
import { LogoMark } from '@/components/layout/LogoMark';
import { SOCIAL_LINKS } from '@/data/socialLinks';
import type { AdminSiteSettings } from '@/features/admin/types';
import type { SectionId } from '@/types';

interface FooterColumnsProps {
  settings: AdminSiteSettings;
  logoSrc: string;
  isHy: boolean;
  onScrollToSection: (id: SectionId) => void;
}

export function FooterColumns({
  settings,
  logoSrc,
  isHy,
  onScrollToSection,
}: FooterColumnsProps) {
  const { t } = useTranslation();

  const usefulLinks: ReadonlyArray<{ id: SectionId; label: string }> = [
    { id: 'home', label: t('nav.home') },
    { id: 'about', label: t('nav.about') },
    { id: 'services', label: t('nav.services') },
    { id: 'booking', label: t('nav.booking') },
    { id: 'contact', label: t('nav.contact') },
  ];

  const serviceLabels = [
    t('appointment.form.service1'),
    t('appointment.form.service2'),
    t('appointment.form.service3'),
    t('appointment.form.service4'),
    t('appointment.form.service5'),
  ];

  const patientLinks: ReadonlyArray<{ id: SectionId; label: string }> = [
    { id: 'booking', label: t('appointment.form.title') },
    { id: 'comparison', label: t('comparison.tag') },
    { id: 'consultations', label: t('consultations.viewAll') },
    { id: 'testimonials', label: t('testimonials.title') },
    { id: 'faq', label: t('faq.title') },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10 pb-12 sm:pb-14 border-b border-white/10">
      <div className="lg:col-span-3 space-y-4">
        <div className="flex items-center gap-3">
          <LogoMark src={logoSrc} className="h-8 w-8 shrink-0" />
          <span className="text-xl font-black tracking-tight text-white">
            {settings.brandName || t('brand.name')}
          </span>
        </div>

        <p className="text-xs sm:text-[13px] text-gray-300 leading-relaxed font-normal">
          {isHy ? settings.footerDesc || t('footer.brandDesc') : t('footer.brandDesc')}
        </p>

        <div className="flex items-center gap-2 pt-2">
          {SOCIAL_LINKS.map((social) => {
            const Icon = social.icon;
            return (
              <a
                key={social.id}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={social.label}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white hover:bg-[#02B0AF] hover:text-white transition-all shadow-xs"
              >
                <Icon className="h-4 w-4" />
              </a>
            );
          })}
        </div>
      </div>

      <div className="lg:col-span-2">
        <h3 className="text-sm font-black text-white tracking-wide">{t('footer.linksTitle')}</h3>
        <div className="flex items-center gap-1 text-[#02B0AF] mt-1.5 mb-4 text-xs font-bold select-none">
          〰〰
        </div>
        <ul className="space-y-2.5 text-xs sm:text-[13px] text-gray-300">
          {usefulLinks.map((link) => (
            <li key={link.id}>
              <button
                onClick={() => onScrollToSection(link.id)}
                className="hover:text-[#02B0AF] transition-colors cursor-pointer text-left"
              >
                {link.label}
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="lg:col-span-2">
        <h3 className="text-sm font-black text-white tracking-wide">{t('footer.servicesTitle')}</h3>
        <div className="flex items-center gap-1 text-[#02B0AF] mt-1.5 mb-4 text-xs font-bold select-none">
          〰〰
        </div>
        <ul className="space-y-2.5 text-xs sm:text-[13px] text-gray-300">
          {serviceLabels.map((label, idx) => (
            <li key={idx}>
              <button
                onClick={() => onScrollToSection('services')}
                className="hover:text-[#02B0AF] transition-colors cursor-pointer text-left"
              >
                {label}
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="lg:col-span-2">
        <h3 className="text-sm font-black text-white tracking-wide">{t('footer.patientsTitle')}</h3>
        <div className="flex items-center gap-1 text-[#02B0AF] mt-1.5 mb-4 text-xs font-bold select-none">
          〰〰
        </div>
        <ul className="space-y-2.5 text-xs sm:text-[13px] text-gray-300">
          {patientLinks.map((link) => (
            <li key={link.id}>
              <button
                onClick={() => onScrollToSection(link.id)}
                className="hover:text-[#02B0AF] transition-colors cursor-pointer text-left"
              >
                {link.label}
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="lg:col-span-3">
        <h3 className="text-sm font-black text-white tracking-wide">{t('footer.hoursTitle')}</h3>
        <div className="flex items-center gap-1 text-[#02B0AF] mt-1.5 mb-4 text-xs font-bold select-none">
          〰〰
        </div>
        <div className="space-y-2 text-xs sm:text-[13px] text-gray-300">
          <div className="flex items-center justify-between py-1 border-b border-white/5">
            <span>
              {t('footer.hoursMon')} – {t('footer.hoursFri')}
            </span>
            <span className="font-bold text-[#02B0AF]">
              {settings.hoursWeekdays || t('footer.hoursWeekdayVal')}
            </span>
          </div>
          <div className="flex items-center justify-between py-1 border-b border-white/5">
            <span>{t('footer.hoursSat')}</span>
            <span className="font-bold text-teal-200">
              {settings.hoursSaturday || t('footer.hoursSatVal')}
            </span>
          </div>
          <div className="flex items-center justify-between py-1">
            <span>{t('footer.hoursSun')}</span>
            <span className="font-bold text-gray-400">
              {isHy ? settings.hoursSunday || t('footer.hoursClosed') : t('footer.hoursClosed')}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
