import type { TestimonialItemConfig } from '@/types';
import { DEFAULT_MEDIA_URLS } from '@/lib/apiClient';

const patient1Img = DEFAULT_MEDIA_URLS.testimonials.patient1;
const patient2Img = DEFAULT_MEDIA_URLS.testimonials.patient2;
const patient3Img = DEFAULT_MEDIA_URLS.testimonials.patient3;

export const TESTIMONIALS_ITEMS: ReadonlyArray<TestimonialItemConfig> = [
  {
    id: 'one',
    avatar: patient1Img,
    nameKey: 'testimonials.items.one.name',
    caseKey: 'testimonials.items.one.case',
    quoteKey: 'testimonials.items.one.quote',
  },
  {
    id: 'two',
    avatar: patient2Img,
    nameKey: 'testimonials.items.two.name',
    caseKey: 'testimonials.items.two.case',
    quoteKey: 'testimonials.items.two.quote',
  },
  {
    id: 'three',
    avatar: patient3Img,
    nameKey: 'testimonials.items.three.name',
    caseKey: 'testimonials.items.three.case',
    quoteKey: 'testimonials.items.three.quote',
  },
];
