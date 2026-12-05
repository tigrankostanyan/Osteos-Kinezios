import { useEffect } from 'react';
import { Services } from '@/features/services/Services';
import { scrollWindowToTop } from '@/hooks/useScrollToSection';

export function ServicesPage() {
  useEffect(() => {
    scrollWindowToTop(true);
  }, []);

  return <Services compactTop />;
}
