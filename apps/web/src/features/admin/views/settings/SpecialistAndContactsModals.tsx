import type { ChangeEvent, Dispatch, FormEvent, RefObject, SetStateAction } from 'react';
import { Upload } from 'lucide-react';
import { AdminInput, AdminTextarea } from '@/features/admin/components/ui/AdminFormField';
import { AdminModal } from '@/features/admin/components/ui/AdminModal';
import { getSettingLimit } from '@/features/admin/constants/fieldLimits';
import type { AdminSiteSettings } from '@/features/admin/types';

interface SpecialistAndContactsModalsProps {
  activeModal: 'specialist' | 'contacts' | null;
  settings: AdminSiteSettings;
  draft: Partial<AdminSiteSettings>;
  setDraft: Dispatch<SetStateAction<Partial<AdminSiteSettings>>>;
  specialistPhotoUrl: string;
  specialistPhotoFile: File | null;
  specialistPhotoPreview: string | null;
  photoFeedback: { type: 'error' | 'success'; text: string } | null;
  modalFileInputRef: RefObject<HTMLInputElement>;
  isSavingModal: boolean;
  onModalPhotoChange: (e: ChangeEvent<HTMLInputElement>) => void;
  onClearStagedPhoto: () => void;
  onCloseSpecialist: () => void;
  onCloseContacts: () => void;
  onSubmit: (e: FormEvent) => void;
}

