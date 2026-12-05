import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Phone,
  Mail,
  MapPin,
  Copy,
  Check,
  MessageCircle,
  Send,
  ArrowUpRight,
  CheckCircle2,
  Loader2,
} from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { Reveal } from '@/components/ui/Reveal';
import { SOCIAL_LINKS } from '@/data/socialLinks';
import { usePublicSite } from '@/context/PublicSiteContext';
import { useScrollToSection } from '@/hooks/useScrollToSection';
import { DEFAULT_MEDIA_URLS, apiRequest, resolveMediaUrl } from '@/lib/apiClient';

const HERO_CLINIC_SM = resolveMediaUrl('/images/hero/hero-clinic-sm.webp');
import { CLINIC_CONTACT } from '@/lib/constants';
import { formatArmenianPhone } from '@/lib/phoneMask';
import { isValidArmenianPhone, sanitizeText, validateInquiryInput } from '@/lib/validation';

export function ContactSection() {
  const { t, i18n } = useTranslation();
  const { settings, media } = usePublicSite();
  const scrollToSection = useScrollToSection();
  const isHy = i18n.language === 'hy';

  const [copiedField, setCopiedField] = useState<'phone' | 'email' | null>(null);

  // Message form state
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('+374 ');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSent, setIsSent] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const displayPhone = settings.phoneDisplay || CLINIC_CONTACT.phoneDisplay;
  const phoneDigits = displayPhone.replace(/\D/g, '');
  const phoneHref = `tel:${displayPhone.replace(/[^+\d]/g, '')}`;
  const displayEmail = settings.email || CLINIC_CONTACT.email;
  const emailHref = `mailto:${displayEmail}`;
  const displayAddress = isHy ? settings.address || t('footer.address') : t('footer.address');
  const whatsappHref = `${
    phoneDigits ? `https://wa.me/${phoneDigits}` : CLINIC_CONTACT.whatsappUrl
  }?text=${encodeURIComponent(t('faq.whatsappPrefill'))}`;
  const telegramHref = phoneDigits ? `https://t.me/+${phoneDigits}` : CLINIC_CONTACT.telegramUrl;

  const handleCopy = async (value: string, field: 'phone' | 'email') => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(value);
      } else {
        const ta = document.createElement('textarea');
        ta.value = value;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      setCopiedField(field);
      window.setTimeout(() => setCopiedField(null), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPhone(formatArmenianPhone(e.target.value));
    if (errorMsg) setErrorMsg('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const cleanName = sanitizeText(name, 80);
    const cleanSubject = sanitizeText(subject, 100);
    const cleanMessage = sanitizeText(message, 400);

    if (cleanName.length < 2) {
      setErrorMsg(t('booking.form.errors.nameRequired'));
      return;
    }
    if (!isValidArmenianPhone(phone)) {
      setErrorMsg(t('booking.form.errors.phoneInvalid'));
      return;
    }
    if (cleanMessage.length < 3) {
      setErrorMsg(t('contactPage.form.messageRequired'));
      return;
    }

    const composedQuestion = cleanSubject
      ? `[${cleanName} · ${cleanSubject}] ${cleanMessage}`
      : `[${cleanName}] ${cleanMessage}`;

    const validated = validateInquiryInput({ phone, question: composedQuestion });
    if (!validated.ok) {
      setErrorMsg(t('booking.form.errors.submitFailed'));
      return;
    }

    setIsSubmitting(true);
    try {
      await apiRequest<{ ok: boolean }>('/api/v1/inquiries', {
        method: 'POST',
        body: validated.value,
      });
      setIsSent(true);
      setName('');
      setPhone('+374 ');
      setSubject('');
      setMessage('');
    } catch {
      setErrorMsg(t('booking.form.errors.submitFailed'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="contact" className="relative bg-white overflow-hidden">
      {/* Top Hero Banner with Atmospheric Background & Diagonal Cut */}
      <div className="relative h-[280px] sm:h-[330px] flex items-center justify-center overflow-hidden bg-[#0b2428]">
        {(media.heroClinic || media.aboutClinic) && (
          <img
            src={media.heroClinic || media.aboutClinic}
            srcSet={
              (media.heroClinic || media.aboutClinic) === DEFAULT_MEDIA_URLS.heroClinic
                ? `${HERO_CLINIC_SM} 704w, ${DEFAULT_MEDIA_URLS.heroClinic} 1128w`
                : undefined
            }
            sizes="100vw"
            alt=""
            aria-hidden="true"
            fetchpriority="high"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover object-center opacity-30 scale-105"
          />
        )}
        <div
          className="absolute inset-0 bg-gradient-to-br from-[#092024]/92 via-[#0c2d33]/85 to-[#018584]/78"
          aria-hidden="true"
        />

        <Container className="relative z-10 text-center pb-10 sm:pb-14">
          <Reveal>
            <h1 className="text-3xl sm:text-4xl lg:text-[44px] font-black tracking-tight text-white">
              {t('contactPage.title')}
            </h1>
            <p className="mt-3 text-xs sm:text-[15px] text-teal-50/90 font-medium leading-relaxed max-w-xl mx-auto">
              {t('contactPage.subtitle')}
            </p>
          </Reveal>
        </Container>

        {/* Subtle Diagonal Bottom Edge matching reference */}
        <svg
          viewBox="0 0 1440 70"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-0 right-0 h-9 sm:h-14 w-full text-white fill-current z-10"
        >
          <polygon points="0,70 1440,0 1440,70" />
        </svg>
      </div>

      {/* Floating Split Card overlapping the Hero */}
      <Container className="relative -mt-20 sm:-mt-28 z-20 pb-14 sm:pb-20">
        <Reveal>
          <div className="max-w-5xl mx-auto rounded-[24px] sm:rounded-[28px] bg-white shadow-[0_24px_64px_rgba(11,36,40,0.12)] border border-slate-100/90 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
            {/* Left Column: Get in touch + Contact Info + Social Media */}
            <div className="lg:col-span-5 bg-[#f5faf9] p-7 sm:p-10 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-slate-100">
              <div>
                <h2 className="text-2xl sm:text-[26px] font-black text-[#0c232c] tracking-tight">
                  {t('contactPage.getInTouchTitle')}
                </h2>
                <p className="mt-2.5 text-xs sm:text-[13.5px] text-slate-500 font-medium leading-relaxed">
                  {t('contactPage.getInTouchDesc')}
                </p>

                {/* Contact Info Items */}
                <div className="mt-7 space-y-5">
                  {/* Address */}
                  <div className="flex items-start gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#02B0AF] text-white shadow-[0_6px_16px_rgba(2,176,175,0.28)]">
                      <MapPin className="h-5 w-5 stroke-[2.2]" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-sm font-extrabold text-[#0c232c]">
                        {t('location.addressLabel')}
                      </h3>
                      <p className="mt-0.5 text-xs sm:text-[13px] text-slate-600 font-medium leading-snug">
                        {displayAddress}
                      </p>
                      <p className="mt-0.5 text-[11.5px] text-slate-600 font-medium">
                        {t('footer.hoursMon')} – {t('footer.hoursFri')}:{' '}
                        {settings.hoursWeekdays || t('footer.hoursWeekdayVal')}
                      </p>
                    </div>
                  </div>

                  {/* Email */}
                  <div className="flex items-start gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#02B0AF] text-white shadow-[0_6px_16px_rgba(2,176,175,0.28)]">
                      <Mail className="h-5 w-5 stroke-[2.2]" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-sm font-extrabold text-[#0c232c]">
                        {t('contactPage.emailLabel')}
                      </h3>
                      <div className="mt-0.5 flex items-center gap-2 flex-wrap">
                        <a
                          href={emailHref}
                          className="inline-flex items-center min-h-[28px] py-0.5 text-xs sm:text-[13px] text-slate-700 hover:text-[#007675] font-medium transition-colors break-all"
                        >
                          {displayEmail}
                        </a>
                        <button
                          type="button"
                          onClick={() => handleCopy(displayEmail, 'email')}
                          aria-label={t('contactPage.copy')}
                          className="inline-flex h-7 w-7 items-center justify-center rounded-md text-slate-500 hover:text-[#007675] transition-colors cursor-pointer"
                        >
                          {copiedField === 'email' ? (
                            <Check className="h-3.5 w-3.5 text-emerald-600 stroke-[2.5]" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Phone */}
                  <div className="flex items-start gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#02B0AF] text-white shadow-[0_6px_16px_rgba(2,176,175,0.28)]">
                      <Phone className="h-5 w-5 stroke-[2.2]" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-sm font-extrabold text-[#0c232c]">
                        {t('contactPage.phoneLabel')}
                      </h3>
                      <div className="mt-0.5 flex items-center gap-2 flex-wrap">
                        <a
                          href={phoneHref}
                          className="inline-flex items-center min-h-[28px] py-0.5 text-xs sm:text-[13px] text-slate-700 hover:text-[#007675] font-medium transition-colors"
                        >
                          {displayPhone}
                        </a>
                        <button
                          type="button"
                          onClick={() => handleCopy(displayPhone, 'phone')}
                          aria-label={t('contactPage.copy')}
                          className="inline-flex h-7 w-7 items-center justify-center rounded-md text-slate-500 hover:text-[#007675] transition-colors cursor-pointer"
                        >
                          {copiedField === 'phone' ? (
                            <Check className="h-3.5 w-3.5 text-emerald-600 stroke-[2.5]" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>
                      <div className="mt-2 flex items-center gap-3 text-[11.5px] font-bold">
                        <a
                          href={whatsappHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center min-h-[28px] py-0.5 gap-1 text-[#007675] hover:text-[#005e5d] transition-colors"
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                          <span>WhatsApp</span>
                        </a>
                        <span className="text-slate-400" aria-hidden="true">·</span>
                        <a
                          href={telegramHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center min-h-[28px] py-0.5 gap-1 text-[#007675] hover:text-[#005e5d] transition-colors"
                        >
                          <Send className="h-3.5 w-3.5" />
                          <span>Telegram</span>
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Divider + Social Media */}
              <div className="mt-8 pt-6 border-t border-slate-200/80">
                <h3 className="text-sm font-extrabold text-[#0c232c] mb-3.5">
                  {t('contactPage.socialsTitle')}
                </h3>
                <div className="flex flex-wrap items-center gap-2.5">
                  {SOCIAL_LINKS.map((social) => {
                    const Icon = social.icon;
                    return (
                      <a
                        key={social.id}
                        href={social.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={social.label}
                        title={social.label}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#02B0AF] text-white hover:bg-[#018584] hover:-translate-y-0.5 active:translate-y-0 transition-all shadow-[0_4px_12px_rgba(2,176,175,0.28)]"
                      >
                        <Icon className="h-4.5 w-4.5" />
                      </a>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right Column: Send us a message Form */}
            <div className="lg:col-span-7 bg-white p-7 sm:p-10 flex flex-col justify-between">
              <div>
                <h2 className="text-2xl sm:text-[26px] font-black text-[#0c232c] tracking-tight">
                  {t('contactPage.form.title')}
                </h2>

                {isSent ? (
                  <div className="mt-6 rounded-2xl border border-emerald-200/80 bg-emerald-50/70 p-6 sm:p-8 text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500 text-white shadow-sm">
                      <CheckCircle2 className="h-6 w-6 stroke-[2.2]" />
                    </div>
                    <h3 className="mt-4 text-lg font-black text-[#0c232c]">
                      {t('contactPage.form.successTitle')}
                    </h3>
                    <p className="mt-1.5 text-xs sm:text-sm text-slate-600 font-medium max-w-md mx-auto">
                      {t('contactPage.form.successMessage')}
                    </p>
                    <button
                      type="button"
                      onClick={() => setIsSent(false)}
                      className="mt-5 inline-flex items-center justify-center rounded-full bg-[#02B0AF] hover:bg-[#019897] px-6 py-2.5 text-xs sm:text-sm font-bold text-white transition-colors cursor-pointer"
                    >
                      {t('contactPage.form.sendAnother')}
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="contact-name"
                          className="block text-xs font-bold text-slate-700 mb-1.5"
                        >
                          {t('contactPage.form.nameLabel')}
                        </label>
                        <input
                          id="contact-name"
                          type="text"
                          value={name}
                          onChange={(e) => {
                            setName(e.target.value);
                            if (errorMsg) setErrorMsg('');
                          }}
                          placeholder={t('contactPage.form.namePlaceholder')}
                          required
                          className="w-full rounded-xl bg-[#f4f7f8] border border-transparent focus:border-[#02B0AF] focus:bg-white px-4 py-3 text-sm text-[#0c232c] placeholder:text-slate-400 transition-all outline-none"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="contact-phone"
                          className="block text-xs font-bold text-slate-700 mb-1.5"
                        >
                          {t('contactPage.form.phoneLabel')}
                        </label>
                        <input
                          id="contact-phone"
                          type="tel"
                          value={phone}
                          onChange={handlePhoneChange}
                          placeholder="+374 XX XXX XXX"
                          required
                          className="w-full rounded-xl bg-[#f4f7f8] border border-transparent focus:border-[#02B0AF] focus:bg-white px-4 py-3 text-sm text-[#0c232c] placeholder:text-slate-400 transition-all outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="contact-subject"
                        className="block text-xs font-bold text-slate-700 mb-1.5"
                      >
                        {t('contactPage.form.subjectLabel')}
                      </label>
                      <input
                        id="contact-subject"
                        type="text"
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        placeholder={t('contactPage.form.subjectPlaceholder')}
                        className="w-full rounded-xl bg-[#f4f7f8] border border-transparent focus:border-[#02B0AF] focus:bg-white px-4 py-3 text-sm text-[#0c232c] placeholder:text-slate-400 transition-all outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="contact-message"
                        className="block text-xs font-bold text-slate-700 mb-1.5"
                      >
                        {t('contactPage.form.messageLabel')}
                      </label>
                      <textarea
                        id="contact-message"
                        rows={4}
                        value={message}
                        onChange={(e) => {
                          setMessage(e.target.value);
                          if (errorMsg) setErrorMsg('');
                        }}
                        placeholder={t('contactPage.form.messagePlaceholder')}
                        required
                        className="w-full rounded-xl bg-[#f4f7f8] border border-transparent focus:border-[#02B0AF] focus:bg-white px-4 py-3 text-sm text-[#0c232c] placeholder:text-slate-400 transition-all outline-none resize-none"
                      />
                    </div>

                    {errorMsg && (
                      <p className="text-xs font-semibold text-rose-600">{errorMsg}</p>
                    )}

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#006e6d] via-[#007b7a] to-[#008281] hover:brightness-105 active:scale-[0.99] disabled:opacity-60 h-12 px-6 text-sm font-bold text-white shadow-[0_8px_24px_rgba(0,118,117,0.28)] transition-all cursor-pointer"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          <span>{t('booking.form.submitting')}</span>
                        </>
                      ) : (
                        <span>{t('contactPage.form.submit')}</span>
                      )}
                    </button>
                  </form>
                )}
              </div>

              {/* Subtle link to dedicated Booking page */}
              <div className="mt-6 pt-5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-slate-500 font-medium">
                  {t('contactPage.bookingPrompt')}
                </span>
                <button
                  type="button"
                  onClick={() => scrollToSection('booking')}
                  className="inline-flex items-center gap-1 min-h-[28px] py-0.5 font-extrabold text-[#007675] hover:text-[#005e5d] transition-colors cursor-pointer"
                >
                  <span>{t('contactPage.goToBooking')}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 stroke-[2.5]" />
                </button>
              </div>
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
