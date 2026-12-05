import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import type { AdminToastMessage } from '@/features/admin/components/ui/AdminToast';
import { extractYouTubeId } from '@/data/consultations';
import { DEFAULT_ADMIN_SETTINGS } from '@/features/admin/data/defaultSiteSettings';
import type {
  AdminBookingItem,
  AdminConsultationItem,
  AdminFaqItem,
  AdminInquiryItem,
  AdminPageId,
  AdminSectionId,
  AdminServiceItem,
  AdminSiteSettings,
  AdminTestimonialItem,
  BookingStatus,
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

export type SiteMediaSlot =
  | 'logo_img'
  | 'hero_doctor_img'
  | 'hero_clinic_img'
  | 'specialist_img'
  | 'diagnostic_img'
  | 'about_clinic_img'
  | 'about_consult_img';

interface AdminStoreContextValue {
  activePage: AdminPageId;
  setActivePage: (page: AdminPageId) => void;
  activeSection: AdminSectionId;
  setActiveSection: (section: AdminSectionId) => void;
  toast: AdminToastMessage | null;
  showToast: (type: 'success' | 'error', text: string) => void;
  dismissToast: () => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  bookings: AdminBookingItem[];
  inquiries: AdminInquiryItem[];
  services: AdminServiceItem[];
  consultations: AdminConsultationItem[];
  testimonials: AdminTestimonialItem[];
  faqs: AdminFaqItem[];
  settings: AdminSiteSettings;
  media: SiteMediaMap;
  addBooking: (
    item: Omit<AdminBookingItem, 'id' | 'patientCode' | 'serviceCode' | 'createdAt' | 'progress'>
  ) => Promise<void>;
  updateBookingStatus: (id: string, status: BookingStatus) => void;
  deleteBooking: (id: string) => void;
  toggleInquiryAnswered: (id: string) => void;
  deleteInquiry: (id: string) => void;
  saveService: (item: AdminServiceItem) => void;
  deleteService: (id: string) => void;
  saveConsultation: (item: AdminConsultationItem) => void;
  deleteConsultation: (id: string) => void;
  saveTestimonial: (item: AdminTestimonialItem) => void;
  approveTestimonial: (id: string) => Promise<void>;
  deleteTestimonial: (id: string) => void;
  saveFaq: (item: AdminFaqItem) => void;
  deleteFaq: (id: string) => void;
  updateSettings: (next: Partial<AdminSiteSettings>) => void;
  saveSettingsToDb: (
    next: Partial<AdminSiteSettings>,
    files?: Partial<Record<SiteMediaSlot, File>>
  ) => Promise<{ success: boolean; message: string }>;
  uploadSiteMedia: (
    slot: SiteMediaSlot,
    file: File
  ) => Promise<{ success: boolean; message: string; url?: string }>;
  resetStore: () => void;
}

const AdminStoreContext = createContext<AdminStoreContextValue | null>(null);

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

export function AdminStoreProvider({
  mode = 'public',
  children,
}: {
  mode?: 'public' | 'admin';
  children: ReactNode;
}) {
  const isAdminMode = mode === 'admin';
  const [activePage, setActivePage] = useState<AdminPageId>('dashboard');
  const [activeSection, setActiveSection] = useState<AdminSectionId>('hero');
  const [toast, setToast] = useState<AdminToastMessage | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToast(null);
  }, []);

  const showToast = useCallback((type: 'success' | 'error', text: string) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ id: Date.now(), type, text });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 4500);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const [bookings, setBookings] = useState<AdminBookingItem[]>([]);
  const [inquiries, setInquiries] = useState<AdminInquiryItem[]>([]);
  const [services, setServices] = useState<AdminServiceItem[]>([]);
  const [consultations, setConsultations] = useState<AdminConsultationItem[]>([]);
  const [testimonials, setTestimonials] = useState<AdminTestimonialItem[]>([]);
  const [faqs, setFaqs] = useState<AdminFaqItem[]>([]);
  const [settings, setSettings] = useState<AdminSiteSettings>({
    ...DEFAULT_ADMIN_SETTINGS,
  });
  const [media, setMedia] = useState<SiteMediaMap>({
    logo: DEFAULT_MEDIA_URLS.logo,
    heroDoctor: DEFAULT_MEDIA_URLS.heroDoctor,
    heroClinic: DEFAULT_MEDIA_URLS.heroClinic,
    specialist: DEFAULT_MEDIA_URLS.specialist,
    diagnostic: DEFAULT_MEDIA_URLS.diagnostic,
    aboutClinic: DEFAULT_MEDIA_URLS.aboutClinic,
    aboutConsult: DEFAULT_MEDIA_URLS.aboutConsult,
  });

  useEffect(() => {
    let cancelled = false;
    const settingsEndpoint = isAdminMode ? '/api/v1/site-settings/admin' : '/api/v1/site-settings';
    apiRequest<{
      settings?: Record<string, unknown>;
      media?: Partial<SiteMediaMap>;
    }>(settingsEndpoint)
      .then((data) => {
        if (cancelled) return;
        if (data.settings && typeof data.settings === 'object') {
          setSettings((prev) => applyDbSettings(prev, data.settings!));
        }
        if (data.media && typeof data.media === 'object') {
          setMedia((prev) => mergeMediaMap(prev, data.media));
        }
      })
      .catch(() => {});

    const qs = isAdminMode ? '?includeInactive=true' : '';
    const loadFallbackAdminData = () => import('@/features/admin/data/defaultAdminData');
    const loadFallbackSiteConfig = () => import('@/features/admin/data/defaultSiteConfig');

    apiRequest<{ services?: AdminServiceItem[] }>(`/api/v1/services${qs}`)
      .then((data) => {
        if (cancelled) return;
        if (Array.isArray(data.services) && data.services.length > 0) {
          setServices(
            data.services.map((s) => ({
              ...s,
              image: s.image ? resolveMediaUrl(s.image) : DEFAULT_MEDIA_URLS.services.kinesitherapy,
            }))
          );
          return;
        }
        void loadFallbackAdminData().then((m) => {
          if (!cancelled) setServices((prev) => (prev.length > 0 ? prev : m.DEFAULT_ADMIN_SERVICES));
        });
      })
      .catch(() => {
        void loadFallbackAdminData().then((m) => {
          if (!cancelled) setServices((prev) => (prev.length > 0 ? prev : m.DEFAULT_ADMIN_SERVICES));
        });
      });

    apiRequest<{ consultations?: AdminConsultationItem[] }>(`/api/v1/consultations${qs}`)
      .then((data) => {
        if (cancelled) return;
        if (Array.isArray(data.consultations) && data.consultations.length > 0) {
          setConsultations(
            data.consultations.map((c) => ({
              ...c,
              thumbnail: c.thumbnail ? resolveMediaUrl(c.thumbnail) : DEFAULT_MEDIA_URLS.consultations.consult1,
            }))
          );
          return;
        }
        void loadFallbackSiteConfig().then((m) => {
          if (!cancelled) {
            setConsultations((prev) => (prev.length > 0 ? prev : m.DEFAULT_ADMIN_CONSULTATIONS));
          }
        });
      })
      .catch(() => {
        void loadFallbackSiteConfig().then((m) => {
          if (!cancelled) {
            setConsultations((prev) => (prev.length > 0 ? prev : m.DEFAULT_ADMIN_CONSULTATIONS));
          }
        });
      });

    apiRequest<{
      testimonials?: Array<
        AdminTestimonialItem & { caseLabel?: string; active?: boolean }
      >;
    }>(`/api/v1/testimonials${qs}`)
      .then((data) => {
        if (cancelled) return;
        if (Array.isArray(data.testimonials)) {
          setTestimonials(
            data.testimonials.map((t) => ({
              ...t,
              caseTitle: t.caseTitle || t.caseLabel || 'Պացիենտ',
              isActive: t.isActive ?? t.active ?? true,
              avatar: t.avatar ? resolveMediaUrl(t.avatar) : DEFAULT_MEDIA_URLS.testimonials.patient1,
            }))
          );
          return;
        }
        void loadFallbackAdminData().then((m) => {
          if (!cancelled) {
            setTestimonials((prev) => (prev.length > 0 ? prev : m.DEFAULT_ADMIN_TESTIMONIALS));
          }
        });
      })
      .catch(() => {
        void loadFallbackAdminData().then((m) => {
          if (!cancelled) {
            setTestimonials((prev) => (prev.length > 0 ? prev : m.DEFAULT_ADMIN_TESTIMONIALS));
          }
        });
      });

    apiRequest<{ faqs?: AdminFaqItem[] }>(`/api/v1/faq${qs}`)
      .then((data) => {
        if (cancelled) return;
        if (Array.isArray(data.faqs) && data.faqs.length > 0) {
          setFaqs(data.faqs);
          return;
        }
        void loadFallbackSiteConfig().then((m) => {
          if (!cancelled) setFaqs((prev) => (prev.length > 0 ? prev : m.DEFAULT_ADMIN_FAQS));
        });
      })
      .catch(() => {
        void loadFallbackSiteConfig().then((m) => {
          if (!cancelled) setFaqs((prev) => (prev.length > 0 ? prev : m.DEFAULT_ADMIN_FAQS));
        });
      });

    return () => {
      cancelled = true;
    };
  }, [isAdminMode]);

  useEffect(() => {
    if (!isAdminMode) return;
    let cancelled = false;
    apiRequest<{ bookings?: AdminBookingItem[] }>('/api/v1/bookings?limit=50&offset=0')
      .then((data) => {
        if (!cancelled && Array.isArray(data.bookings)) {
          setBookings(data.bookings);
        }
      })
      .catch(() => {});

    apiRequest<{ inquiries?: AdminInquiryItem[] }>('/api/v1/inquiries?limit=50&offset=0')
      .then((data) => {
        if (!cancelled && Array.isArray(data.inquiries)) {
          setInquiries(data.inquiries);
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [isAdminMode]);

  const addBooking: AdminStoreContextValue['addBooking'] = async (item) => {
    if (!isAdminMode) return;
    const res = await apiRequest<{ booking?: AdminBookingItem }>('/api/v1/bookings/admin', {
      method: 'POST',
      body: item,
    });
    if (res.booking) {
      setBookings((prev) => [res.booking!, ...prev]);
    }
  };

  const reportMutationError = (err: unknown, fallback: string) => {
    const message = err instanceof Error && err.message ? err.message : fallback;
    showToast('error', message);
  };

  const updateBookingStatus = (id: string, status: BookingStatus) => {
    if (!isAdminMode) return;
    const prevBookings = bookings;
    setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, status } : b)));
    apiRequest(`/api/v1/bookings/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: { status },
    }).catch((err) => {
      setBookings(prevBookings);
      reportMutationError(err, 'Չհաջողվեց թարմացնել կարգավիճակը');
    });
  };

  const deleteBooking = (id: string) => {
    if (!isAdminMode) return;
    const prevBookings = bookings;
    setBookings((prev) => prev.filter((b) => b.id !== id));
    apiRequest(`/api/v1/bookings/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }).catch((err) => {
      setBookings(prevBookings);
      reportMutationError(err, 'Չհաջողվեց ջնջել գրանցումը');
    });
  };

  const toggleInquiryAnswered = (id: string) => {
    if (!isAdminMode) return;
    const prevInquiries = inquiries;
    setInquiries((prev) => prev.map((q) => (q.id === id ? { ...q, answered: !q.answered } : q)));
    apiRequest(`/api/v1/inquiries/${encodeURIComponent(id)}`, {
      method: 'PATCH',
    }).catch((err) => {
      setInquiries(prevInquiries);
      reportMutationError(err, 'Չհաջողվեց թարմացնել հարցումը');
    });
  };

  const deleteInquiry = (id: string) => {
    if (!isAdminMode) return;
    const prevInquiries = inquiries;
    setInquiries((prev) => prev.filter((q) => q.id !== id));
    apiRequest(`/api/v1/inquiries/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }).catch((err) => {
      setInquiries(prevInquiries);
      reportMutationError(err, 'Չհաջողվեց ջնջել հարցումը');
    });
  };

  const saveService = (item: AdminServiceItem) => {
    const prevServices = services;
    const exists = services.some((s) => s.id === item.id);
    setServices((prev) =>
      exists ? prev.map((s) => (s.id === item.id ? item : s)) : [item, ...prev]
    );
    if (!isAdminMode) return;
    const endpoint = exists ? `/api/v1/services/${encodeURIComponent(item.id)}` : '/api/v1/services';
    apiRequest<{ service?: AdminServiceItem }>(endpoint, {
      method: exists ? 'PATCH' : 'POST',
      body: item,
    })
      .then((res) => {
        if (res.service) {
          const normalized = {
            ...res.service,
            image: res.service.image ? resolveMediaUrl(res.service.image) : item.image,
          };
          setServices((prev) => prev.map((s) => (s.id === item.id ? normalized : s)));
        }
      })
      .catch((err) => {
        setServices(prevServices);
        reportMutationError(err, 'Չհաջողվեց պահպանել ծառայությունը');
      });
  };

  const deleteService = (id: string) => {
    const prevServices = services;
    setServices((prev) => prev.filter((s) => s.id !== id));
    if (!isAdminMode) return;
    apiRequest(`/api/v1/services/${encodeURIComponent(id)}`, { method: 'DELETE' }).catch((err) => {
      setServices(prevServices);
      reportMutationError(err, 'Չհաջողվեց ջնջել ծառայությունը');
    });
  };

  const saveConsultation = (item: AdminConsultationItem) => {
    const prevConsultations = consultations;
    const next = { ...item, youtubeId: extractYouTubeId(item.youtubeUrl || item.youtubeId) };
    const exists = consultations.some((c) => c.id === next.id);
    setConsultations((prev) =>
      exists ? prev.map((c) => (c.id === next.id ? next : c)) : [next, ...prev]
    );
    if (!isAdminMode) return;
    const endpoint = exists
      ? `/api/v1/consultations/${encodeURIComponent(next.id)}`
      : '/api/v1/consultations';
    apiRequest<{ consultation?: AdminConsultationItem }>(endpoint, {
      method: exists ? 'PATCH' : 'POST',
      body: next,
    })
      .then((res) => {
        if (res.consultation) {
          const normalized = {
            ...res.consultation,
            thumbnail: res.consultation.thumbnail
              ? resolveMediaUrl(res.consultation.thumbnail)
              : next.thumbnail,
          };
          setConsultations((prev) => prev.map((c) => (c.id === next.id ? normalized : c)));
        }
      })
      .catch((err) => {
        setConsultations(prevConsultations);
        reportMutationError(err, 'Չհաջողվեց պահպանել խորհրդատվությունը');
      });
  };

  const deleteConsultation = (id: string) => {
    const prevConsultations = consultations;
    setConsultations((prev) => prev.filter((c) => c.id !== id));
    if (!isAdminMode) return;
    apiRequest(`/api/v1/consultations/${encodeURIComponent(id)}`, { method: 'DELETE' }).catch(
      (err) => {
        setConsultations(prevConsultations);
        reportMutationError(err, 'Չհաջողվեց ջնջել խորհրդատվությունը');
      }
    );
  };

  const saveTestimonial = (item: AdminTestimonialItem) => {
    const prevTestimonials = testimonials;
    const exists = testimonials.some((t) => t.id === item.id);
    setTestimonials((prev) =>
      exists ? prev.map((t) => (t.id === item.id ? item : t)) : [item, ...prev]
    );
    if (!isAdminMode) return;
    const endpoint = exists
      ? `/api/v1/testimonials/${encodeURIComponent(item.id)}`
      : '/api/v1/testimonials';
    apiRequest<{ testimonial?: AdminTestimonialItem }>(endpoint, {
      method: exists ? 'PATCH' : 'POST',
      body: {
        ...item,
        caseLabel: item.caseTitle,
        active: item.isActive !== false,
      },
    })
      .then((res) => {
        if (res.testimonial) {
          const normalized = {
            ...res.testimonial,
            avatar: res.testimonial.avatar ? resolveMediaUrl(res.testimonial.avatar) : item.avatar,
          };
          setTestimonials((prev) => prev.map((t) => (t.id === item.id ? normalized : t)));
        }
      })
      .catch((err) => {
        setTestimonials(prevTestimonials);
        reportMutationError(err, 'Չհաջողվեց պահպանել կարծիքը');
      });
  };

  const approveTestimonial = async (id: string) => {
    if (!isAdminMode) return;
    const prevTestimonials = testimonials;
    setTestimonials((prev) =>
      prev.map((t) => (t.id === id ? { ...t, isActive: true } : t))
    );
    try {
      await apiRequest(`/api/v1/testimonials/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        body: { active: true },
      });
    } catch (err) {
      setTestimonials(prevTestimonials);
      reportMutationError(err, 'Չհաջողվեց հաստատել կարծիքը');
      throw err;
    }
  };

  const deleteTestimonial = (id: string) => {
    const prevTestimonials = testimonials;
    setTestimonials((prev) => prev.filter((t) => t.id !== id));
    if (!isAdminMode) return;
    apiRequest(`/api/v1/testimonials/${encodeURIComponent(id)}`, { method: 'DELETE' }).catch(
      (err) => {
        setTestimonials(prevTestimonials);
        reportMutationError(err, 'Չհաջողվեց ջնջել կարծիքը');
      }
    );
  };

  const saveFaq = (item: AdminFaqItem) => {
    const prevFaqs = faqs;
    const exists = faqs.some((f) => f.id === item.id);
    setFaqs((prev) => (exists ? prev.map((f) => (f.id === item.id ? item : f)) : [...prev, item]));
    if (!isAdminMode) return;
    const endpoint = exists ? `/api/v1/faq/${encodeURIComponent(item.id)}` : '/api/v1/faq';
    apiRequest<{ faq?: AdminFaqItem }>(endpoint, {
      method: exists ? 'PATCH' : 'POST',
      body: item,
    })
      .then((res) => {
        if (res.faq) {
          setFaqs((prev) => prev.map((f) => (f.id === item.id ? res.faq! : f)));
        }
      })
      .catch((err) => {
        setFaqs(prevFaqs);
        reportMutationError(err, 'Չհաջողվեց պահպանել հարցը');
      });
  };

  const deleteFaq = (id: string) => {
    const prevFaqs = faqs;
    setFaqs((prev) => prev.filter((f) => f.id !== id));
    if (!isAdminMode) return;
    apiRequest(`/api/v1/faq/${encodeURIComponent(id)}`, { method: 'DELETE' }).catch((err) => {
      setFaqs(prevFaqs);
      reportMutationError(err, 'Չհաջողվեց ջնջել հարցը');
    });
  };

  const updateSettings = (next: Partial<AdminSiteSettings>) => {
    if (!isAdminMode) return;
    const prevSettings = settings;
    setSettings((prev) => ({ ...prev, ...next }));
    apiRequest('/api/v1/site-settings', {
      method: 'POST',
      body: next,
    }).catch((err) => {
      setSettings(prevSettings);
      reportMutationError(err, 'Չհաջողվեց պահպանել կարգավորումները');
    });
  };

  const saveSettingsToDb: AdminStoreContextValue['saveSettingsToDb'] = async (next, files) => {
    if (!isAdminMode) {
      return { success: false, message: 'Unauthorized' };
    }
    setSettings((prev) => ({ ...prev, ...next }));
    try {
      const fileEntries = files
        ? (Object.entries(files) as Array<[SiteMediaSlot, File | undefined]>).filter(
            (entry): entry is [SiteMediaSlot, File] => Boolean(entry[1])
          )
        : [];

      let body: FormData | Partial<AdminSiteSettings> = next;
      if (fileEntries.length > 0) {
        const fd = new FormData();
        for (const [key, value] of Object.entries(next)) {
          if (value !== undefined && value !== null) {
            fd.append(key, String(value));
          }
        }
        for (const [slot, file] of fileEntries) {
          fd.append(slot, file);
        }
        body = fd;
      }

      const res = await apiRequest<{
        settings?: Record<string, unknown>;
        media?: Partial<SiteMediaMap>;
      }>('/api/v1/site-settings', {
        method: 'POST',
        body,
      });

      if (res.media && typeof res.media === 'object') {
        setMedia((prev) => mergeMediaMap(prev, res.media));
      }

      return { success: true, message: 'Կարգավորումները հաջողությամբ պահպանվեցին բազայում' };
    } catch (err) {
      const message =
        err instanceof Error && err.message ? err.message : 'Չհաջողվեց պահպանել բազայում';
      return {
        success: false,
        message,
      };
    }
  };

  const uploadSiteMedia: AdminStoreContextValue['uploadSiteMedia'] = async (slot, file) => {
    if (!isAdminMode) {
      return { success: false, message: 'Unauthorized' };
    }
    const fd = new FormData();
    fd.append(slot, file);
    try {
      const res = await apiRequest<{ media?: Partial<SiteMediaMap> }>('/api/v1/site-settings', {
        method: 'POST',
        body: fd,
      });
      let updatedUrl: string | undefined;
      if (res.media && typeof res.media === 'object') {
        setMedia((prev) => {
          const nextMedia = mergeMediaMap(prev, res.media);
          const slotToKey: Record<SiteMediaSlot, keyof SiteMediaMap> = {
            logo_img: 'logo',
            hero_doctor_img: 'heroDoctor',
            hero_clinic_img: 'heroClinic',
            specialist_img: 'specialist',
            diagnostic_img: 'diagnostic',
            about_clinic_img: 'aboutClinic',
            about_consult_img: 'aboutConsult',
          };
          updatedUrl = nextMedia[slotToKey[slot]];
          return nextMedia;
        });
      }
      return { success: true, message: 'Նկարը հաջողությամբ թարմացվեց', url: updatedUrl };
    } catch (err) {
      const message =
        err instanceof Error && err.message ? err.message : 'Չհաջողվեց վերբեռնել նկարը';
      return { success: false, message };
    }
  };

  const resetStore = () => {
    if (!isAdminMode) return;
    const prevSettings = settings;
    const defaults = { ...DEFAULT_ADMIN_SETTINGS };
    setSettings(defaults);
    apiRequest('/api/v1/site-settings', {
      method: 'POST',
      body: defaults,
    })
      .then(() => showToast('success', 'Կարգավորումները վերականգնվեցին'))
      .catch((err) => {
        setSettings(prevSettings);
        reportMutationError(err, 'Չհաջողվեց վերականգնել կարգավորումները');
      });
  };

  return (
    <AdminStoreContext.Provider
      value={{
        activePage,
        setActivePage,
        activeSection,
        setActiveSection,
        toast,
        showToast,
        dismissToast,
        searchQuery,
        setSearchQuery,
        bookings,
        inquiries,
        services,
        consultations,
        testimonials,
        faqs,
        settings,
        media,
        addBooking,
        updateBookingStatus,
        deleteBooking,
        toggleInquiryAnswered,
        deleteInquiry,
        saveService,
        deleteService,
        saveConsultation,
        deleteConsultation,
        saveTestimonial,
        approveTestimonial,
        deleteTestimonial,
        saveFaq,
        deleteFaq,
        updateSettings,
        saveSettingsToDb,
        uploadSiteMedia,
        resetStore,
      }}
    >
      {children}
    </AdminStoreContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAdminStore() {
  const ctx = useContext(AdminStoreContext);
  if (!ctx) throw new Error('useAdminStore must be used inside AdminStoreProvider');
  return ctx;
}
