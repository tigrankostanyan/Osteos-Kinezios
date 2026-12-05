import { Container } from '@/components/ui/Container';
import { BookingBanner } from './BookingBanner';
import { BookingFormCard } from './BookingFormCard';
import { BookingRadialStats } from './BookingRadialStats';

interface BookingCtaProps {
  compactTop?: boolean;
}

export function BookingCta({ compactTop = false }: BookingCtaProps) {
  return (
    <section
      id="booking"
      className={`relative bg-white ${
        compactTop ? 'pt-0' : 'pt-10 sm:pt-14'
      } pb-14 sm:pb-18 lg:pb-24 overflow-hidden`}
    >
      <BookingBanner />
      <Container className="relative -mt-16 sm:-mt-24 lg:-mt-28 z-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          <BookingRadialStats />
          <BookingFormCard />
        </div>
      </Container>
    </section>
  );
}
