import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  CheckCircle2,
  Clock,
  MessageCircle,
  MessageCircleQuestion,
  Phone,
  SendHorizontal,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { Reveal } from '@/components/ui/Reveal';
import { apiRequest } from '@/lib/apiClient';
import { CLINIC_CONTACT } from '@/lib/constants';
import { formatArmenianPhone } from '@/lib/phoneMask';
import { validateInquiryInput } from '@/lib/validation';

export function FaqQuestionCard() {
  const { t } = useTranslation();

  const [questionText, setQuestionText] = useState('');
  const [phone, setPhone] = useState('+374 ');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSent, setIsSent] = useState(false);
  const [phoneError, setPhoneError] = useState('');

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatArmenianPhone(e.target.value);
    setPhone(formatted);
    if (phoneError) setPhoneError('');
  };

  const handleQuestionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validated = validateInquiryInput({ phone, question: questionText });
    if (!validated.ok) {
      if (validated.error === 'Invalid phone number') {
        setPhoneError(t('booking.form.errors.phoneInvalid'));
      }
      return;
    }

    setIsSubmitting(true);
    try {
      await apiRequest<{ ok: boolean }>('/api/v1/inquiries', {
        method: 'POST',
        body: validated.value,
      });
      setIsSent(true);
      setQuestionText('');
      setPhone('+374 ');
      setPhoneError('');
      setTimeout(() => {
        setIsSent(false);
      }, 6000);
    } catch {
      setPhoneError(t('booking.form.errors.submitFailed'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="lg:col-span-5">
      <Reveal delay={0.1}>
        <div className="relative rounded-3xl bg-white border border-teal-100/80 p-4.5 xs:p-6 sm:p-7 md:p-8 shadow-[0_16px_40px_-10px_rgba(2,176,175,0.14)] overflow-hidden">
          <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-[#019897] via-[#02B0AF] to-[#36bebe]" />

          <div
            className="pointer-events-none absolute -top-16 -right-16 h-44 w-44 rounded-full bg-[radial-gradient(circle_at_center,rgba(2,176,175,0.16)_0%,transparent_70%)]"
            aria-hidden="true"
          />

          <div className="flex flex-col items-center text-center">
            <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 border border-emerald-200/70 px-3 py-1 text-[11px] font-bold text-emerald-700 shadow-2xs">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
              </span>
              <span>{t('faq.specialistOnline')}</span>
            </div>

            <div className="relative my-3 xs:my-3.5 flex h-14 w-14 xs:h-16 xs:w-16 items-center justify-center rounded-2xl bg-gradient-to-tr from-[#019897] via-[#02B0AF] to-[#36bebe] text-white shadow-[0_8px_20px_rgba(2,176,175,0.35)]">
              <MessageCircleQuestion className="h-7 w-7 xs:h-8 xs:w-8 stroke-[2.2]" />
              <div className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-amber-400 text-white shadow-2xs">
                <Sparkles className="h-3 w-3 fill-current" />
              </div>
            </div>

            <h3 className="text-lg xs:text-xl sm:text-2xl font-black text-[#112327] tracking-tight">
              {t('faq.anyQuestionTitle')}
            </h3>

            <p className="mt-1.5 text-xs sm:text-[13px] text-gray-500 leading-relaxed max-w-sm">
              {t('faq.anyQuestionSubtitle')}
            </p>
          </div>

          <form onSubmit={handleQuestionSubmit} className="mt-4 xs:mt-5 space-y-3">
            <div>
              <label className="block text-[11px] font-bold text-gray-600 mb-1 uppercase tracking-wide">
                {t('faq.phoneLabel')}
              </label>
              <div className="relative flex items-center rounded-xl border border-gray-200 bg-[#fbfdfd] px-3 py-2 xs:px-3.5 xs:py-2.5 shadow-2xs focus-within:border-[#02B0AF] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#02B0AF]/20 transition-all">
                <Phone className="h-4 w-4 text-gray-400 mr-2 shrink-0" />
                <input
                  type="tel"
                  value={phone}
                  onChange={handlePhoneChange}
                  placeholder={t('faq.phonePlaceholder')}
                  className="w-full bg-transparent text-xs sm:text-sm text-[#112327] placeholder:text-gray-400 focus:outline-none font-medium"
                />
              </div>
              {phoneError && (
                <p className="mt-1 text-[11px] font-medium text-rose-500">{phoneError}</p>
              )}
            </div>

            <div>
              <label className="block text-[11px] font-bold text-gray-600 mb-1 uppercase tracking-wide">
                {t('faq.inputLabel')}
              </label>
              <div className="relative flex items-center rounded-xl border border-gray-200 bg-[#fbfdfd] px-3 py-2 xs:px-3.5 xs:py-2.5 shadow-2xs focus-within:border-[#02B0AF] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#02B0AF]/20 transition-all">
                <input
                  type="text"
                  value={questionText}
                  onChange={(e) => setQuestionText(e.target.value)}
                  placeholder={t('faq.inputPlaceholder')}
                  className="w-full bg-transparent text-xs sm:text-sm text-[#112327] placeholder:text-gray-400 focus:outline-none pr-6"
                />
                {questionText && (
                  <button
                    type="button"
                    onClick={() => setQuestionText('')}
                    className="absolute right-3 text-gray-400 hover:text-gray-600 transition-colors cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>

            {isSent && (
              <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200/60 py-2.5 px-3 rounded-xl animate-fadeIn">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                <span>{t('faq.sentSuccess')}</span>
              </div>
            )}

            <div className="pt-1">
              <button
                type="submit"
                disabled={!questionText.trim() || isSubmitting}
                className="group w-full inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#019897] via-[#02B0AF] to-[#00c5c3] hover:brightness-105 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none text-white font-bold text-xs sm:text-sm py-3 px-6 shadow-[0_6px_20px_rgba(2,176,175,0.38)] hover:shadow-[0_10px_28px_rgba(2,176,175,0.52)] transition-all duration-200 cursor-pointer focus-visible:outline-none border border-teal-300/30"
              >
                <span>{isSubmitting ? '...' : t('faq.sendButton')}</span>
                <SendHorizontal className="h-4 w-4 stroke-[2.2] transition-transform duration-200 group-hover:translate-x-1" />
              </button>
            </div>
          </form>

          <div className="relative my-4 xs:my-5 flex items-center justify-center">
            <div className="w-full border-t border-slate-200/80" />
            <span className="absolute bg-white px-2.5 text-[10.5px] xs:text-[11px] font-semibold text-gray-400 uppercase tracking-wider">
              {t('faq.orDirect')}
            </span>
          </div>

          <div className="grid grid-cols-1 xs:grid-cols-2 gap-2 xs:gap-2.5">
            <a
              href={CLINIC_CONTACT.phoneHref}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200/90 bg-slate-50/70 hover:bg-[#eaf8f7] hover:border-[#02B0AF]/40 hover:text-[#02B0AF] py-2 px-2.5 xs:px-3 text-xs font-bold text-slate-700 transition-all shadow-2xs"
            >
              <Phone className="h-3.5 w-3.5 text-[#02B0AF]" />
              <span>{t('faq.callNow')}</span>
            </a>

            <a
              href={`https://wa.me/37455123456?text=${encodeURIComponent(t('faq.whatsappPrefill'))}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-1.5 rounded-xl border border-emerald-200/80 bg-emerald-50/60 hover:bg-emerald-100/60 hover:border-emerald-300 py-2 px-2.5 xs:px-3 text-xs font-bold text-emerald-800 transition-all shadow-2xs"
            >
              <MessageCircle className="h-3.5 w-3.5 text-emerald-600" />
              <span>{t('faq.whatsapp')}</span>
            </a>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-around flex-wrap gap-2 text-[10.5px] font-medium text-gray-500">
            <div className="flex items-center gap-1">
              <Clock className="h-3 w-3 text-[#02B0AF]" />
              <span>{t('faq.fastReply')}</span>
            </div>
            <div className="h-3 w-px bg-slate-200 hidden xs:block" />
            <div className="flex items-center gap-1">
              <ShieldCheck className="h-3 w-3 text-[#02B0AF]" />
              <span>{t('faq.confidential')}</span>
            </div>
          </div>
        </div>
      </Reveal>
    </div>
  );
}
