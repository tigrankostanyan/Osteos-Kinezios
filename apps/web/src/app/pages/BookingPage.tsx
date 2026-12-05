import { useEffect } from 'react';
import { BookingCta } from '@/features/booking/BookingCta';
import { scrollWindowToTop } from '@/hooks/useScrollToSection';

export function BookingPage() {
  useEffect(() => {
    scrollWindowToTop(true);
  }, []);

  return <BookingCta compactTop />;
}
