import { getSettingLimit } from '@/features/admin/constants/fieldLimits';
import type { SiteMediaMap, SiteMediaSlot } from '@/features/admin/context/AdminStoreContext';
import type { AdminSiteSettings } from '@/features/admin/types';
import { LimitedInput, LimitedTextarea } from './LimitedField';
import { PhotoSlotBox } from './PhotoSlotBox';
import type { UpdateFieldFn } from './shared';

interface HeroSectionTabProps {
  current: AdminSiteSettings;
  media: SiteMediaMap;
  updateField: UpdateFieldFn;
  onPhotoUpload: (slot: SiteMediaSlot, file: File) => Promise<void>;
  uploadingSlot: SiteMediaSlot | null;
}

export function HeroSectionTab({
  current,
  media,
  updateField,
  onPhotoUpload,
  uploadingSlot,
}: HeroSectionTabProps) {
  return (
    <div className="space-y-5">
      <div className="rounded-[28px] bg-white p-4 sm:p-6 border border-slate-200/80 shadow-xs space-y-5">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-[11px] font-extrabold text-[#008587]">
            Կայքի գլխավոր հատվածի կառուցվածքը (սեղմեք ցանկացած դաշտի կամ նկարի վրա)
          </span>
        </div>

        {/* Main Hero Block — Full width so inputs and main photo have generous space */}
        <div className="rounded-[28px] bg-[#edf5f3] border border-[#d6ebe6] p-5 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-7 space-y-3 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#008587]">
                Գլխավոր վերնագիր
              </div>
              <LimitedInput
                value={current.heroTitleLine1}
                maxLength={getSettingLimit('heroTitleLine1')}
                onValueChange={(v) => updateField('heroTitleLine1', v)}
                placeholder="Տող 1"
                className="text-lg sm:text-xl font-black text-[#112327]"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <LimitedInput
                  value={current.heroTitleHighlight}
                  maxLength={getSettingLimit('heroTitleHighlight')}
                  onValueChange={(v) => updateField('heroTitleHighlight', v)}
                  placeholder="Ընդգծված բառ"
                  className="text-base sm:text-lg font-black text-[#02B0AF]"
                />
                <LimitedInput
                  value={current.heroTitleLine2}
                  maxLength={getSettingLimit('heroTitleLine2')}
                  onValueChange={(v) => updateField('heroTitleLine2', v)}
                  placeholder="Շարունակություն"
                  className="text-base sm:text-lg font-black text-[#112327]"
                />
              </div>

              <LimitedTextarea
                rows={3}
                value={current.heroSubtitle}
                maxLength={getSettingLimit('heroSubtitle')}
                onValueChange={(v) => updateField('heroSubtitle', v)}
                className="text-xs sm:text-sm font-medium text-slate-600"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                <LimitedInput
                  value={current.heroPrimaryCta}
                  maxLength={getSettingLimit('heroPrimaryCta')}
                  onValueChange={(v) => updateField('heroPrimaryCta', v)}
                  className="rounded-full bg-[#02B0AF] px-4 py-2 text-xs font-bold text-white text-center border-teal-300/40 focus:bg-[#02B0AF]"
                />
                <LimitedInput
                  value={current.heroSymptomCta}
                  maxLength={getSettingLimit('heroSymptomCta')}
                  onValueChange={(v) => updateField('heroSymptomCta', v)}
                  className="rounded-full bg-white px-4 py-2 text-xs font-bold text-[#0c232c] text-center border-[#02B0AF]/50"
                />
              </div>
            </div>

            <div className="pt-2">
              <div className="text-[11px] font-bold text-slate-500 mb-2">
                4 փոքր պիտակները (ներքևում)
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {(['heroTag1', 'heroTag2', 'heroTag3', 'heroTag4'] as const).map((k) => (
                  <LimitedInput
                    key={k}
                    value={current[k]}
                    maxLength={getSettingLimit(k)}
                    onValueChange={(v) => updateField(k, v)}
                    className="rounded-full bg-white/95 px-3.5 py-2 text-xs font-bold text-[#112327]"
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col">
            <div className="text-[11px] font-bold text-slate-500 mb-2">
              Գլխավոր նկար (ձախ մեծ բլոկ)
            </div>
            <PhotoSlotBox
              src={media.heroDoctor}
              slot="hero_doctor_img"
              label="Գլխավոր նկար"
              className="flex-1 min-h-[300px] lg:min-h-[360px] rounded-2xl bg-[#d7eae4] border border-white"
              imgClassName="h-full w-full object-contain object-bottom"
              onUpload={onPhotoUpload}
              uploadingSlot={uploadingSlot}
            />
          </div>
        </div>

        {/* Secondary Hero Cards — Placed cleanly below in a 3-column grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
          <div className="rounded-[24px] bg-[#02B0AF] text-white p-5 space-y-2.5 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-teal-100">Աջ վերևի քարտ (Գնահատական)</span>
              <span className="text-amber-300 text-xs">★★★★★</span>
            </div>
            <LimitedInput
              dark
              value={current.heroRatingVal}
              maxLength={getSettingLimit('heroRatingVal')}
              onValueChange={(v) => updateField('heroRatingVal', v)}
              className="text-xs font-bold"
            />
            <LimitedTextarea
              dark
              rows={3}
              value={current.heroRatingDesc}
              maxLength={getSettingLimit('heroRatingDesc')}
              onValueChange={(v) => updateField('heroRatingDesc', v)}
              className="text-xs"
            />
          </div>

          <div className="flex flex-col">
            <div className="text-[11px] font-bold text-slate-500 mb-1.5">
              Աջ կողմի փոքր նկար (Կլինիկա)
            </div>
            <PhotoSlotBox
              src={media.heroClinic}
              slot="hero_clinic_img"
              label="Կլինիկայի նկար"
              className="flex-1 min-h-[190px] rounded-[24px] border border-slate-200 bg-slate-100"
              onUpload={onPhotoUpload}
              uploadingSlot={uploadingSlot}
            />
          </div>

          <div className="rounded-[24px] bg-[#112327] text-white p-5 grid grid-cols-2 gap-3.5 items-center">
            <div className="space-y-1.5 border-r border-white/10 pr-2.5">
              <LimitedInput
                dark
                value={current.heroStat1Num}
                maxLength={getSettingLimit('heroStat1Num')}
                onValueChange={(v) => updateField('heroStat1Num', v)}
                className="text-xl font-black"
              />
              <LimitedTextarea
                dark
                rows={3}
                value={current.heroStat1Text}
                maxLength={getSettingLimit('heroStat1Text')}
                onValueChange={(v) => updateField('heroStat1Text', v)}
                className="text-[11px]"
              />
            </div>
            <div className="space-y-1.5">
              <LimitedInput
                dark
                value={current.heroStat2Num}
                maxLength={getSettingLimit('heroStat2Num')}
                onValueChange={(v) => updateField('heroStat2Num', v)}
                className="text-xl font-black"
              />
              <LimitedTextarea
                dark
                rows={3}
                value={current.heroStat2Text}
                maxLength={getSettingLimit('heroStat2Text')}
                onValueChange={(v) => updateField('heroStat2Text', v)}
                className="text-[11px]"
              />
            </div>
          </div>
        </div>

        <div className="rounded-2xl bg-[#f0f8f6] border border-[#d6ede8] p-4">
          <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#008587] mb-3">
            Գլխավոր հատվածի տակի թվային գոտի (Stats)
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="rounded-xl bg-white p-3 border border-teal-100">
              <label className="text-[11px] font-bold text-slate-400">Բավարարված (%)</label>
              <input
                type="number"
                min={0}
                max={100}
                value={current.statSatisfied}
                onChange={(e) => updateField('statSatisfied', Number(e.target.value) || 0)}
                className="mt-1 w-full text-xl font-black text-[#02B0AF] bg-transparent focus:outline-none"
              />
            </div>
            <div className="rounded-xl bg-white p-3 border border-teal-100">
              <label className="text-[11px] font-bold text-slate-400">Հաջողված դեպքեր (+)</label>
              <input
                type="number"
                min={0}
                max={999999}
                value={current.statCases}
                onChange={(e) => updateField('statCases', Number(e.target.value) || 0)}
                className="mt-1 w-full text-xl font-black text-[#02B0AF] bg-transparent focus:outline-none"
              />
            </div>
            <div className="rounded-xl bg-white p-3 border border-teal-100">
              <label className="text-[11px] font-bold text-slate-400">Տարվա փորձ (+)</label>
              <input
                type="number"
                min={0}
                max={100}
                value={current.statYears}
                onChange={(e) => updateField('statYears', Number(e.target.value) || 0)}
                className="mt-1 w-full text-xl font-black text-[#02B0AF] bg-transparent focus:outline-none"
              />
            </div>
            <div className="rounded-xl bg-white p-3 border border-teal-100">
              <label className="text-[11px] font-bold text-slate-400">Տեղակայություն / Տեքստ</label>
              <LimitedInput
                value={current.statPatientsTotal}
                maxLength={getSettingLimit('statPatientsTotal')}
                onValueChange={(v) => updateField('statPatientsTotal', v)}
                className="mt-1 text-base font-black text-[#112327]"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
