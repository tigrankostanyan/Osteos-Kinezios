import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { User, Phone, Mail, Check, ArrowUpRight } from 'lucide-react';
import { Reveal } from '@/components/ui/Reveal';
import { useNotification } from '@/context/NotificationContext';
import { usePublicSite } from '@/context/PublicSiteContext';
import { BookingSuccessView } from './BookingSuccessView';
import { CustomSelect } from '@/components/ui/CustomSelect';
import { CustomDatePicker } from '@/components/ui/CustomDatePicker';
import { CustomTimePicker } from '@/components/ui/CustomTimePicker';
import { formatArmenianPhone, isValidArmenianPhone } from '@/lib/phoneMask';
import { subscribeBookingPrefill } from '@/lib/bookingPrefill';
import { submitBooking, sanitizeText } from '@/features/booking/submitBooking';
import { cn } from '@/lib/cn';

export function BookingFormCard() {
  const { t, i18n } = useTranslation();
  const notify = useNotification();
  const { services, ensureServices } = usePublicSite();

  useEffect(() => {
    ensureServices();
  }, [ensureServices]);
  const isHy = i18n.language === 'hy';

  const [service, setService] = useState('kinesitherapy');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [notes, setNotes] = useState('');
  const [consent, setConsent] = useState(true);
  const [honeypot, setHoneypot] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    return subscribeBookingPrefill((payload) => {
      if (payload.service) {
        setService(payload.service);
      }
      if (payload.notes) {
        setNotes(payload.notes);
      }
      setIsSuccess(false);
    });
  }, []);

  const serviceOptions = useMemo(() => {
    const defaults = [
      { value: 'kinesitherapy', label: t('appointment.form.service1') },
      { value: 'spine', label: t('appointment.form.service2') },
      { value: 'massage', label: t('appointment.form.service3') },
      { value: 'posture', label: t('appointment.form.service4') },
      { value: 'initial', label: t('appointment.form.service5') },
    ];
    if (!services.length) return defaults;
    const defaultIds = new Set(defaults.map((d) => d.value));
    const fromDb = services
      .filter((s) => s.active !== false)
      .map((s) => ({
        value: s.id,
        label: isHy ? s.title : defaults.find((d) => d.value === s.id)?.label || s.title,
      }));
    const missingDefaults = defaults.filter(
      (d) => !fromDb.some((item) => item.value === d.value) && defaultIds.has(d.value),
    );
    return [...fromDb, ...missingDefaults];
  }, [services, isHy, t]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const cleanName = sanitizeText(name, 80);
    const cleanEmail = sanitizeText(email, 120);
    const cleanNotes = sanitizeText(notes, 300);

    if (cleanName.length < 2) {
      notify.warning(t('booking.form.errors.nameRequired'));
      return;
    }
    if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail)) {
      notify.warning(t('booking.form.errors.emailInvalid'));
      return;
    }
    if (!isValidArmenianPhone(phone)) {
      notify.warning(t('booking.form.errors.phoneInvalid'));
      return;
    }
    if (!consent) {
      notify.warning(t('booking.form.errors.consentRequired'));
      return;
    }

    setIsSubmitting(true);
    try {
      await submitBooking({
        service,
        name: cleanName,
        email: cleanEmail || undefined,
        phone,
        visitType: 'clinic',
        date: date || undefined,
        time: time || undefined,
        notes: cleanNotes || undefined,
        consent,
        honeypot,
      });
      setIsSuccess(true);
      notify.success(t('appointment.form.successTitle'));
    } catch (err) {
      notify.error(err, { fallback: t('booking.form.errors.submitFailed') });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setService('kinesitherapy');
    setName('');
    setEmail('');
    setPhone('');
    setDate('');
    setTime('');
    setNotes('');
    setConsent(true);
    setHoneypot('');
    setIsSuccess(false);
  };

  return (
    <div className="order-1 lg:order-2 lg:col-span-5 xl:col-span-5 lg:-mt-52 xl:-mt-64 relative z-30">
      <Reveal delay={0.18}>
        <div className="rounded-[24px] xs:rounded-[30px] sm:rounded-[34px] bg-white p-4 xs:p-6 sm:p-9 shadow-[0_20px_50px_rgba(2,176,175,0.18)] border border-gray-100/90 relative">
          {isSuccess ? (
            <BookingSuccessView onReset={handleReset} />
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
              <div className="text-center pb-2">
                <span className="text-[11px] font-extrabold uppercase tracking-widest text-[#007675]">
                  {t('appointment.form.tag')}
                </span>
                <h3 className="mt-1 text-2xl sm:text-[26px] font-black text-[#112327] tracking-tight">
                  {t('appointment.form.title')}
                </h3>
                <p className="mt-1.5 text-xs text-gray-500 font-medium leading-relaxed">
                  {t('appointment.form.subtitle')}
                </p>
              </div>

              <div className="sr-only" aria-hidden="true">
                <input
                  type="text"
                  name="website"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-[11.5px] font-bold text-slate-700 mb-1.5 ml-0.5">
                  {t('appointment.form.serviceLabel')}
                </label>
                <CustomSelect
                  value={service}
                  onChange={setService}
                  options={serviceOptions}
                  placeholder={t('appointment.form.servicePlaceholder')}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11.5px] font-bold text-slate-700 mb-1.5 ml-0.5">
                    {t('appointment.form.nameLabel')}
                  </label>
                  <div className="relative">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
                      <User className="h-4 w-4" />
                    </div>
                    <input
                      type="text"
                      maxLength={80}
                      autoComplete="name"
                      value={name}
                      onChange={(e) => setName(e.target.value.slice(0, 80))}
                      placeholder={t('appointment.form.namePlaceholder')}
                      className="w-full h-11 rounded-xl bg-gray-50/90 pl-9 pr-3 text-xs sm:text-[13px] text-gray-800 border border-gray-200/80 focus:border-[#02B0AF] focus:bg-white focus:outline-none transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11.5px] font-bold text-slate-700 mb-1.5 ml-0.5">
                    {t('appointment.form.phoneLabel')}
                  </label>
                  <div className="relative">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
                      <Phone className="h-4 w-4" />
                    </div>
                    <input
                      type="tel"
                      inputMode="tel"
                      maxLength={18}
                      autoComplete="tel"
                      value={phone}
                      onChange={(e) => setPhone(formatArmenianPhone(e.target.value))}
                      placeholder="+374 98 123 456"
                      className="w-full h-11 rounded-xl bg-gray-50/90 pl-9 pr-3 text-xs sm:text-[13px] text-gray-800 border border-gray-200/80 focus:border-[#02B0AF] focus:bg-white focus:outline-none transition-colors"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-[11.5px] font-bold text-slate-700 mb-1.5 ml-0.5">
                  {t('appointment.form.emailLabel')}
                </label>
                <div className="relative">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
                    <Mail className="h-4 w-4" />
                  </div>
                  <input
                    type="email"
                    maxLength={120}
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value.slice(0, 120))}
                    placeholder={t('appointment.form.emailPlaceholder')}
                    className="w-full h-11 rounded-xl bg-gray-50/90 pl-9 pr-3 text-xs sm:text-[13px] text-gray-800 border border-gray-200/80 focus:border-[#02B0AF] focus:bg-white focus:outline-none transition-colors"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11.5px] font-bold text-slate-700 mb-1.5 ml-0.5">
                    {t('appointment.form.dateLabel')}
                  </label>
                  <CustomDatePicker
                    value={date}
                    onChange={setDate}
                    placeholder={t('appointment.form.datePlaceholder')}
                    placement="auto"
                  />
                </div>

                <div>
                  <label className="block text-[11.5px] font-bold text-slate-700 mb-1.5 ml-0.5">
                    {t('appointment.form.timeLabel')}
                  </label>
                  <CustomTimePicker
                    value={time}
                    onChange={setTime}
                    placeholder={t('appointment.form.timePlaceholder')}
                    placement="auto"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11.5px] font-bold text-slate-700 mb-1.5 ml-0.5">
                  {t('appointment.form.notesLabel')}
                </label>
                <input
                  type="text"
                  maxLength={300}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value.slice(0, 300))}
                  placeholder={t('appointment.form.notesPlaceholder')}
                  className="w-full h-11 rounded-xl bg-gray-50/90 px-4 text-xs sm:text-[13px] text-gray-800 border border-gray-200/80 focus:border-[#02B0AF] focus:bg-white focus:outline-none transition-colors"
                />
              </div>

              <div className="pt-1">
                <label
                  htmlFor="consent-check"
                  className="group flex items-start gap-2.5 cursor-pointer select-none"
                >
                  <div className="relative flex items-center justify-center mt-0.5 shrink-0">
                    <input
                      id="consent-check"
                      type="checkbox"
                      checked={consent}
                      onChange={(e) => setConsent(e.target.checked)}
                      className="sr-only"
                    />
                    <div
                      className={cn(
                        'flex h-4.5 w-4.5 items-center justify-center rounded-md border transition-all duration-200',
                        consent
                          ? 'bg-[#02B0AF] border-[#02B0AF] shadow-xs text-white'
                          : 'bg-white border-gray-300 group-hover:border-[#02B0AF]/60',
                      )}
                    >
                      {consent && <Check className="h-3 w-3 stroke-[3.2] text-white" />}
                    </div>
                  </div>
                  <span className="text-[11px] xs:text-[11.5px] text-gray-500 group-hover:text-gray-700 transition-colors leading-snug">
                    {t('appointment.form.consent')}
                  </span>
                </label>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="group w-full inline-flex items-center justify-center gap-2 py-3.5 sm:py-4 px-8 rounded-full bg-gradient-to-r from-[#006e6d] via-[#007b7a] to-[#008281] hover:brightness-105 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] text-white font-bold text-sm sm:text-base tracking-wide transition-all duration-200 shadow-[0_6px_22px_rgba(0,118,117,0.4)] hover:shadow-[0_10px_28px_rgba(0,118,117,0.52)] cursor-pointer disabled:opacity-60 disabled:pointer-events-none focus-visible:outline-none border border-teal-300/30"
                >
                  <span>
                    {isSubmitting ? t('appointment.form.submitting') : t('appointment.form.submit')}
                  </span>
                  <ArrowUpRight className="h-4.5 w-4.5 stroke-[2.3] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </button>
              </div>
            </form>
          )}
        </div>
      </Reveal>
    </div>
  );
}
