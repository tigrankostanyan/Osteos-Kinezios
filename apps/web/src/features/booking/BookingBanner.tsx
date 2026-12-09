import { useTranslation } from 'react-i18next';
import { Container } from '@/components/ui/Container';
import { Reveal } from '@/components/ui/Reveal';
import { SectionTitle } from '@/components/ui/SectionTitle';

export function BookingBanner() {
  const { t } = useTranslation();

  return (
    <div className="relative overflow-hidden bg-[#071113] text-white pt-12 sm:pt-16 pb-24 sm:pb-28 lg:pb-32 border-b border-white/[0.08]">
      {/* Subtle Diffused Center + Side Brand Teal Ambient Glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-[480px] w-[820px] max-w-[94vw] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(2,176,175,0.16)_0%,rgba(2,176,175,0.06)_46%,transparent_74%)]"
      />
      <div
        className="pointer-events-none absolute -left-24 -top-20 h-96 w-96 rounded-full bg-[radial-gradient(circle_at_center,rgba(2,176,175,0.14)_0%,rgba(2,176,175,0.04)_45%,transparent_72%)]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute right-1/4 bottom-0 h-80 w-80 rounded-full bg-[radial-gradient(circle_at_center,rgba(2,176,175,0.12)_0%,rgba(2,176,175,0.03)_45%,transparent_72%)]"
        aria-hidden="true"
      />

      <Container>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start relative z-10">
          <div className="lg:col-span-7 xl:col-span-7">
            <Reveal>
              <div>
                <span className="inline-block rounded-full bg-[#02B0AF]/15 border border-[#02B0AF]/25 px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#3ee0df]">
                  {t('appointment.tag')}
                </span>

                <SectionTitle
                  text={t('appointment.title')}
                  accentWords={2}
                  tone="dark"
                  className="mt-3.5"
                />

                <p className="mt-4 text-xs sm:text-[14px] text-slate-300 font-medium leading-relaxed max-w-xl">
                  {t('appointment.introText')}
                </p>

                <div className="mt-8 sm:mt-10 space-y-6 sm:space-y-7 max-w-xl">
                  <div className="flex items-start gap-3 sm:gap-5">
                    <div className="flex h-10 w-10 xs:h-12 xs:w-12 sm:h-13 sm:w-13 shrink-0 items-center justify-center rounded-full bg-[#02B0AF]/15 text-[#3ee0df] font-black text-sm xs:text-base sm:text-lg border border-[#02B0AF]/40 shadow-[0_0_24px_rgba(2,176,175,0.2)] tabular-nums">
                      {t('appointment.feat1Num')}
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-sm xs:text-base sm:text-lg font-bold text-white">
                        {t('appointment.feat1Title')}
                      </h3>
                      <p className="mt-1 text-xs sm:text-[13px] text-slate-400 leading-relaxed font-normal">
                        {t('appointment.feat1Desc')}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 sm:gap-5">
                    <div className="flex h-10 w-10 xs:h-12 xs:w-12 sm:h-13 sm:w-13 shrink-0 items-center justify-center rounded-full bg-[#02B0AF]/15 text-[#3ee0df] font-black text-sm xs:text-base sm:text-lg border border-[#02B0AF]/40 shadow-[0_0_24px_rgba(2,176,175,0.2)] tabular-nums">
                      {t('appointment.feat2Num')}
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-sm xs:text-base sm:text-lg font-bold text-white">
                        {t('appointment.feat2Title')}
                      </h3>
                      <p className="mt-1 text-xs sm:text-[13px] text-slate-400 leading-relaxed font-normal">
                        {t('appointment.feat2Desc')}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>

          <div className="hidden lg:block lg:col-span-5 xl:col-span-5" />
        </div>
      </Container>
    </div>
  );
}
