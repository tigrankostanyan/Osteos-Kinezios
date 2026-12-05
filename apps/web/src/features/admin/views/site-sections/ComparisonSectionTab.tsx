import { getSettingLimit } from '@/features/admin/constants/fieldLimits';
import type { AdminSiteSettings } from '@/features/admin/types';
import { LimitedInput, LimitedTextarea } from './LimitedField';
import type { UpdateFieldFn } from './shared';

interface ComparisonSectionTabProps {
  current: AdminSiteSettings;
  updateField: UpdateFieldFn;
}

export function ComparisonSectionTab({ current, updateField }: ComparisonSectionTabProps) {
  return (
    <div className="rounded-[28px] bg-gradient-to-b from-[#f8fcfc] to-white p-5 sm:p-7 border border-slate-200/80 shadow-xs space-y-6">
      <div className="max-w-2xl mx-auto text-center space-y-2.5">
        <LimitedInput
          wrapperClassName="max-w-xs mx-auto"
          value={current.comparisonTag}
          maxLength={getSettingLimit('comparisonTag')}
          onValueChange={(v) => updateField('comparisonTag', v)}
          className="text-center text-xs font-extrabold uppercase tracking-widest text-[#008f90]"
        />
        <LimitedInput
          value={current.comparisonTitle}
          maxLength={getSettingLimit('comparisonTitle')}
          onValueChange={(v) => updateField('comparisonTitle', v)}
          className="text-center text-xl sm:text-2xl font-black text-[#0c232c]"
        />
        <LimitedTextarea
          rows={3}
          value={current.comparisonSubtitle}
          maxLength={getSettingLimit('comparisonSubtitle')}
          onValueChange={(v) => updateField('comparisonSubtitle', v)}
          className="text-center text-xs sm:text-sm font-medium text-slate-500"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 relative">
        <div className="rounded-[28px] bg-white p-5 sm:p-6 border border-slate-200 shadow-xs space-y-3.5">
          <LimitedInput
            wrapperClassName="max-w-[230px]"
            value={current.standardBadge}
            maxLength={getSettingLimit('standardBadge')}
            onValueChange={(v) => updateField('standardBadge', v)}
            className="rounded-full bg-red-50 border-red-200 px-3.5 py-1 text-xs font-bold uppercase text-red-600"
          />
          <LimitedInput
            value={current.standardTreatmentPrice}
            maxLength={getSettingLimit('standardTreatmentPrice')}
            onValueChange={(v) => updateField('standardTreatmentPrice', v)}
            className="text-3xl font-black text-[#112327]"
          />
          <LimitedTextarea
            rows={2}
            value={current.standardCaption}
            maxLength={getSettingLimit('standardCaption')}
            onValueChange={(v) => updateField('standardCaption', v)}
            className="text-xs text-slate-500"
          />
          <div className="pt-3 border-t border-slate-100 space-y-2.5">
            <div className="flex items-start justify-between gap-3">
              <span className="pt-2 text-xs font-bold text-slate-600 shrink-0">Սպասման ժամանակ</span>
              <LimitedInput
                wrapperClassName="w-full max-w-[170px]"
                value={current.standardWaitVal}
                maxLength={getSettingLimit('standardWaitVal')}
                onValueChange={(v) => updateField('standardWaitVal', v)}
                className="text-right text-xs font-bold"
              />
            </div>
            <div className="flex items-start justify-between gap-3">
              <span className="pt-2 text-xs font-bold text-slate-600 shrink-0">Հավելյալ ծախսեր</span>
              <LimitedInput
                wrapperClassName="w-full max-w-[170px]"
                value={current.standardCostVal}
                maxLength={getSettingLimit('standardCostVal')}
                onValueChange={(v) => updateField('standardCostVal', v)}
                className="text-right text-xs font-bold"
              />
            </div>
            <div className="flex items-start justify-between gap-3">
              <span className="pt-2 text-xs font-bold text-slate-600 shrink-0">Արմատական լուծում</span>
              <LimitedInput
                wrapperClassName="w-full max-w-[170px]"
                value={current.standardRootVal}
                maxLength={getSettingLimit('standardRootVal')}
                onValueChange={(v) => updateField('standardRootVal', v)}
                className="text-right text-xs font-bold"
              />
            </div>
          </div>
        </div>

        <div className="rounded-[28px] bg-gradient-to-br from-[#019897] via-[#02B0AF] to-[#01a8a7] text-white p-5 sm:p-6 shadow-md space-y-3.5">
          <LimitedInput
            dark
            wrapperClassName="max-w-[230px]"
            value={current.kinezoBadge}
            maxLength={getSettingLimit('kinezoBadge')}
            onValueChange={(v) => updateField('kinezoBadge', v)}
            className="rounded-full bg-[#FEF3C7] border-amber-200 px-3.5 py-1 text-xs font-bold uppercase text-[#92400E] focus:bg-[#FEF3C7]"
          />
          <LimitedInput
            dark
            value={current.kinezoPrice}
            maxLength={getSettingLimit('kinezoPrice')}
            onValueChange={(v) => updateField('kinezoPrice', v)}
            className="text-3xl font-black"
          />
          <LimitedTextarea
            dark
            rows={2}
            value={current.kinezoCaption}
            maxLength={getSettingLimit('kinezoCaption')}
            onValueChange={(v) => updateField('kinezoCaption', v)}
            className="text-xs"
          />
          <div className="pt-3 border-t border-white/20 space-y-2.5">
            <div className="flex items-start justify-between gap-3">
              <span className="pt-2 text-xs font-bold text-teal-50 shrink-0">Սպասման ժամանակ</span>
              <LimitedInput
                dark
                wrapperClassName="w-full max-w-[170px]"
                value={current.kinezoWaitVal}
                maxLength={getSettingLimit('kinezoWaitVal')}
                onValueChange={(v) => updateField('kinezoWaitVal', v)}
                className="text-right text-xs font-bold"
              />
            </div>
            <div className="flex items-start justify-between gap-3">
              <span className="pt-2 text-xs font-bold text-teal-50 shrink-0">Հավելյալ ծախսեր</span>
              <LimitedInput
                dark
                wrapperClassName="w-full max-w-[170px]"
                value={current.kinezoCostVal}
                maxLength={getSettingLimit('kinezoCostVal')}
                onValueChange={(v) => updateField('kinezoCostVal', v)}
                className="text-right text-xs font-bold"
              />
            </div>
            <div className="flex items-start justify-between gap-3">
              <span className="pt-2 text-xs font-bold text-teal-50 shrink-0">Արմատական լուծում</span>
              <LimitedInput
                dark
                wrapperClassName="w-full max-w-[170px]"
                value={current.kinezoRootVal}
                maxLength={getSettingLimit('kinezoRootVal')}
                onValueChange={(v) => updateField('kinezoRootVal', v)}
                className="text-right text-xs font-bold"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
