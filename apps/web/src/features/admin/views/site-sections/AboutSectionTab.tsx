import { Award, CheckCircle2, Clock, HeartHandshake, ShieldCheck, UserCheck } from 'lucide-react';
import { getSettingLimit } from '@/features/admin/constants/fieldLimits';
import type { SiteMediaMap, SiteMediaSlot } from '@/features/admin/context/AdminStoreContext';
import type { AdminSiteSettings } from '@/features/admin/types';
import { LimitedInput, LimitedTextarea } from './LimitedField';
import { PhotoSlotBox } from './PhotoSlotBox';
import type { SectionTabId, UpdateFieldFn } from './shared';

interface AboutSectionTabProps {
  current: AdminSiteSettings;
  media: SiteMediaMap;
  updateField: UpdateFieldFn;
  onPhotoUpload: (slot: SiteMediaSlot, file: File) => Promise<void>;
  uploadingSlot: SiteMediaSlot | null;
  onNavigateTab: (tab: SectionTabId) => void;
}

const ABOUT_FEATURES = [
  { icon: HeartHandshake, tKey: 'aboutFeat1Title', dKey: 'aboutFeat1Desc' },
  { icon: UserCheck, tKey: 'aboutFeat2Title', dKey: 'aboutFeat2Desc' },
  { icon: ShieldCheck, tKey: 'aboutFeat3Title', dKey: 'aboutFeat3Desc' },
] as const;

