import { lazy, useEffect } from 'react';
import { DeferredSection } from '@/components/ui/DeferredSection';
import { Hero } from '@/features/hero/Hero';
import { Stats } from '@/features/stats/Stats';
import {
  consumePendingHomeSection,
  scrollElementIntoView,
} from '@/hooks/useScrollToSection';

const SymptomNavigator = lazy(() =>
  import('@/features/symptoms/SymptomNavigator').then((m) => ({ default: m.SymptomNavigator }))
);
const Consultations = lazy(() =>
  import('@/features/consultations/Consultations').then((m) => ({ default: m.Consultations }))
);
const DiagnosticFeature = lazy(() =>
  import('@/features/diagnostic/DiagnosticFeature').then((m) => ({ default: m.DiagnosticFeature }))
);
const Comparison = lazy(() =>
  import('@/features/comparison/Comparison').then((m) => ({ default: m.Comparison }))
);
const Process = lazy(() =>
  import('@/features/process/Process').then((m) => ({ default: m.Process }))
);
const Specialist = lazy(() =>
  import('@/features/specialist/Specialist').then((m) => ({ default: m.Specialist }))
);
const Testimonials = lazy(() =>
  import('@/features/testimonials/Testimonials').then((m) => ({ default: m.Testimonials }))
);
const Faq = lazy(() =>
  import('@/features/faq/Faq').then((m) => ({ default: m.Faq }))
);

export function PublicSiteView() {
  useEffect(() => {
    const target = consumePendingHomeSection();
    if (!target) return;

    let attempts = 0;
    const tryScroll = () => {
      if (scrollElementIntoView(target) || attempts >= 15) return;
      attempts += 1;
      window.setTimeout(tryScroll, 80);
    };
    window.setTimeout(tryScroll, 50);
  }, []);

  return (
    <>
      <Hero />
      <Stats />
      <DeferredSection id="symptoms" minHeight={520} rootMargin="60px 0px">
        <SymptomNavigator />
      </DeferredSection>
      <DeferredSection id="consultations" minHeight={560}>
        <Consultations />
      </DeferredSection>
      <DeferredSection minHeight={620}>
        <DiagnosticFeature />
      </DeferredSection>
      <DeferredSection id="comparison" minHeight={640}>
        <Comparison />
      </DeferredSection>
      <DeferredSection id="process" minHeight={480}>
        <Process />
      </DeferredSection>
      <DeferredSection id="about" minHeight={640}>
        <Specialist />
      </DeferredSection>
      <DeferredSection id="faq" minHeight={520}>
        <Faq />
      </DeferredSection>
      <DeferredSection id="testimonials" minHeight={540}>
        <Testimonials />
      </DeferredSection>
    </>
  );
}
