import type { AdminSiteSettings } from '@/features/admin/types';
import { resolveMediaUrl } from '@/lib/apiClient';

export interface SiteMediaMap {
  logo: string;
  heroDoctor: string;
  heroClinic: string;
  specialist: string;
  diagnostic: string;
  aboutClinic: string;
  aboutConsult: string;
}

export type SiteMediaSlot =
  | 'logo_img'
  | 'hero_doctor_img'
  | 'hero_clinic_img'
  | 'specialist_img'
  | 'diagnostic_img'
  | 'about_clinic_img'
  | 'about_consult_img';

export function applyDbSettings(
  prev: AdminSiteSettings,
  dbSettings: Record<string, unknown>
): AdminSiteSettings {
  const merged = { ...prev };
  for (const [k, v] of Object.entries(dbSettings)) {
    if (v !== undefined && v !== null) {
      if (k === 'statSatisfied' || k === 'statCases' || k === 'statYears') {
        (merged as unknown as Record<string, unknown>)[k] =
          Number(v) || (prev as unknown as Record<string, unknown>)[k];
      } else if (k in merged) {
        (merged as unknown as Record<string, unknown>)[k] = v;
      }
    }
  }
  return merged;
}

export function mergeMediaMap(
  prev: SiteMediaMap,
  incoming?: Partial<SiteMediaMap>
): SiteMediaMap {
  if (!incoming || typeof incoming !== 'object') return prev;
  return {
    logo: incoming.logo ? resolveMediaUrl(incoming.logo) : prev.logo,
    heroDoctor: incoming.heroDoctor ? resolveMediaUrl(incoming.heroDoctor) : prev.heroDoctor,
    heroClinic: incoming.heroClinic ? resolveMediaUrl(incoming.heroClinic) : prev.heroClinic,
    specialist: incoming.specialist ? resolveMediaUrl(incoming.specialist) : prev.specialist,
    diagnostic: incoming.diagnostic ? resolveMediaUrl(incoming.diagnostic) : prev.diagnostic,
    aboutClinic: incoming.aboutClinic ? resolveMediaUrl(incoming.aboutClinic) : prev.aboutClinic,
    aboutConsult: incoming.aboutConsult ? resolveMediaUrl(incoming.aboutConsult) : prev.aboutConsult,
  };
}