export function AboutSectionTab({
  current,
  media,
  updateField,
  onPhotoUpload,
  uploadingSlot,
  onNavigateTab,
}: AboutSectionTabProps) {
  return (
    <div className="rounded-[28px] bg-white p-5 sm:p-7 border border-slate-200/80 shadow-xs">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-6 space-y-3.5">
          <LimitedInput
            wrapperClassName="max-w-[200px]"
            value={current.aboutTag}
            maxLength={getSettingLimit('aboutTag')}
            onValueChange={(v) => updateField('aboutTag', v)}
            className="text-xs font-extrabold uppercase tracking-wider text-[#02B0AF]"
          />
          <LimitedInput
            value={current.aboutTitle}
            maxLength={getSettingLimit('aboutTitle')}
            onValueChange={(v) => updateField('aboutTitle', v)}
            className="text-xl sm:text-2xl font-black text-[#112327]"
          />
          <LimitedTextarea
            rows={4}
            value={current.specialistSubtitle}
            maxLength={getSettingLimit('specialistSubtitle')}
            onValueChange={(v) => updateField('specialistSubtitle', v)}
            className="text-xs sm:text-sm text-slate-600 leading-relaxed"
          />

          <div className="space-y-3 pt-1">
            {ABOUT_FEATURES.map(({ icon: Icon, tKey, dKey }) => (
              <div key={tKey} className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#e6f7f5] text-[#02B0AF]">
                  <Icon className="h-5 w-5" />
                </div>
                <div className="flex-1 space-y-1.5">
                  <LimitedInput
                    value={current[tKey]}
                    maxLength={getSettingLimit(tKey)}
                    onValueChange={(v) => updateField(tKey, v)}
                    className="text-sm font-bold text-[#112327]"
                  />
                  <LimitedTextarea
                    rows={2}
                    value={current[dKey]}
                    maxLength={getSettingLimit(dKey)}
                    onValueChange={(v) => updateField(dKey, v)}
                    className="text-xs text-slate-500"
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-teal-200/80 bg-[#f4fbfa] p-4 space-y-3">
            <div className="flex items-start gap-3.5">
              <PhotoSlotBox
                src={media.specialist}
                slot="specialist_img"
                label="Բժշկի նկար"
                compact
                className="h-16 w-16 shrink-0 rounded-2xl border-2 border-white shadow-sm"
                imgClassName="h-full w-full object-cover object-top"
                onUpload={onPhotoUpload}
                uploadingSlot={uploadingSlot}
              />
              <div className="flex-1 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#02B0AF]/15 px-2 py-0.5 text-[10px] font-extrabold text-[#008587]">
                    <Award className="h-3 w-3" />
                    Գլխավոր մասնագետ
                  </span>
                  <LimitedInput
                    wrapperClassName="w-36"
                    value={current.specialistExpBadge}
                    maxLength={getSettingLimit('specialistExpBadge')}
                    onValueChange={(v) => updateField('specialistExpBadge', v)}
                    className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold text-slate-700"
                  />
                </div>
                <LimitedInput
                  value={current.specialistName}
                  maxLength={getSettingLimit('specialistName')}
                  onValueChange={(v) => updateField('specialistName', v)}
                  className="text-sm font-black text-[#112327]"
                />
                <LimitedInput
                  value={current.specialistRole}
                  maxLength={getSettingLimit('specialistRole')}
                  onValueChange={(v) => updateField('specialistRole', v)}
                  className="text-xs font-semibold text-slate-500"
                />
              </div>
            </div>

            <div className="pt-2 border-t border-teal-100 space-y-1.5">
              {(['specialistCred1', 'specialistCred2', 'specialistCred3'] as const).map((ck) => (
                <div key={ck} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-2 h-3.5 w-3.5 text-[#02B0AF] shrink-0" />
                  <LimitedInput
                    wrapperClassName="flex-1"
                    value={current[ck]}
                    maxLength={getSettingLimit(ck)}
                    onValueChange={(v) => updateField(ck, v)}
                    className="text-xs font-medium text-slate-700"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 space-y-4">
          <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#008587]">
            «Մեր մասին» բաժնի աջ կողմի նկարները
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <div className="text-[11px] font-bold text-slate-500 mb-1.5">
                1. Հիմնական մեծ նկար
              </div>
              <PhotoSlotBox
                src={media.aboutClinic}
                slot="about_clinic_img"
                label="Կլինիկայի նկար"
                className="h-[260px] rounded-3xl border border-slate-200 bg-slate-100 shadow-sm"
                onUpload={onPhotoUpload}
                uploadingSlot={uploadingSlot}
              />
            </div>

            <div className="flex flex-col justify-between gap-4">
              <div>
                <div className="text-[11px] font-bold text-slate-500 mb-1.5">
                  2. Փոքր վերադրված քարտի նկար
                </div>
                <div className="rounded-3xl overflow-hidden border-2 border-slate-200 bg-white shadow-sm">
                  <PhotoSlotBox
                    src={media.aboutConsult}
                    slot="about_consult_img"
                    label="Խորհրդատվության նկար"
                    className="h-[145px] bg-slate-100"
                    onUpload={onPhotoUpload}
                    uploadingSlot={uploadingSlot}
                  />
                  <div className="bg-[#112327] p-2">
                    <LimitedInput
                      dark
                      value={current.aboutVideoBadge}
                      maxLength={getSettingLimit('aboutVideoBadge')}
                      onValueChange={(v) => updateField('aboutVideoBadge', v)}
                      className="text-center text-[11px] font-bold uppercase"
                    />
                  </div>
                </div>
              </div>

              <div className="rounded-2xl bg-[#02B0AF] text-white p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5" />
                    Աշխատանքային ժամեր
                  </span>
                  <button
                    type="button"
                    onClick={() => onNavigateTab('contacts')}
                    className="text-[10.5px] font-bold underline cursor-pointer text-teal-100 hover:text-white"
                  >
                    Փոխել
                  </button>
                </div>
                <div className="text-[11px] space-y-1 text-teal-50">
                  <div className="flex justify-between">
                    <span>Երկ – Ուրբ</span>
                    <span className="font-bold text-white">{current.hoursWeekdays}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Շաբաթ</span>
                    <span className="font-bold text-white">{current.hoursSaturday}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Կիրակի</span>
                    <span className="font-bold text-white">{current.hoursSunday}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