export function SpecialistAndContactsModals({
  activeModal,
  settings,
  draft,
  setDraft,
  specialistPhotoUrl,
  specialistPhotoFile,
  specialistPhotoPreview,
  photoFeedback,
  modalFileInputRef,
  isSavingModal,
  onModalPhotoChange,
  onClearStagedPhoto,
  onCloseSpecialist,
  onCloseContacts,
  onSubmit,
}: SpecialistAndContactsModalsProps) {
  return (
    <>
      <AdminModal
        open={activeModal === 'specialist'}
        title="Գլխավոր մասնագետի տվյալներ"
        subtitle="Խմբագրեք բժիշկ-մասնագետի նկարը, անունը, կոչումը և բաժնի նկարագրությունը"
        onClose={onCloseSpecialist}
      >
        <form onSubmit={onSubmit} className="space-y-3.5">
          <div className="flex items-center gap-4 rounded-2xl border border-slate-200/80 bg-[#F8FAFC] p-3.5">
            <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full ring-2 ring-[#02B0AF]/35 bg-white">
              <img
                src={specialistPhotoPreview ?? specialistPhotoUrl}
                alt={draft.specialistName ?? settings.specialistName}
                className="absolute inset-0 h-full w-full object-cover object-top"
              />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-xs font-bold text-[#112327]">Մասնագետի նկար</div>
              <p className="text-[11px] font-medium text-slate-400 mt-0.5">
                JPG, PNG կամ WebP (մինչև 10 ՄԲ)
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <input
                  ref={modalFileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={onModalPhotoChange}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => modalFileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white border border-slate-200 px-3 py-1.5 text-[11.5px] font-bold text-slate-700 hover:border-[#02B0AF] hover:text-[#02B0AF] transition-colors cursor-pointer"
                >
                  <Upload className="h-3.5 w-3.5" />
                  <span>{specialistPhotoFile ? 'Ընտրել այլ նկար' : 'Փոխել նկարը'}</span>
                </button>
                {specialistPhotoFile && (
                  <button
                    type="button"
                    onClick={onClearStagedPhoto}
                    className="text-[11.5px] font-semibold text-slate-400 hover:text-rose-500 transition-colors cursor-pointer"
                  >
                    Չեղարկել
                  </button>
                )}
              </div>
              {photoFeedback && (
                <p
                  className={`mt-1.5 text-[11px] font-semibold ${
                    photoFeedback.type === 'error' ? 'text-rose-600' : 'text-emerald-600'
                  }`}
                >
                  {photoFeedback.text}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 xs:grid-cols-2 gap-3">
            <AdminInput
              label="Մասնագետի անուն"
              value={draft.specialistName ?? settings.specialistName}
              maxLength={getSettingLimit('specialistName')}
              onChange={(e) =>
                setDraft((prev) => ({
                  ...prev,
                  specialistName: e.target.value.slice(0, getSettingLimit('specialistName')),
                }))
              }
            />
            <AdminInput
              label="Մասնագիտական կոչում"
              value={draft.specialistRole ?? settings.specialistRole}
              maxLength={getSettingLimit('specialistRole')}
              onChange={(e) =>
                setDraft((prev) => ({
                  ...prev,
                  specialistRole: e.target.value.slice(0, getSettingLimit('specialistRole')),
                }))
              }
            />
          </div>

          <AdminTextarea
            label="Մասնագետի բաժնի նկարագրություն"
            rows={4}
            value={draft.specialistSubtitle ?? settings.specialistSubtitle}
            maxLength={getSettingLimit('specialistSubtitle')}
            onChange={(e) =>
              setDraft((prev) => ({
                ...prev,
                specialistSubtitle: e.target.value.slice(0, getSettingLimit('specialistSubtitle')),
              }))
            }
          />

          <button
            type="submit"
            disabled={isSavingModal}
            className="w-full rounded-full bg-gradient-to-r from-[#019897] via-[#02B0AF] to-[#00c5c3] py-3 text-xs sm:text-sm font-bold text-white shadow-[0_6px_18px_rgba(2,176,175,0.3)] hover:brightness-105 disabled:opacity-60 cursor-pointer"
          >
            {isSavingModal ? 'Պահպանվում է...' : 'Պահպանել փոփոխությունները'}
          </button>
        </form>
      </AdminModal>

      <AdminModal
        open={activeModal === 'contacts'}
        title="Կոնտակտներ և Աշխատանքային ժամեր"
        subtitle="Խմբագրեք կլինիկայի հեռախոսահամարը, հասցեն և աշխատանքային ժամերը"
        onClose={onCloseContacts}
      >
        <form onSubmit={onSubmit} className="space-y-3.5">
          <div className="grid grid-cols-1 xs:grid-cols-2 gap-3">
            <AdminInput
              label="Հեռախոսահամար"
              value={draft.phoneDisplay ?? settings.phoneDisplay}
              maxLength={getSettingLimit('phoneDisplay')}
              onChange={(e) =>
                setDraft((prev) => ({
                  ...prev,
                  phoneDisplay: e.target.value.slice(0, getSettingLimit('phoneDisplay')),
                }))
              }
            />
            <AdminInput
              label="Էլ. փոստ"
              value={draft.email ?? settings.email}
              maxLength={getSettingLimit('email')}
              onChange={(e) =>
                setDraft((prev) => ({
                  ...prev,
                  email: e.target.value.slice(0, getSettingLimit('email')),
                }))
              }
            />
          </div>

          <AdminInput
            label="Կլինիկայի հասցե"
            value={draft.address ?? settings.address}
            maxLength={getSettingLimit('address')}
            onChange={(e) =>
              setDraft((prev) => ({
                ...prev,
                address: e.target.value.slice(0, getSettingLimit('address')),
              }))
            }
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <AdminInput
              label="Երկ – Ուրբ ժամեր"
              value={draft.hoursWeekdays ?? settings.hoursWeekdays}
              maxLength={getSettingLimit('hoursWeekdays')}
              onChange={(e) =>
                setDraft((prev) => ({
                  ...prev,
                  hoursWeekdays: e.target.value.slice(0, getSettingLimit('hoursWeekdays')),
                }))
              }
            />
            <AdminInput
              label="Շաբաթ ժամեր"
              value={draft.hoursSaturday ?? settings.hoursSaturday}
              maxLength={getSettingLimit('hoursSaturday')}
              onChange={(e) =>
                setDraft((prev) => ({
                  ...prev,
                  hoursSaturday: e.target.value.slice(0, getSettingLimit('hoursSaturday')),
                }))
              }
            />
            <AdminInput
              label="Կիրակի"
              value={draft.hoursSunday ?? settings.hoursSunday}
              maxLength={getSettingLimit('hoursSunday')}
              onChange={(e) =>
                setDraft((prev) => ({
                  ...prev,
                  hoursSunday: e.target.value.slice(0, getSettingLimit('hoursSunday')),
                }))
              }
            />
          </div>

          <button
            type="submit"
            disabled={isSavingModal}
            className="w-full rounded-full bg-gradient-to-r from-[#019897] via-[#02B0AF] to-[#00c5c3] py-3 text-xs sm:text-sm font-bold text-white shadow-[0_6px_18px_rgba(2,176,175,0.3)] hover:brightness-105 disabled:opacity-60 cursor-pointer"
          >
            {isSavingModal ? 'Պահպանվում է...' : 'Պահպանել փոփոխությունները'}
          </button>
        </form>
      </AdminModal>
    </>
  );
}
