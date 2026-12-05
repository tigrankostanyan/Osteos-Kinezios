import {
  createContext,
  startTransition,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { DEFAULT_ADMIN_SETTINGS } from '@/features/admin/data/defaultSiteSettings';
import type {
  AdminConsultationItem,
  AdminFaqItem,
  AdminServiceItem,
  AdminSiteSettings,
  AdminTestimonialItem,
} from '@/features/admin/types';
import { DEFAULT_MEDIA_URLS, apiRequest, resolveMediaUrl } from '@/lib/apiClient';

export interface SiteMediaMap {
  logo: string;
  heroDoctor: string;
  heroClinic: string;
  specialist: string;
  diagnostic: string;
  aboutClinic: string;
  aboutConsult: string;
}

interface PublicSiteContextValue {
  settings: AdminSiteSettings;
  media: SiteMediaMap;
  services: AdminServiceItem[];
  consultations: AdminConsultationItem[];
  testimonials: AdminTestimonialItem[];
  faqs: AdminFaqItem[];
  ensureServices: () => void;
  ensureConsultations: () => void;
  ensureFaqs: () => void;
}

const PublicSiteContext = createContext<PublicSiteContextValue | null>(null);

function applyDbSettings(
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

function mergeMediaMap(prev: SiteMediaMap, incoming?: Partial<SiteMediaMap>): SiteMediaMap {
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

export function PublicSiteProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<AdminSiteSettings>(() => ({
    ...DEFAULT_ADMIN_SETTINGS,
  }));
  const [media, setMedia] = useState<SiteMediaMap>(() => ({
    logo: DEFAULT_MEDIA_URLS.logo,
    heroDoctor: DEFAULT_MEDIA_URLS.heroDoctor,
    heroClinic: DEFAULT_MEDIA_URLS.heroClinic,
    specialist: DEFAULT_MEDIA_URLS.specialist,
    diagnostic: DEFAULT_MEDIA_URLS.diagnostic,
    aboutClinic: DEFAULT_MEDIA_URLS.aboutClinic,
    aboutConsult: DEFAULT_MEDIA_URLS.aboutConsult,
  }));
  const [services, setServices] = useState<AdminServiceItem[]>([]);
  const [consultations, setConsultations] = useState<AdminConsultationItem[]>([]);
  const [testimonials, setTestimonials] = useState<AdminTestimonialItem[]>([]);
  const [faqs, setFaqs] = useState<AdminFaqItem[]>([]);

  const mountedRef = useRef(true);
  const loadedRef = useRef({
    core: false,
    services: false,
    consultations: false,
    faqs: false,
  });

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (loadedRef.current.core) return;
    loadedRef.current.core = true;

    const loadCoreData = () => {
      if (!mountedRef.current) return;
      apiRequest<{
        settings?: Record<string, unknown>;
        media?: Partial<SiteMediaMap>;
      }>('/api/v1/site-settings')
        .then((data) => {
          if (!mountedRef.current) return;
          startTransition(() => {
            if (data.settings && typeof data.settings === 'object' && Object.keys(data.settings).length > 0) {
              setSettings((prev) => applyDbSettings(prev, data.settings!));
            }
            if (data.media && typeof data.media === 'object' && Object.keys(data.media).length > 0) {
              setMedia((prev) => mergeMediaMap(prev, data.media));
            }
          });
        })
        .catch(() => {});

      apiRequest<{
        testimonials?: Array<
          AdminTestimonialItem & { caseLabel?: string; active?: boolean }
        >;
        degraded?: boolean;
      }>('/api/v1/testimonials')
        .then((data) => {
          if (!mountedRef.current) return;
          if (!data.degraded && Array.isArray(data.testimonials) && data.testimonials.length > 0) {
            startTransition(() => {
              setTestimonials(
                data.testimonials!.map((t) => ({
                  ...t,
                  caseTitle: t.caseTitle || t.caseLabel || 'Պացիենտ',
                  isActive: t.isActive ?? t.active ?? true,
                  avatar: t.avatar ? resolveMediaUrl(t.avatar) : DEFAULT_MEDIA_URLS.testimonials.patient1,
                }))
              );
            });
            return;
          }
          void import('@/features/admin/data/defaultAdminData').then((m) => {
            if (mountedRef.current) {
              startTransition(() => {
                setTestimonials((prev) => (prev.length > 0 ? prev : m.DEFAULT_ADMIN_TESTIMONIALS));
              });
            }
          });
        })
        .catch(() => {
          void import('@/features/admin/data/defaultAdminData').then((m) => {
            if (mountedRef.current) {
              startTransition(() => {
                setTestimonials((prev) => (prev.length > 0 ? prev : m.DEFAULT_ADMIN_TESTIMONIALS));
              });
            }
          });
        });
    };

    let idleId: number | null = null;
    let timerId: number | null = null;
    const schedule = () => {
      if (typeof window.requestIdleCallback === 'function') {
        idleId = window.requestIdleCallback(loadCoreData, { timeout: 3000 });
      } else {
        timerId = window.setTimeout(loadCoreData, 1500);
      }
    };

    if (document.readyState === 'complete') {
      schedule();
    } else {
      window.addEventListener('load', schedule, { once: true });
    }

    return () => {
      window.removeEventListener('load', schedule);
      if (idleId !== null && typeof window.cancelIdleCallback === 'function') {
        window.cancelIdleCallback(idleId);
      }
      if (timerId !== null) window.clearTimeout(timerId);
    };
  }, []);

  const ensureServices = useCallback(() => {
    if (loadedRef.current.services) return;
    loadedRef.current.services = true;

    apiRequest<{ services?: AdminServiceItem[] }>('/api/v1/services')
      .then((data) => {
        if (!mountedRef.current) return;
        if (Array.isArray(data.services) && data.services.length > 0) {
          setServices(
            data.services.map((s) => ({
              ...s,
              image: s.image ? resolveMediaUrl(s.image) : DEFAULT_MEDIA_URLS.services.kinesitherapy,
            }))
          );
          return;
        }
        void import('@/features/admin/data/defaultAdminData').then((m) => {
          if (mountedRef.current) {
            setServices((prev) => (prev.length > 0 ? prev : m.DEFAULT_ADMIN_SERVICES));
          }
        });
      })
      .catch(() => {
        void import('@/features/admin/data/defaultAdminData').then((m) => {
          if (mountedRef.current) {
            setServices((prev) => (prev.length > 0 ? prev : m.DEFAULT_ADMIN_SERVICES));
          }
        });
      });
  }, []);

  const ensureConsultations = useCallback(() => {
    if (loadedRef.current.consultations) return;
    loadedRef.current.consultations = true;

    apiRequest<{ consultations?: AdminConsultationItem[] }>('/api/v1/consultations')
      .then((data) => {
        if (!mountedRef.current) return;
        if (Array.isArray(data.consultations) && data.consultations.length > 0) {
          setConsultations(
            data.consultations.map((c) => ({
              ...c,
              thumbnail: c.thumbnail
                ? resolveMediaUrl(c.thumbnail)
                : DEFAULT_MEDIA_URLS.consultations.consult1,
            }))
          );
          return;
        }
        void import('@/features/admin/data/defaultSiteConfig').then((m) => {
          if (mountedRef.current) {
            setConsultations((prev) => (prev.length > 0 ? prev : m.DEFAULT_ADMIN_CONSULTATIONS));
          }
        });
      })
      .catch(() => {
        void import('@/features/admin/data/defaultSiteConfig').then((m) => {
          if (mountedRef.current) {
            setConsultations((prev) => (prev.length > 0 ? prev : m.DEFAULT_ADMIN_CONSULTATIONS));
          }
        });
      });
  }, []);

  const ensureFaqs = useCallback(() => {
    if (loadedRef.current.faqs) return;
    loadedRef.current.faqs = true;

    apiRequest<{ faqs?: AdminFaqItem[] }>('/api/v1/faq')
      .then((data) => {
        if (!mountedRef.current) return;
        if (Array.isArray(data.faqs) && data.faqs.length > 0) {
          setFaqs(data.faqs);
          return;
        }
        void import('@/features/admin/data/defaultSiteConfig').then((m) => {
          if (mountedRef.current) {
            setFaqs((prev) => (prev.length > 0 ? prev : m.DEFAULT_ADMIN_FAQS));
          }
        });
      })
      .catch(() => {
        void import('@/features/admin/data/defaultSiteConfig').then((m) => {
          if (mountedRef.current) {
            setFaqs((prev) => (prev.length > 0 ? prev : m.DEFAULT_ADMIN_FAQS));
          }
        });
      });
  }, []);

  const value = useMemo<PublicSiteContextValue>(
    () => ({
      settings,
      media,
      services,
      consultations,
      testimonials,
      faqs,
      ensureServices,
      ensureConsultations,
      ensureFaqs,
    }),
    [
      settings,
      media,
      services,
      consultations,
      testimonials,
      faqs,
      ensureServices,
      ensureConsultations,
      ensureFaqs,
    ]
  );

  return <PublicSiteContext.Provider value={value}>{children}</PublicSiteContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function usePublicSite() {
  const ctx = useContext(PublicSiteContext);
  if (!ctx) throw new Error('usePublicSite must be used inside PublicSiteProvider');
  return ctx;
}
