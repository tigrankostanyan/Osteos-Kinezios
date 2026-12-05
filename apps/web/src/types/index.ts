import type { LucideIcon } from 'lucide-react';

export type SupportedLocale = 'hy' | 'ru' | 'en';

export type SectionId = 'home' | 'symptoms' | 'services' | 'pricing' | 'process' | 'about' | 'testimonials' | 'faq' | 'location' | 'booking' | 'contact' | 'consultations' | 'comparison';

export interface NavItem {
  id: SectionId;
  translationKey: string;
}

export interface TrustBadgeItem {
  id: string;
  icon: LucideIcon;
  textKey: string;
}

export interface StatItemConfig {
  id: string;
  numericValue?: number;
  suffix?: string;
  valueKey?: string;
  labelKey: string;
  icon: LucideIcon;
}

export interface ServiceItemConfig {
  id: string;
  icon: LucideIcon;
  image?: string;
  imageAltKey?: string;
  titleKey: string;
  descKey: string;
  badgeKey?: string;
}

export interface ProcessStepConfig {
  id: string;
  stepNumber: string;
  icon: LucideIcon;
  titleKey: string;
  descKey: string;
  pointKeys: ReadonlyArray<string>;
  actionTitleKey: string;
  actionDescKey: string;
  pillKey: string;
}

export interface SpecialistCredentialConfig {
  id: string;
  icon: LucideIcon;
  titleKey: string;
}

export interface TestimonialItemConfig {
  id: string;
  avatar: string;
  nameKey: string;
  caseKey: string;
  quoteKey: string;
}

export interface FaqItemConfig {
  id: string;
  questionKey: string;
  answerKey: string;
}

export interface SocialLinkConfig {
  id: string;
  label: string;
  href: string;
  icon: LucideIcon;
}

export interface BookingPayload {
  service?: string;
  name: string;
  email?: string;
  phone: string;
  visitType?: string;
  date?: string;
  time?: string;
  notes?: string;
  consent: boolean;
  honeypot?: string;
}
