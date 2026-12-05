import { MessageCircle, Phone, PhoneCall, Send } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Container } from '@/components/ui/Container';
import { Reveal } from '@/components/ui/Reveal';
import { CLINIC_CONTACT } from '@/lib/constants';

interface FooterQuickContactBannerProps {
  phoneHref: string;
  whatsappHref: string;
  telegramHref?: string;
}

export function FooterQuickContactBanner({
  phoneHref,
  whatsappHref,
  telegramHref = CLINIC_CONTACT.telegramUrl,
}: FooterQuickContactBannerProps) {
  const { t } = useTranslation();

  return (
    <div className="bg-[#007675] text-white py-8 sm:py-10">
      <Container>
        <Reveal yOffset={32}>
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 lg:gap-10">
            <div className="flex items-center gap-4 sm:gap-5 w-full lg:w-auto">
              <div className="flex h-12 w-12 sm:h-14 sm:w-14 shrink-0 items-center justify-center rounded-2xl bg-white/15 text-white shadow-xs">
                <PhoneCall className="h-6 w-6 sm:h-7 sm:w-7 stroke-[2]" />
              </div>
              <div>
                <span className="block text-[11px] sm:text-xs font-bold uppercase tracking-wider text-white/95">
                  {t('footer.quickContact.tag')}
                </span>
                <h2 className="text-base sm:text-lg lg:text-xl font-black text-white tracking-tight">
                  {t('footer.quickContact.title')}
                </h2>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 w-full lg:w-auto lg:justify-end shrink-0">
              <a
                href={phoneHref}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-white text-[#006e6d] hover:bg-teal-50 hover:shadow-md hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] px-5 sm:px-6 h-11 sm:h-12 text-xs sm:text-[13px] font-bold transition-all duration-200 shadow-sm border border-teal-100"
              >
                <Phone className="h-4 w-4 stroke-[2.2]" />
                <span>{t('footer.quickContact.callNow')}</span>
              </a>

              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#0b2428]/75 hover:bg-[#0b2428]/90 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] text-white px-4 sm:px-5 h-11 sm:h-12 text-xs sm:text-[13px] font-bold transition-all duration-200 border border-white/25"
              >
                <MessageCircle className="h-4 w-4 stroke-[2.2]" />
                <span>{t('footer.quickContact.whatsapp')}</span>
              </a>

              <a
                href={telegramHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#0b2428]/75 hover:bg-[#0b2428]/90 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] text-white px-4 sm:px-5 h-11 sm:h-12 text-xs sm:text-[13px] font-bold transition-all duration-200 border border-white/25"
              >
                <Send className="h-4 w-4 stroke-[2.2]" />
                <span>{t('footer.quickContact.telegram')}</span>
              </a>
            </div>
          </div>
        </Reveal>
      </Container>
    </div>
  );
}
