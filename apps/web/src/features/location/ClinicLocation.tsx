import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  MapPin,
  Navigation,
  Phone,
  Copy,
  Check,
  TrainFront,
  Car,
  CalendarCheck2,
  ClipboardCheck,
  CheckCircle2,
} from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { Reveal } from '@/components/ui/Reveal';
import { SectionTitle } from '@/components/ui/SectionTitle';
import { CLINIC_CONTACT } from '@/lib/constants';
import { usePublicSite } from '@/context/PublicSiteContext';
import { cn } from '@/lib/cn';

function isClinicCurrentlyOpen(): boolean {
  try {
    const now = new Date();
    // Convert to Yerevan time (UTC+4)
    const utcMs = now.getTime() + now.getTimezoneOffset() * 60000;
    const yerevan = new Date(utcMs + 4 * 3600000);
    const day = yerevan.getDay(); // 0 = Sun, 6 = Sat
    const hour = yerevan.getHours();

    if (day === 0) return false;
    if (day === 6) return hour >= 10 && hour < 18;
    return hour >= 9 && hour < 20;
  } catch {
    return true;
  }
}

export function ClinicLocation() {
  const { t } = useTranslation();
  const { settings } = usePublicSite();
  const [copied, setCopied] = useState(false);

  const isOpenNow = useMemo(() => isClinicCurrentlyOpen(), []);
  const addressText = t('footer.address');
  const phoneDisplay = settings.phoneDisplay || CLINIC_CONTACT.phoneDisplay;

  const handleCopyAddress = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(addressText);
      } else {
        const ta = document.createElement('textarea');
        ta.value = addressText;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const landmarks = [
    {
      id: 'metro',
      icon: TrainFront,
      title: t('location.landmark1Title'),
      desc: t('location.landmark1Desc'),
    },
    {
      id: 'parking',
      icon: Car,
      title: t('location.landmark2Title'),
      desc: t('location.landmark2Desc'),
    },
    {
      id: 'queue',
      icon: CalendarCheck2,
      title: t('location.landmark3Title'),
      desc: t('location.landmark3Desc'),
    },
  ];

  return (
    <section
      id="location"
      className="relative bg-white py-14 sm:py-22 border-t border-gray-100 scroll-mt-16 overflow-hidden"
    >
      <Container>
        {/* Header */}
        <Reveal>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8 sm:mb-12">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[#02B0AF]/10 px-3.5 py-1 text-[10.5px] xs:text-[11px] font-extrabold uppercase tracking-wider text-[#008587] mb-3">
                <MapPin className="h-3.5 w-3.5 shrink-0" />
                <span>{t('location.tag')}</span>
              </div>

              <SectionTitle text={t('location.title')} />

              <p className="mt-2.5 text-xs sm:text-[14px] text-gray-500 font-medium leading-relaxed">
                {t('location.subtitle')}
              </p>
            </div>

            {/* Live Open/Closed Pill */}
            <div className="self-start md:self-end shrink-0">
              <div
                className={cn(
                  'inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-bold shadow-2xs',
                  isOpenNow
                    ? 'bg-emerald-50 border-emerald-200/80 text-emerald-700'
                    : 'bg-slate-50 border-slate-200 text-slate-600'
                )}
              >
                <span className="relative flex h-2 w-2">
                  {isOpenNow && (
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  )}
                  <span
                    className={cn(
                      'relative inline-flex rounded-full h-2 w-2',
                      isOpenNow ? 'bg-emerald-500' : 'bg-slate-400'
                    )}
                  />
                </span>
                <span>{isOpenNow ? t('location.openNow') : t('location.closedNow')}</span>
                <span className="text-[11px] font-semibold opacity-75 hidden xs:inline">
                  · {t('footer.hoursWeekdayVal')}
                </span>
              </div>
            </div>
          </div>
        </Reveal>

        {/* Main Bento Split Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-7 items-stretch">
          {/* Left: Interactive Map Card */}
          <div className="lg:col-span-7 flex flex-col">
            <Reveal className="flex-1 flex flex-col">
              <div className="flex-1 flex flex-col rounded-[24px] xs:rounded-[28px] sm:rounded-[32px] overflow-hidden border border-slate-200/85 bg-[#f4faf9] shadow-[0_12px_36px_rgba(12,35,44,0.06)]">
                {/* Map Top Info Bar */}
                <div className="bg-white px-4 xs:px-5 py-3.5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#02B0AF]/10 text-[#02B0AF]">
                      <MapPin className="h-4.5 w-4.5 stroke-[2.2]" />
                    </div>
                    <div className="min-w-0">
                      <span className="block text-[10px] font-bold uppercase tracking-wider text-gray-400">
                        {t('location.addressLabel')}
                      </span>
                      <span className="block text-xs xs:text-[13.5px] font-extrabold text-[#0c232c] truncate">
                        {addressText}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleCopyAddress}
                    className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 hover:border-[#02B0AF] hover:text-[#02B0AF] px-3 py-1.5 text-[11px] font-bold text-slate-700 transition-colors cursor-pointer shrink-0"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-600 stroke-[2.5]" />
                        <span className="text-emerald-700">{t('location.copiedAddress')}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>{t('location.copyAddress')}</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Embedded Interactive Map */}
                <div className="relative flex-1 min-h-[260px] xs:min-h-[300px] sm:min-h-[360px] w-full bg-slate-100">
                  <iframe
                    title="KINEZO Clinic — Abovyan 12, Yerevan"
                    src="https://maps.google.com/maps?q=Abovyan%2012,%20Yerevan,%20Armenia&t=&z=16&ie=UTF8&iwloc=&output=embed"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    className="absolute inset-0 h-full w-full border-0"
                    allowFullScreen
                  />
                </div>

                {/* Map Bottom Action Bar */}
                <div className="bg-[#0b2428] text-white px-4 xs:px-5 py-3.5 flex flex-col xs:flex-row items-stretch xs:items-center justify-between gap-2.5">
                  <a
                    href={CLINIC_CONTACT.mapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#019897] via-[#02B0AF] to-[#00c5c3] hover:brightness-110 px-5 py-2.5 text-xs font-bold text-white shadow-sm transition-all"
                  >
                    <Navigation className="h-3.5 w-3.5 stroke-[2.3]" />
                    <span>{t('location.openMaps')}</span>
                  </a>

                  <a
                    href={CLINIC_CONTACT.phoneHref}
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 px-4 py-2.5 text-xs font-bold text-white transition-colors"
                  >
                    <Phone className="h-3.5 w-3.5 text-[#5de6e3]" />
                    <span>{phoneDisplay}</span>
                  </a>
                </div>
              </div>
            </Reveal>
          </div>

          {/* Right: Arrival Landmarks + First Visit Checklist */}
          <div className="lg:col-span-5 flex flex-col gap-4 sm:gap-5 justify-between">
            {/* 3 Practical Arrival Cards */}
            <Reveal delay={0.08}>
              <div className="space-y-3">
                {landmarks.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.id}
                      className="flex items-start gap-3.5 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs hover:border-[#02B0AF]/40 transition-colors"
                    >
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#eaf8f7] text-[#02B0AF]">
                        <Icon className="h-5 w-5 stroke-[2]" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-xs sm:text-sm font-black text-[#0c232c]">
                          {item.title}
                        </h3>
                        <p className="mt-0.5 text-xs text-gray-500 font-medium leading-relaxed">
                          {item.desc}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Reveal>

            {/* First Visit Preparation Card */}
            <Reveal delay={0.15} className="flex-1 flex flex-col">
              <div className="flex-1 rounded-[24px] bg-gradient-to-br from-[#eef9f8] to-[#f7fcfc] border border-teal-100 p-4.5 xs:p-5 sm:p-6 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2.5 mb-3.5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#02B0AF] text-white shadow-xs">
                      <ClipboardCheck className="h-4.5 w-4.5 stroke-[2.2]" />
                    </div>
                    <h3 className="text-sm sm:text-base font-black text-[#0c232c] leading-tight">
                      {t('location.prepTitle')}
                    </h3>
                  </div>

                  <ul className="space-y-2.5">
                    {(['prep1', 'prep2', 'prep3'] as const).map((key) => (
                      <li
                        key={key}
                        className="flex items-start gap-2.5 text-xs sm:text-[13px] text-slate-700 font-medium leading-snug"
                      >
                        <CheckCircle2 className="h-4 w-4 text-[#02B0AF] shrink-0 mt-0.5" />
                        <span className="min-w-0 break-words">{t(`location.${key}`)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </Container>
    </section>
  );
}
