export type AdminPageId =
  | 'dashboard'
  | 'sections'
  | 'bookings'
  | 'services'
  | 'consultations'
  | 'testimonials'
  | 'faq'
  | 'settings';

export type AdminSectionId = 'hero' | 'diagnostic' | 'comparison' | 'about' | 'contacts';

export type BookingStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';

export interface AdminBookingItem {
  id: string;
  patientCode: string;
  serviceCode: string;
  name: string;
  phone: string;
  email?: string;
  serviceId: string;
  serviceTitle: string;
  visitType: 'clinic' | 'online';
  date: string;
  time: string;
  notes?: string;
  progress: string;
  status: BookingStatus;
  avatar?: string;
  createdAt: string;
}

export interface AdminInquiryItem {
  id: string;
  phone: string;
  question: string;
  createdAt: string;
  answered: boolean;
}

export interface AdminServiceItem {
  id: string;
  iconName: string;
  title: string;
  description: string;
  badge: string;
  price: string;
  duration: string;
  patientsCount: number;
  specialistName: string;
  status: 'ongoing' | 'completed' | 'upcoming';
  image: string;
  active: boolean;
}

export interface AdminConsultationItem {
  id: string;
  title: string;
  patientName: string;
  diagnosis: string;
  duration: string;
  youtubeUrl: string;
  youtubeId: string;
  thumbnail: string;
  heightClass: string;
}

export interface AdminTestimonialItem {
  id: string;
  name: string;
  caseTitle: string;
  quote: string;
  rating: number;
  avatar: string;
  isActive?: boolean;
}

export interface AdminFaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface AdminSiteSettings {
  // Brand & Contacts
  brandName: string;
  brandTagline: string;
  footerDesc: string;
  hoursWeekdays: string;
  hoursSaturday: string;
  hoursSunday: string;
  phoneDisplay: string;
  email: string;
  address: string;
  // Hero & Stats
  heroTitleLine1: string;
  heroTitleHighlight: string;
  heroTitleLine2: string;
  heroSubtitle: string;
  heroPrimaryCta: string;
  heroSymptomCta: string;
  heroTag1: string;
  heroTag2: string;
  heroTag3: string;
  heroTag4: string;
  heroRatingVal: string;
  heroRatingDesc: string;
  heroStat1Num: string;
  heroStat1Text: string;
  heroStat2Num: string;
  heroStat2Text: string;
  statSatisfied: number;
  statCases: number;
  statYears: number;
  statPatientsTotal: string;
  diagnosticBadge1Title: string;
  diagnosticBadge1Val: string;
  diagnosticBadge1Status: string;
  diagnosticBadge2Title: string;
  diagnosticBadge2Val: string;
  diagnosticBadge2Status: string;
  diagnosticStep1Title: string;
  diagnosticStep1Subtitle: string;
  diagnosticStep1F1: string;
  diagnosticStep1F2: string;
  diagnosticStep1F3: string;
  diagnosticStep2Title: string;
  diagnosticStep2Subtitle: string;
  diagnosticStep2F1: string;
  diagnosticStep2F2: string;
  diagnosticStep2F3: string;
  diagnosticStep3Title: string;
  diagnosticStep3Subtitle: string;
  diagnosticStep3F1: string;
  diagnosticStep3F2: string;
  diagnosticStep3F3: string;
  comparisonTag: string;
  comparisonTitle: string;
  comparisonSubtitle: string;
  standardBadge: string;
  standardTreatmentPrice: string;
  standardCaption: string;
  standardWaitVal: string;
  standardCostVal: string;
  standardRootVal: string;
  kinezoBadge: string;
  kinezoPrice: string;
  kinezoCaption: string;
  kinezoWaitVal: string;
  kinezoCostVal: string;
  kinezoRootVal: string;
  aboutTag: string;
  aboutTitle: string;
  specialistName: string;
  specialistRole: string;
  specialistSubtitle: string;
  specialistExpBadge: string;
  specialistCred1: string;
  specialistCred2: string;
  specialistCred3: string;
  aboutFeat1Title: string;
  aboutFeat1Desc: string;
  aboutFeat2Title: string;
  aboutFeat2Desc: string;
  aboutFeat3Title: string;
  aboutFeat3Desc: string;
  aboutVideoBadge: string;
  // Other headings
  processTitle: string;
  testimonialsTitle: string;
}

