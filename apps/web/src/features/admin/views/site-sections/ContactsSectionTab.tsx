import { Mail, MapPin, Phone } from 'lucide-react';
import { getSettingLimit } from '@/features/admin/constants/fieldLimits';
import type { SiteMediaMap, SiteMediaSlot } from '@/features/admin/context/AdminStoreContext';
import type { AdminSiteSettings } from '@/features/admin/types';
import { LimitedInput, LimitedTextarea } from './LimitedField';
import { PhotoSlotBox } from './PhotoSlotBox';
import type { UpdateFieldFn } from './shared';

interface ContactsSectionTabProps {
  current: AdminSiteSettings;
  media: SiteMediaMap;
  updateField: UpdateFieldFn;
  onPhotoUpload: (slot: SiteMediaSlot, file: File) => Promise<void>;
  uploadingSlot: SiteMediaSlot | null;
}

export function ContactsSectionTab({
  current,
  media,
  updateField,
  onPhotoUpload,
  uploadingSlot,
}: ContactsSectionTabProps) {
  return (
    <div className="space-y-5">
      <div className="rounded-[24px] bg-white p-5 sm:p-6 border border-slate-200/80 shadow-xs space-y-4">
        <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#008587]">
          Կայքի վերևի նավիգացիա (Header) և Լոգո
        </div>
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 rounded-2xl border border-slate-200/80 bg-[#F8FAFC] p-4">
          <div className="flex items-center gap-3.5 flex-1">
            <PhotoSlotBox
              src={media.logo}
              slot="logo_img"
              label="Լոգո"
              compact
              className="h-16 w-16 rounded-2xl border border-slate-200 bg-white p-2 shadow-2xs"
              imgClassName="h-full w-full object-contain"
              onUpload={onPhotoUpload}
              uploadingSlot={uploadingSlot}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 flex-1 max-w-md">
              <div>
                <label className="text-[10.5px] font-bold text-slate-400">Բրենդի անվանում</label>
                <LimitedInput
                  value={current.brandName}
                  maxLength={getSettingLimit('brandName')}
                  onValueChange={(v) => updateField('brandName', v)}
                  className="text-sm font-black uppercase"
                />
              </div>
              <div>
                <label className="text-[10.5px] font-bold text-slate-400">Կարգախոս</label>
                <LimitedInput
                  value={current.brandTagline}
                  maxLength={getSettingLimit('brandTagline')}
                  onValueChange={(v) => updateField('brandTagline', v)}
                  className="text-xs font-medium"
                />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-full bg-teal-50 border border-teal-200 px-3.5 py-2">
            <Phone className="h-4 w-4 text-[#02B0AF] shrink-0" />
            <input
              value={current.phoneDisplay}
              maxLength={getSettingLimit('phoneDisplay')}
              onChange={(e) =>
                updateField('phoneDisplay', e.target.value.slice(0, getSettingLimit('phoneDisplay')))
              }
              className="bg-transparent text-xs sm:text-sm font-black text-[#112327] focus:outline-none w-36"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="rounded-[24px] bg-white p-5 sm:p-6 border border-slate-200/80 shadow-xs space-y-3.5">
          <div className="text-sm font-black text-[#112327]">Կոնտակտային տվյալներ</div>

          <div>
            <label className="flex items-center gap-1.5 text-xs font-bold text-slate-500 mb-1">
              <Phone className="h-3.5 w-3.5 text-[#02B0AF]" /> Հեռախոսահամար
            </label>
            <LimitedInput
              value={current.phoneDisplay}
              maxLength={getSettingLimit('phoneDisplay')}
              onValueChange={(v) => updateField('phoneDisplay', v)}
              className="text-sm font-bold"
            />
          </div>

          <div>
            <label className="flex items-center gap-1.5 text-xs font-bold text-slate-500 mb-1">
              <Mail className="h-3.5 w-3.5 text-[#02B0AF]" /> Էլ. փոստ
            </label>
            <LimitedInput
              value={current.email}
              maxLength={getSettingLimit('email')}
              onValueChange={(v) => updateField('email', v)}
              className="text-sm font-bold"
            />
          </div>

          <div>
            <label className="flex items-center gap-1.5 text-xs font-bold text-slate-500 mb-1">
              <MapPin className="h-3.5 w-3.5 text-[#02B0AF]" /> Կլինիկայի հասցե
            </label>
            <LimitedInput
              value={current.address}
              maxLength={getSettingLimit('address')}
              onValueChange={(v) => updateField('address', v)}
              className="text-sm font-bold"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-500 mb-1 block">
              Ստորին հատվածի (Footer) կարճ նկարագրություն
            </label>
            <LimitedTextarea
              rows={3}
              value={current.footerDesc}
              maxLength={getSettingLimit('footerDesc')}
              onValueChange={(v) => updateField('footerDesc', v)}
              className="text-xs sm:text-sm"
            />
          </div>
        </div>

        <div className="rounded-[24px] bg-white p-5 sm:p-6 border border-slate-200/80 shadow-xs space-y-3.5">
          <div className="text-sm font-black text-[#112327]">Աշխատանքային ժամեր և վերնագրեր</div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-bold text-slate-500 mb-1 block">Երկ – Ուրբ</label>
              <LimitedInput
                value={current.hoursWeekdays}
                maxLength={getSettingLimit('hoursWeekdays')}
                onValueChange={(v) => updateField('hoursWeekdays', v)}
                className="text-sm font-bold"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-500 mb-1 block">Շաբաթ</label>
              <LimitedInput
                value={current.hoursSaturday}
                maxLength={getSettingLimit('hoursSaturday')}
                onValueChange={(v) => updateField('hoursSaturday', v)}
                className="text-sm font-bold"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-500 mb-1 block">Կիրակի</label>
              <LimitedInput
                value={current.hoursSunday}
                maxLength={getSettingLimit('hoursSunday')}
                onValueChange={(v) => updateField('hoursSunday', v)}
                className="text-sm font-bold"
              />
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 space-y-3">
            <div>
              <label className="text-xs font-bold text-slate-500 mb-1 block">
                «Ինչպես է անցնում բուժումը» բաժնի վերնագիր
              </label>
              <LimitedInput
                value={current.processTitle}
                maxLength={getSettingLimit('processTitle')}
                onValueChange={(v) => updateField('processTitle', v)}
                className="text-sm font-bold"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-500 mb-1 block">
                «Կարծիքներ» բաժնի վերնագիր
              </label>
              <LimitedInput
                value={current.testimonialsTitle}
                maxLength={getSettingLimit('testimonialsTitle')}
                onValueChange={(v) => updateField('testimonialsTitle', v)}
                className="text-sm font-bold"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
