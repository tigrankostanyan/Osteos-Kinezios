import { useEffect, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { TwoFactorSetupCard } from '@/features/admin/auth/TwoFactorSetupCard';
import { AdminPageHeader } from '@/features/admin/components/ui/AdminPageHeader';
import { useAdminStore } from '@/features/admin/context/AdminStoreContext';
import type { AdminSiteSettings } from '@/features/admin/types';
import { ContactsSettingsCard } from './settings/ContactsSettingsCard';
import { SpecialistAndContactsModals } from './settings/SpecialistAndContactsModals';
import { SpecialistSettingsCard } from './settings/SpecialistSettingsCard';
import { TelegramNotificationCard } from './settings/TelegramNotificationCard';

type EditModalType = 'specialist' | 'contacts' | null;

const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_IMAGE_BYTES = 10 * 1024 * 1024;

export function SettingsView() {
  const { settings, media, saveSettingsToDb, uploadSiteMedia, resetStore, showToast } =
    useAdminStore();
  const [activeModal, setActiveModal] = useState<EditModalType>(null);
  const [draft, setDraft] = useState<Partial<AdminSiteSettings>>({});
  const [isSavingModal, setIsSavingModal] = useState(false);

  const [specialistPhotoFile, setSpecialistPhotoFile] = useState<File | null>(null);
  const [specialistPhotoPreview, setSpecialistPhotoPreview] = useState<string | null>(null);
  const [isUploadingQuickPhoto, setIsUploadingQuickPhoto] = useState(false);
  const [photoFeedback, setPhotoFeedback] = useState<{
    type: 'error' | 'success';
    text: string;
  } | null>(null);

  const quickFileInputRef = useRef<HTMLInputElement>(null);
  const modalFileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      if (specialistPhotoPreview) {
        URL.revokeObjectURL(specialistPhotoPreview);
      }
    };
  }, [specialistPhotoPreview]);

  const clearStagedPhoto = () => {
    if (specialistPhotoPreview) {
      URL.revokeObjectURL(specialistPhotoPreview);
    }
    setSpecialistPhotoFile(null);
    setSpecialistPhotoPreview(null);
    if (modalFileInputRef.current) {
      modalFileInputRef.current.value = '';
    }
  };

  const validateImageFile = (file: File): string | null => {
    if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
      return 'Թույլատրվում են միայն JPG, PNG կամ WebP նկարներ';
    }
    if (file.size > MAX_IMAGE_BYTES) {
      return 'Նկարի չափը չպետք է գերազանցի 10 ՄԲ-ը';
    }
    return null;
  };

  const handleQuickPhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const validationError = validateImageFile(file);
    if (validationError) {
      showToast('error', validationError);
      return;
    }

    setIsUploadingQuickPhoto(true);
    try {
      const res = await uploadSiteMedia('specialist_img', file);
      if (res.success) {
        showToast('success', 'Նկարը հաջողությամբ թարմացվեց');
      } else {
        showToast('error', res.message);
      }
    } finally {
      setIsUploadingQuickPhoto(false);
    }
  };

  const handleModalPhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validationError = validateImageFile(file);
    if (validationError) {
      setPhotoFeedback({ type: 'error', text: validationError });
      e.target.value = '';
      return;
    }

    setPhotoFeedback(null);
    if (specialistPhotoPreview) {
      URL.revokeObjectURL(specialistPhotoPreview);
    }
    setSpecialistPhotoFile(file);
    setSpecialistPhotoPreview(URL.createObjectURL(file));
  };

  const closeModal = () => {
    setActiveModal(null);
    clearStagedPhoto();
    setPhotoFeedback(null);
  };

  const openModal = (modal: Exclude<EditModalType, null>) => {
    setPhotoFeedback(null);
    clearStagedPhoto();
    if (modal === 'specialist') {
      setDraft({
        specialistName: settings.specialistName,
        specialistRole: settings.specialistRole,
        specialistSubtitle: settings.specialistSubtitle,
      });
    } else if (modal === 'contacts') {
      setDraft({
        phoneDisplay: settings.phoneDisplay,
        email: settings.email,
        address: settings.address,
        hoursWeekdays: settings.hoursWeekdays,
        hoursSaturday: settings.hoursSaturday,
        hoursSunday: settings.hoursSunday,
      });
    }
    setActiveModal(modal);
  };

  const handleSaveModal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSavingModal) return;
    setIsSavingModal(true);
    setPhotoFeedback(null);
    try {
      const files =
        activeModal === 'specialist' && specialistPhotoFile
          ? { specialist_img: specialistPhotoFile }
          : undefined;
      const res = await saveSettingsToDb(draft, files);
      if (!res.success) {
        showToast('error', res.message);
        return;
      }
      showToast('success', 'Փոփոխությունները հաջողությամբ պահպանվեցին');
      closeModal();
    } finally {
      setIsSavingModal(false);
    }
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Կարգավորումներ"
        subtitle="Անվտանգություն (2FA), գլխավոր մասնագետի պրոֆիլ և կլինիկայի կոնտակտային տվյալներ"
        extra={
          <button
            type="button"
            onClick={resetStore}
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/90 bg-white px-4 py-2.5 text-xs font-bold text-slate-600 shadow-2xs hover:border-rose-300 hover:text-rose-600 transition-colors cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Վերականգնել նախնականը</span>
          </button>
        }
      />

      <TelegramNotificationCard />

      <TwoFactorSetupCard />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6 items-stretch">
        <SpecialistSettingsCard
          settings={settings}
          specialistPhotoUrl={media.specialist}
          quickFileInputRef={quickFileInputRef}
          isUploadingQuickPhoto={isUploadingQuickPhoto}
          photoFeedback={photoFeedback}
          showFeedback={activeModal !== 'specialist'}
          onQuickPhotoChange={handleQuickPhotoChange}
          onEdit={() => openModal('specialist')}
        />
        <ContactsSettingsCard settings={settings} onEdit={() => openModal('contacts')} />
      </div>

      <SpecialistAndContactsModals
        activeModal={activeModal}
        settings={settings}
        draft={draft}
        setDraft={setDraft}
        specialistPhotoUrl={media.specialist}
        specialistPhotoFile={specialistPhotoFile}
        specialistPhotoPreview={specialistPhotoPreview}
        photoFeedback={photoFeedback}
        modalFileInputRef={modalFileInputRef}
        isSavingModal={isSavingModal}
        onModalPhotoChange={handleModalPhotoChange}
        onClearStagedPhoto={clearStagedPhoto}
        onCloseSpecialist={closeModal}
        onCloseContacts={() => setActiveModal(null)}
        onSubmit={handleSaveModal}
      />
    </div>
  );
}
