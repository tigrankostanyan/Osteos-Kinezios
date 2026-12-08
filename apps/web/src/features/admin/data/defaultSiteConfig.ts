import type {
  AdminConsultationItem,
  AdminFaqItem,
} from '@/features/admin/types';

export const DEFAULT_ADMIN_CONSULTATIONS: AdminConsultationItem[] = [];

export const DEFAULT_ADMIN_FAQS: AdminFaqItem[] = [];

export { DEFAULT_ADMIN_SETTINGS } from './defaultSiteSettings';

export const MONTHLY_ACTIVITY_POINTS = [
  { label: '1 Նոյ', value: 48 },
  { label: '5 Նոյ', value: 98 },
  { label: '8 Նոյ', value: 95 },
  { label: '12 Նոյ', value: 168 },
  { label: '16 Նոյ', value: 65 },
  { label: '20 Նոյ', value: 78 },
  { label: '24 Նոյ', value: 145 },
  { label: '27 Նոյ', value: 162 },
  { label: '30 Նոյ', value: 152 },
];

export const WEEKLY_ACTIVITY_POINTS = [
  { label: 'Երկ', value: 85 },
  { label: 'Երք', value: 120 },
  { label: 'Չոր', value: 110 },
  { label: 'Հնգ', value: 165 },
  { label: 'Ուրբ', value: 145 },
  { label: 'Շաբ', value: 130 },
  { label: 'Կիր', value: 60 },
];

export const DONUT_SEGMENTS = [
  { label: 'Կինեզիթերապիա', percent: 35, color: '#f97316' },
  { label: 'Ողնաշար և հոդեր', percent: 25, color: '#02B0AF' },
  { label: 'Վերականգնում', percent: 20, color: '#8b5cf6' },
  { label: 'Բուժական մերսում', percent: 12, color: '#38bdf8' },
  { label: 'Կեցվածքի շտկում', percent: 8, color: '#34d399' },
];
