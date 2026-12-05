import { useTranslation } from 'react-i18next';
import {
  Stethoscope,
  HeartHandshake,
  UserCheck,
  ShieldCheck,
  Clock,
  ArrowRight,
  Award,
  CheckCircle2,
} from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { Reveal } from '@/components/ui/Reveal';
import { SectionTitle } from '@/components/ui/SectionTitle';
import { useScrollToSection } from '@/hooks/useScrollToSection';
import { usePublicSite } from '@/context/PublicSiteContext';

export function Specialist() {
  const { t, i18n } = useTranslation();
  const { settings, media } = usePublicSite();
  const isHy = i18n.language === 'hy';
  const scrollToSection = useScrollToSection();

  return (
    <section id="about" className="py-16 sm:py-24 bg-[#f3f9f8] border-y border-[#e2f0ee] overflow-hidden">
      <Container>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
          {/* Left Column: Heading, Subtitle, 3 Features & CTA (each item rises individually with scroll) */}
          <div className="lg:col-span-6 xl:col-span-6">
            <div>
              {/* Eyebrow Tag + Main Heading + Subtitle */}
              <Reveal yOffset={42}>
                <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#02B0AF]">
                  <Stethoscope className="h-4 w-4 stroke-[2.3]" />
                  <span>{isHy ? settings.aboutTag : t('specialist.tag')}</span>
                </div>

                <SectionTitle
                  text={isHy ? settings.aboutTitle : t('specialist.title')}
                  className="mt-3"
                />

                <p className="mt-3.5 text-xs sm:text-[14px] text-gray-600 font-medium leading-relaxed max-w-lg">
                  {isHy ? settings.specialistSubtitle : t('specialist.subtitle')}
                </p>
              </Reveal>

              {/* 3 Structured Items (individual scroll-driven rows) */}
              <div className="mt-7 sm:mt-9 space-y-5 sm:space-y-6">
                {/* Item 1: Patient-Centered Care */}
                <Reveal yOffset={40} delay={0.04}>
                  <div className="flex items-start gap-3 sm:gap-4">
                    <div className="flex h-11 w-11 xs:h-12 xs:w-12 sm:h-13 sm:w-13 shrink-0 items-center justify-center rounded-2xl bg-[#e6f7f5] text-[#02B0AF] shadow-2xs">
                      <HeartHandshake className="h-5 w-5 sm:h-6 sm:w-6 stroke-[2]" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-sm sm:text-base font-bold text-[#112327]">
                        {isHy ? settings.aboutFeat1Title : t('specialist.feat1Title')}
                      </h3>
                      <p className="mt-1 text-xs sm:text-[13px] text-gray-500 font-medium leading-relaxed">
                        {isHy ? settings.aboutFeat1Desc : t('specialist.feat1Desc')}
                      </p>
                    </div>
                  </div>
                </Reveal>

                {/* Item 2: Specialist Doctors */}
                <Reveal yOffset={40} delay={0.08}>
                  <div className="flex items-start gap-3 sm:gap-4">
                    <div className="flex h-11 w-11 xs:h-12 xs:w-12 sm:h-13 sm:w-13 shrink-0 items-center justify-center rounded-2xl bg-[#e6f7f5] text-[#02B0AF] shadow-2xs">
                      <UserCheck className="h-5 w-5 sm:h-6 sm:w-6 stroke-[2]" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-sm sm:text-base font-bold text-[#112327]">
                        {isHy ? settings.aboutFeat2Title : t('specialist.feat2Title')}
                      </h3>
                      <p className="mt-1 text-xs sm:text-[13px] text-gray-500 font-medium leading-relaxed">
                        {isHy ? settings.aboutFeat2Desc : t('specialist.feat2Desc')}
                      </p>
                    </div>
                  </div>
                </Reveal>

                {/* Item 3: Comprehensive & Safe Care */}
                <Reveal yOffset={40} delay={0.12}>
                  <div className="flex items-start gap-3 sm:gap-4">
                    <div className="flex h-11 w-11 xs:h-12 xs:w-12 sm:h-13 sm:w-13 shrink-0 items-center justify-center rounded-2xl bg-[#e6f7f5] text-[#02B0AF] shadow-2xs">
                      <ShieldCheck className="h-5 w-5 sm:h-6 sm:w-6 stroke-[2]" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-sm sm:text-base font-bold text-[#112327]">
                        {isHy ? settings.aboutFeat3Title : t('specialist.feat3Title')}
                      </h3>
                      <p className="mt-1 text-xs sm:text-[13px] text-gray-500 font-medium leading-relaxed">
                        {isHy ? settings.aboutFeat3Desc : t('specialist.feat3Desc')}
                      </p>
                    </div>
                  </div>
                </Reveal>
              </div>

              {/* Lead Specialist Credential Card */}
              <Reveal yOffset={44} delay={0.06}>
                <div className="mt-7 rounded-2xl border border-teal-100 bg-[#f4fbfa] p-4 sm:p-5">
                  <div className="flex items-center gap-3.5">
                    <img
                      src={media.specialist}
                      alt={settings.specialistName || t('specialist.photoAlt')}
                      width={64}
                      height={64}
                      className="h-14 w-14 xs:h-16 xs:w-16 shrink-0 rounded-2xl object-cover object-top border-2 border-white shadow-sm"
                      loading="lazy"
                      decoding="async"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#02B0AF]/15 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#008587]">
                          <Award className="h-3 w-3" />
                          {t('specialist.leadTag')}
                        </span>
                        <span className="inline-block rounded-full bg-white border border-teal-100 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                          {isHy ? settings.specialistExpBadge : t('specialist.expBadge')}
                        </span>
                      </div>
                      <h3 className="mt-1 text-base sm:text-lg font-black text-[#112327] leading-tight">
                        {isHy ? settings.specialistName : t('specialist.name')}
                      </h3>
                      <p className="text-[11.5px] sm:text-xs font-semibold text-gray-500">
                        {isHy ? settings.specialistRole : t('specialist.role')}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3.5 pt-3 border-t border-teal-100/80 grid grid-cols-1 gap-1.5">
                    {[
                      isHy ? settings.specialistCred1 : t('specialist.credentials1'),
                      isHy ? settings.specialistCred2 : t('specialist.credentials2'),
                      isHy ? settings.specialistCred3 : t('specialist.credentials3'),
                    ].map((cred, idx) => (
                      <div key={idx} className="flex items-center gap-2 text-xs text-slate-700 font-medium">
                        <CheckCircle2 className="h-3.5 w-3.5 text-[#02B0AF] shrink-0" />
                        <span className="min-w-0 break-words">{cred}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </Reveal>

              {/* Bottom CTA Button */}
              <Reveal yOffset={36} delay={0.08}>
                <div className="mt-7">
                  <button
                    type="button"
                    onClick={() => scrollToSection('booking')}
                    className="group w-full xs:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#019897] via-[#02B0AF] to-[#00c5c3] hover:brightness-105 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] text-white font-bold text-xs sm:text-sm px-7 sm:px-9 py-3.5 sm:py-4 transition-all duration-200 shadow-[0_6px_20px_rgba(2,176,175,0.38)] hover:shadow-[0_10px_28px_rgba(2,176,175,0.52)] cursor-pointer focus-visible:outline-none border border-teal-300/30"
                  >
                    <span>{t('specialist.cta')}</span>
                    <ArrowRight className="h-4 w-4 stroke-[2.3] transition-transform duration-200 group-hover:translate-x-1" />
                  </button>
                </div>
              </Reveal>
            </div>
          </div>

          {/* Right Column: Layered Multi-Photo Composition */}
          <div className="lg:col-span-6 xl:col-span-6 flex justify-center lg:justify-end">
            <Reveal delay={0.14} className="w-full max-w-[480px]">
              <div className="relative sm:pb-8 sm:pr-2">
                {/* 1. Main Background Clinic Session Photo */}
                <div className="relative rounded-[26px] sm:rounded-[36px] overflow-hidden shadow-xl aspect-[4/4.3] sm:aspect-[4/4.8] w-full bg-gray-100 border border-gray-100">
                  <img
                    src={media.aboutClinic}
                    alt="KINEZO Clinic Session"
                    width={480}
                    height={576}
                    className="h-full w-full object-cover"
                    loading="lazy"
                    decoding="async"
                  />
                  {/* Subtle soft gradient */}
                  <div
                    className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent pointer-events-none"
                    aria-hidden="true"
                  />
                </div>

                {/* 2. Overlapping Top-Left Secondary Card (hidden on <sm to prevent 300px collision) */}
                <div className="hidden sm:block absolute -left-8 top-8 w-[200px] lg:w-[210px] rounded-[24px] overflow-hidden border-4 border-white shadow-2xl z-20 bg-white">
                  <div className="aspect-[4/3.8] w-full overflow-hidden">
                    <img
                      src={media.aboutConsult}
                      alt="Specialist Online Consultation"
                      width={210}
                      height={200}
                      className="h-full w-full object-cover"
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                  <div className="bg-[#112327] py-2 px-2 text-center text-[11px] font-bold text-white uppercase tracking-wider truncate">
                    {isHy ? settings.aboutVideoBadge : t('specialist.badgeVideo')}
                  </div>
                </div>

                {/* 3. Opening Hours Card (clean block below photo on mobile, floating card on sm+) */}
                <div className="mt-4 sm:mt-0 sm:absolute sm:-bottom-4 sm:right-4 w-full sm:w-[250px] rounded-[20px] sm:rounded-[24px] bg-[#02B0AF] text-white p-4 sm:p-5.5 shadow-[0_12px_36px_rgba(2,176,175,0.28)] z-30 border border-white/20 relative">
                  {/* Floating Clock Icon */}
                  <div className="absolute -top-3 -right-1 xs:-top-3.5 xs:-right-2 h-7 w-7 xs:h-9 xs:w-9 sm:h-10 sm:w-10 rounded-full bg-[#112327] text-white flex items-center justify-center border-2 border-white shadow-md">
                    <Clock className="h-3.5 w-3.5 xs:h-4 xs:w-4 sm:h-5 sm:w-5" />
                  </div>

                  <h4 className="text-xs sm:text-sm font-black tracking-wide text-white">
                    {t('specialist.openingHours')}
                  </h4>

                  <div className="mt-3 space-y-1.5 text-[11px] sm:text-xs">
                    <div className="flex items-center justify-between py-0.5 border-b border-white/15">
                      <span className="text-teal-50">{t('specialist.hoursWeekdays')}</span>
                      <span className="font-bold text-white">
                        {settings.hoursWeekdays || t('footer.hoursWeekdayVal')}
                      </span>
                    </div>
                    <div className="flex items-center justify-between py-0.5 border-b border-white/15">
                      <span className="text-teal-50">{t('specialist.hoursSat')}</span>
                      <span className="font-bold text-teal-100">
                        {settings.hoursSaturday || t('footer.hoursSatVal')}
                      </span>
                    </div>
                    <div className="flex items-center justify-between py-0.5">
                      <span className="text-teal-50">{t('specialist.hoursSun')}</span>
                      <span className="font-bold text-teal-200/90">
                        {isHy ? settings.hoursSunday || t('footer.hoursClosed') : t('footer.hoursClosed')}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </Container>
    </section>
  );
}
