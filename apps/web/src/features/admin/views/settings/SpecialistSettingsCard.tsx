import type { ChangeEvent, RefObject } from 'react';
import { Camera, Edit3, Loader2, Stethoscope } from 'lucide-react';
import { AdminBadge } from '@/features/admin/components/ui/AdminBadge';
import type { AdminSiteSettings } from '@/features/admin/types';

interface SpecialistSettingsCardProps {
  settings: AdminSiteSettings;
  specialistPhotoUrl: string;
  quickFileInputRef: RefObject<HTMLInputElement>;
  isUploadingQuickPhoto: boolean;
  photoFeedback: { type: 'error' | 'success'; text: string } | null;
  showFeedback: boolean;
  onQuickPhotoChange: (e: ChangeEvent<HTMLInputElement>) => void;
  onEdit: () => void;
}

export function SpecialistSettingsCard({
  settings,
  specialistPhotoUrl,
  quickFileInputRef,
  isUploadingQuickPhoto,
  photoFeedback,
  showFeedback,
  onQuickPhotoChange,
  onEdit,
}: SpecialistSettingsCardProps) {
  return (
    <div className="rounded-[24px] bg-white p-5 sm:p-6 border border-slate-200/75 shadow-[0_4px_20px_rgba(12,35,44,0.03)] flex flex-col justify-between">
      <div>
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-teal-50/90 text-[#02B0AF] shadow-2xs">
              <Stethoscope className="h-5 w-5 stroke-[2]" />
            </div>
            <div className="min-w-0">
              <h3 className="text-base sm:text-[17px] font-black text-[#112327] tracking-tight truncate">
                Գլխավոր մասնագետ
              </h3>
              <p className="text-[11.5px] font-medium text-slate-400 truncate">
                Մասնագետի տվյալները և նկարագրությունը
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onEdit}
            className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-[#02B0AF] hover:text-white transition-colors cursor-pointer shrink-0"
          >
            <Edit3 className="h-3.5 w-3.5" />
            <span>Խմբագրել</span>
          </button>
        </div>

        <div className="rounded-[20px] bg-[#F8FAFC] border border-slate-200/70 p-4 sm:p-5">
          <div className="flex items-center gap-3.5">
            <div className="relative shrink-0">
              <input
                ref={quickFileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={onQuickPhotoChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => quickFileInputRef.current?.click()}
                disabled={isUploadingQuickPhoto}
                title="Փոխել մասնագետի նկարը"
                className="group relative block h-14 w-14 sm:h-16 sm:w-16 rounded-full overflow-hidden ring-2 ring-[#02B0AF]/30 hover:ring-[#02B0AF] transition-all cursor-pointer disabled:opacity-70"
              >
                <img
                  src={specialistPhotoUrl}
                  alt={settings.specialistName}
                  className="absolute inset-0 h-full w-full object-cover object-top"
                />
                <span
                  className={`absolute inset-0 flex items-center justify-center bg-[#0c232c]/50 text-white transition-opacity ${
                    isUploadingQuickPhoto ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                  }`}
                >
                  {isUploadingQuickPhoto ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Camera className="h-4 w-4" />
                  )}
                </span>
              </button>
              <button
                type="button"
                onClick={() => quickFileInputRef.current?.click()}
                disabled={isUploadingQuickPhoto}
                aria-label="Փոխել նկարը"
                className="absolute -bottom-0.5 -right-0.5 flex h-6 w-6 items-center justify-center rounded-full bg-[#02B0AF] text-white ring-2 ring-white shadow-xs hover:bg-[#019897] transition-colors cursor-pointer"
              >
                <Camera className="h-3 w-3" />
              </button>
            </div>
            <div className="min-w-0">
              <AdminBadge label="Բժիշկ-կինեզիոթերապևտ" tone="teal" className="mb-1" />
              <h4 className="text-sm sm:text-base font-black text-[#112327] truncate">
                {settings.specialistName}
              </h4>
              <p className="text-xs font-bold text-[#02B0AF] truncate mt-0.5">
                {settings.specialistRole}
              </p>
            </div>
          </div>

          {photoFeedback && showFeedback && (
            <p
              className={`mt-2.5 text-[11.5px] font-semibold ${
                photoFeedback.type === 'error' ? 'text-rose-600' : 'text-emerald-600'
              }`}
            >
              {photoFeedback.text}
            </p>
          )}

          <p className="mt-3.5 pt-3.5 border-t border-slate-200/60 text-xs text-slate-500 font-medium leading-relaxed line-clamp-3">
            {settings.specialistSubtitle}
          </p>
        </div>
      </div>
    </div>
  );
}
