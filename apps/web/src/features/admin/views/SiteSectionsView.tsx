import { useState } from 'react';
import { Loader2, Save } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { AdminPageHeader } from '@/features/admin/components/ui/AdminPageHeader';
import {
  useAdminStore,
  type SiteMediaSlot,
} from '@/features/admin/context/AdminStoreContext';
import type { AdminSectionId, AdminSiteSettings } from '@/features/admin/types';
import { AboutSectionTab } from './site-sections/AboutSectionTab';
import { ComparisonSectionTab } from './site-sections/ComparisonSectionTab';
import { ContactsSectionTab } from './site-sections/ContactsSectionTab';
import { DiagnosticSectionTab } from './site-sections/DiagnosticSectionTab';
import { HeroSectionTab } from './site-sections/HeroSectionTab';

const SECTION_META: Record<AdminSectionId, { title: string; subtitle: string }> = {
  hero: {
    title: 'Գլխավոր հատված (Hero)',
    subtitle: 'Խմբագրեք գլխավոր էկրանի վերնագրերը, նկարները, կոճակները և թվային ցուցանիշները',
  },
  diagnostic: {
    title: 'Գնահատում',
    subtitle: 'Խմբագրեք գնահատման բաժնի նկարը, քարտերը և բուժման 3 փուլերը',
  },
  comparison: {
    title: 'Գներ և համեմատություն',
    subtitle: 'Կառավարեք գների համեմատության բաժնի տեքստերը, գները և առավելությունները',
  },
  about: {
    title: 'Մեր մասին',
    subtitle: 'Խմբագրեք կլինիկայի նկարագրությունը, գլխավոր մասնագետի տվյալները և նկարները',
  },
  contacts: {
    title: 'Կոնտակտներ և Լոգո',
    subtitle: 'Թարմացրեք լոգոն, բրենդի անվանումը, հեռախոսահամարը, հասցեն և աշխատանքային ժամերը',
  },
};

const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_IMAGE_BYTES = 10 * 1024 * 1024;

export function SiteSectionsView() {
  const {
    settings,
    media,
    activeSection,
    setActiveSection,
    saveSettingsToDb,
    uploadSiteMedia,
    showToast,
  } = useAdminStore();

  const [draft, setDraft] = useState<AdminSiteSettings>(settings);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploadingSlot, setUploadingSlot] = useState<SiteMediaSlot | null>(null);

  const current = dirty ? draft : settings;
  const meta = SECTION_META[activeSection];

  const updateField = <K extends keyof AdminSiteSettings>(key: K, value: AdminSiteSettings[K]) => {
    setDraft((prev) => ({ ...(dirty ? prev : settings), [key]: value }));
    setDirty(true);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await saveSettingsToDb(current);
      if (res.success) {
        setDirty(false);
        showToast('success', 'Փոփոխությունները պահպանվեցին և արդեն երևում են կայքում');
      } else {
        showToast('error', res.message);
      }
    } finally {
      setSaving(false);
    }
  };

  const handlePhotoUpload = async (slot: SiteMediaSlot, file: File) => {
    if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
      showToast('error', 'Թույլատրվում են միայն JPG, PNG կամ WebP նկարներ');
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      showToast('error', 'Նկարի չափը չպետք է գերազանցի 10 ՄԲ-ը');
      return;
    }
    setUploadingSlot(slot);
    try {
      const res = await uploadSiteMedia(slot, file);
      if (res.success) {
        showToast('success', 'Նկարը հաջողությամբ թարմացվեց կայքում');
      } else {
        showToast('error', res.message);
      }
    } finally {
      setUploadingSlot(null);
    }
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title={meta.title}
        subtitle={meta.subtitle}
        extra={
          <button
            type="button"
            disabled={saving || !dirty}
            onClick={handleSave}
            className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs sm:text-sm font-bold transition-all cursor-pointer ${
              dirty
                ? 'bg-gradient-to-r from-[#019897] via-[#02B0AF] to-[#00c5c3] text-white shadow-[0_6px_18px_rgba(2,176,175,0.35)] hover:brightness-105'
                : 'bg-slate-100 text-slate-400 cursor-not-allowed'
            }`}
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            <span>{saving ? 'Պահպանվում է...' : dirty ? 'Պահպանել կայքում' : 'Պահպանված է'}</span>
          </button>
        }
      />

      <AnimatePresence mode="wait">
        <motion.div
          key={activeSection}
          initial={{ opacity: 0, y: 14, scale: 0.995 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -8, scale: 0.996 }}
          transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
        >
          {activeSection === 'hero' && (
            <HeroSectionTab
              current={current}
              media={media}
              updateField={updateField}
              onPhotoUpload={handlePhotoUpload}
              uploadingSlot={uploadingSlot}
            />
          )}

          {activeSection === 'diagnostic' && (
            <DiagnosticSectionTab
              current={current}
              media={media}
              updateField={updateField}
              onPhotoUpload={handlePhotoUpload}
              uploadingSlot={uploadingSlot}
            />
          )}

          {activeSection === 'comparison' && (
            <ComparisonSectionTab current={current} updateField={updateField} />
          )}

          {activeSection === 'about' && (
            <AboutSectionTab
              current={current}
              media={media}
              updateField={updateField}
              onPhotoUpload={handlePhotoUpload}
              uploadingSlot={uploadingSlot}
              onNavigateTab={setActiveSection}
            />
          )}

          {activeSection === 'contacts' && (
            <ContactsSectionTab
              current={current}
              media={media}
              updateField={updateField}
              onPhotoUpload={handlePhotoUpload}
              uploadingSlot={uploadingSlot}
            />
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
