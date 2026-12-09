import {
  Activity,
  FileQuestion,
  Globe,
  Home,
  LayoutTemplate,
  Mail,
  MessageSquareQuote,
  Scale,
  Settings,
  Sparkles,
  Stethoscope,
  Video,
  type LucideIcon,
} from 'lucide-react';
import type { AdminPageId, AdminSectionId } from '@/features/admin/types';

export interface NavEntry {
  id: AdminPageId;
  label: string;
  icon: LucideIcon;
  showBadge?: boolean;
}

export const SIDEBAR_ITEMS: ReadonlyArray<NavEntry> = [
  { id: 'dashboard', label: 'Վահանակ', icon: Home },
  { id: 'sections', label: 'Կայքի բաժիններ', icon: LayoutTemplate },
  { id: 'bookings', label: 'Գրանցումներ', icon: Mail, showBadge: true },
  { id: 'services', label: 'Ծառայություններ', icon: Activity },
  { id: 'consultations', label: 'Վիդեո այցեր', icon: Video },
  { id: 'testimonials', label: 'Կարծիքներ', icon: MessageSquareQuote, showBadge: true },
  { id: 'faq', label: 'ՀՏՀ (FAQ)', icon: FileQuestion },
  { id: 'settings', label: 'Կարգավորումներ', icon: Settings },
];

export const SITE_SECTION_SUBITEMS: ReadonlyArray<{
  id: AdminSectionId;
  label: string;
  icon: LucideIcon;
}> = [
  { id: 'hero', label: 'Գլխավոր հատված', icon: Sparkles },
  { id: 'diagnostic', label: 'Գնահատում', icon: Activity },
  { id: 'comparison', label: 'Գներ և համեմատություն', icon: Scale },
  { id: 'about', label: 'Մեր մասին', icon: Stethoscope },
  { id: 'contacts', label: 'Կոնտակտներ և Լոգո', icon: Globe },
];
