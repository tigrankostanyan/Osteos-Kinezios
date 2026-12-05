import { Suspense, lazy, useEffect, useState } from 'react';
import {
  Activity,
  Bone,
  Brain,
  Dumbbell,
  HeartPulse,
  Sparkles,
  Stethoscope,
  UserCheck,
  type LucideIcon,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Container } from '@/components/ui/Container';
import { Reveal } from '@/components/ui/Reveal';
import { SectionTitle } from '@/components/ui/SectionTitle';
import { usePublicSite } from '@/context/PublicSiteContext';
import type { AdminServiceItem } from '@/features/admin/types';
import { ServiceCard } from '@/features/services/ServiceCard';
import { useScrollToSection } from '@/hooks/useScrollToSection';
import { dispatchBookingPrefill } from '@/lib/bookingPrefill';

const ServiceDetailModal = lazy(() =>
  import('@/features/services/ServiceDetailModal').then((m) => ({
    default: m.ServiceDetailModal,
  }))
);

const ICON_MAP: Record<string, LucideIcon> = {
  Activity,
  HeartPulse,
  Sparkles,
  UserCheck,
  Bone,
  Brain,
  Dumbbell,
  Stethoscope,
};

function mapServiceToBookingOption(serviceId: string): string {
  switch (serviceId) {
    case 'spine':
      return 'spine';
    case 'massage':
      return 'massage';
    case 'posture':
      return 'posture';
    case 'diagnostics':
      return 'initial';
    default:
      return 'kinesitherapy';
  }
}

interface ServicesProps {
  compactTop?: boolean;
}

export function Services({ compactTop = false }: ServicesProps) {
  const { t } = useTranslation();
  const scrollToSection = useScrollToSection();
  const { services, settings, ensureServices } = usePublicSite();
  const [selectedService, setSelectedService] = useState<AdminServiceItem | null>(null);

  useEffect(() => {
    ensureServices();
  }, [ensureServices]);

  const handleBookService = (service: AdminServiceItem) => {
    const title = t(service.title, { defaultValue: service.title });
    dispatchBookingPrefill({
      service: mapServiceToBookingOption(service.id),
      notes: title,
    });
    setSelectedService(null);
    window.setTimeout(() => scrollToSection('booking'), 100);
  };

  const SelectedIcon = selectedService
    ? ICON_MAP[selectedService.iconName] || Activity
    : Activity;

  return (
    <section
      id="services"
      className={`bg-[#F0F7FA] ${
        compactTop ? 'pt-7 sm:pt-10 pb-14 sm:pb-20' : 'py-14 sm:py-24'
      } border-b border-gray-100/70 scroll-mt-16`}
    >
      <Container>
        <Reveal>
          <div
            className={`text-center max-w-2xl mx-auto ${
              compactTop ? 'mb-8 sm:mb-10' : 'mb-10 sm:mb-14'
            }`}
          >
            <span className="inline-block rounded-full bg-teal-100/70 text-[#006e6d] px-3.5 py-1 text-xs font-bold uppercase tracking-wider mb-2.5">
              {settings.brandName || t('brand.name')}
            </span>
            <SectionTitle text={t('services.title')} />
            <p className="mt-2.5 text-xs sm:text-[14px] text-slate-600 font-medium leading-relaxed">
              {t('services.subtitle')}
            </p>
            <span className="block h-1 w-12 bg-[#007675] rounded-full mx-auto mt-4" />
          </div>
        </Reveal>

        <div className="grid grid-cols-1 gap-4 xs:gap-5 sm:gap-6 sm:grid-cols-2 lg:grid-cols-4 min-h-[1600px] sm:min-h-[840px] lg:min-h-[560px]">
          {services.map((service, index) => (
            <Reveal key={service.id} delay={(index % 4) * 0.08} className="h-full">
              <ServiceCard
                service={{
                  id: service.id,
                  icon: ICON_MAP[service.iconName] || Activity,
                  titleKey: service.title,
                  descKey: service.description,
                  badgeKey: service.badge,
                  price: service.price,
                  duration: service.duration,
                }}
                onSelect={() => setSelectedService(service)}
              />
            </Reveal>
          ))}
        </div>
      </Container>

      {selectedService && (
        <Suspense fallback={null}>
          <ServiceDetailModal
            selectedService={selectedService}
            SelectedIcon={SelectedIcon}
            onClose={() => setSelectedService(null)}
            onBookService={handleBookService}
          />
        </Suspense>
      )}
    </section>
  );
}
