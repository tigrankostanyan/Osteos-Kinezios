import { useEffect } from 'react';
import { PricingPackages } from '@/features/pricing/PricingPackages';
import { scrollWindowToTop } from '@/hooks/useScrollToSection';

export function PricingPage() {
  useEffect(() => {
    scrollWindowToTop(true);
  }, []);

  return <PricingPackages compactTop />;
}
