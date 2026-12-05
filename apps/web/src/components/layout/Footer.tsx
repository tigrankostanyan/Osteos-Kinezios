import { useNavigate } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { Container } from '@/components/ui/Container';
import { usePublicSite } from '@/context/PublicSiteContext';
import { useScrollToSection } from '@/hooks/useScrollToSection';
import { CLINIC_CONTACT } from '@/lib/constants';
import { FooterColumns } from './footer/FooterColumns';
import { FooterContactPill } from './footer/FooterContactPill';
import { FooterQuickContactBanner } from './footer/FooterQuickContactBanner';

export function Footer() {
  const { t, i18n } = useTranslation();
  const { settings, media } = usePublicSite();
  const isHy = i18n.language === 'hy';
  const navigate = useNavigate();
  const scrollToSection = useScrollToSection();
  const currentYear = new Date().getFullYear();

  const displayPhone = settings.phoneDisplay || CLINIC_CONTACT.phoneDisplay;
  const phoneDigits = displayPhone.replace(/\D/g, '');
  const phoneHref = `tel:${displayPhone.replace(/[^+\d]/g, '')}`;
  const displayEmail = settings.email || CLINIC_CONTACT.email;
  const displayAddress = isHy ? settings.address || t('footer.address') : t('footer.address');
  const whatsappHref = `${
    phoneDigits ? `https://wa.me/${phoneDigits}` : CLINIC_CONTACT.whatsappUrl
  }?text=${encodeURIComponent(t('faq.whatsappPrefill'))}`;
  const telegramHref = phoneDigits ? `https://t.me/+${phoneDigits}` : CLINIC_CONTACT.telegramUrl;

  return (
    <footer className="w-full">
      <FooterQuickContactBanner
        phoneHref={phoneHref}
        whatsappHref={whatsappHref}
        telegramHref={telegramHref}
      />

      <div className="relative overflow-hidden bg-[#071113] text-white pt-14 sm:pt-16 pb-28 md:pb-12 border-t border-white/[0.08]">
        {/* Subtle Diffused Center + Side Brand Teal Ambient Glows (pure radial-gradients) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-[480px] w-[860px] max-w-[96vw] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(2,176,175,0.14)_0%,rgba(2,176,175,0.05)_46%,transparent_72%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-28 top-1/3 h-80 w-80 rounded-full bg-[radial-gradient(circle_at_center,rgba(2,176,175,0.08)_0%,transparent_70%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-28 bottom-1/4 h-80 w-80 rounded-full bg-[radial-gradient(circle_at_center,rgba(2,176,175,0.08)_0%,transparent_70%)]"
        />

        <Container className="relative z-10">
          <FooterColumns
            settings={settings}
            logoSrc={media.logo}
            isHy={isHy}
            onScrollToSection={scrollToSection}
          />

          <FooterContactPill
            displayPhone={displayPhone}
            phoneHref={phoneHref}
            displayEmail={displayEmail}
            displayAddress={displayAddress}
            onBookVisit={() => scrollToSection('booking')}
          />

          <div className="flex flex-col md:flex-row items-center justify-between gap-4 pt-4 text-xs text-gray-400">
            <p>{t('footer.copyright', { year: currentYear })}</p>

            <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 text-gray-400">
              <span className="hover:text-white cursor-pointer transition-colors">
                {t('footer.privacy')}
              </span>
              <span>•</span>
              <span className="hover:text-white cursor-pointer transition-colors">
                {t('footer.terms')}
              </span>
              <span>•</span>
              <button
                type="button"
                onClick={() => navigate({ to: '/admin' })}
                className="hover:text-[#02B0AF] cursor-pointer transition-colors"
              >
                {t('footer.adminLink')}
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2">
              <span className="text-[11px] text-gray-400 mr-1">{t('footer.paymentMethods')}</span>
              <div className="flex items-center gap-1.5 opacity-90">
                <span className="px-2 py-0.5 rounded bg-white text-[#112327] font-black text-[10px]">
                  VISA
                </span>
                <span className="px-2 py-0.5 rounded bg-white text-[#112327] font-black text-[10px]">
                  MC
                </span>
                <span className="px-2 py-0.5 rounded bg-white text-[#112327] font-black text-[10px]">
                  ArCa
                </span>
                <span className="px-2 py-0.5 rounded bg-[#f58220] text-[#112327] font-bold text-[10px]">
                  Idram
                </span>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-white/[0.06] flex items-center justify-center text-xs text-gray-400">
            <span>
              {t('footer.developedBy')}{' '}
              <a
                href="https://myitsoft.com"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[#02B0AF] hover:text-[#2fd3d2] transition-colors"
              >
                My IT Soft Company
              </a>
            </span>
          </div>
        </Container>
      </div>
    </footer>
  );
}
