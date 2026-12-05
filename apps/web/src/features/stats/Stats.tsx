import { useTranslation } from 'react-i18next';
import { STATS_ITEMS } from '@/data/stats';
import { Container } from '@/components/ui/Container';
import { Reveal } from '@/components/ui/Reveal';
import { usePublicSite } from '@/context/PublicSiteContext';
import { StatItem } from '@/features/stats/StatItem';

export function Stats() {
  const { t, i18n } = useTranslation();
  const { settings } = usePublicSite();
  const isHy = i18n.language === 'hy';

  const items = STATS_ITEMS.map((item) => {
    if (item.id === 'stat1') return { ...item, numericValue: settings.statSatisfied };
    if (item.id === 'stat2') return { ...item, numericValue: settings.statCases };
    if (item.id === 'stat3') return { ...item, numericValue: settings.statYears };
    if (item.id === 'stat4' && isHy && settings.statPatientsTotal) {
      return { ...item, valueKey: settings.statPatientsTotal };
    }
    return item;
  });

  return (
    <section
      aria-label={t('stats.ariaLabel')}
      className="relative z-20 bg-[linear-gradient(to_bottom,#ffffff_50%,#071113_50%)] py-1 sm:py-2"
    >
      <Container>
        <div className="relative overflow-hidden rounded-2xl sm:rounded-[28px] bg-[#071113] border border-white/[0.12] shadow-[0_22px_54px_rgba(0,0,0,0.36)]">
          {/* Subtle Diffused Center + Side #009900 Green Glow (pure radial-gradients, zero filter blur) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-[280px] w-[820px] max-w-[96vw] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(0,153,0,0.22)_0%,rgba(2,176,175,0.08)_46%,transparent_72%)]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-24 top-1/2 -translate-y-1/2 h-64 w-64 rounded-full bg-[radial-gradient(circle_at_center,rgba(0,153,0,0.16)_0%,transparent_70%)]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 top-1/2 -translate-y-1/2 h-64 w-64 rounded-full bg-[radial-gradient(circle_at_center,rgba(0,153,0,0.16)_0%,transparent_70%)]"
          />

          <div className="relative z-10 grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-4 divide-y xs:divide-y-0 divide-white/[0.08] xs:divide-x">
            {items.map((item, index) => (
              <Reveal key={item.id} delay={index * 0.08} yOffset={32}>
                <StatItem item={item} />
              </Reveal>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
