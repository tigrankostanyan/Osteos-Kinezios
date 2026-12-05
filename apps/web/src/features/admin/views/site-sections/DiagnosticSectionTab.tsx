import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { getSettingLimit } from '@/features/admin/constants/fieldLimits';
import type { SiteMediaMap, SiteMediaSlot } from '@/features/admin/context/AdminStoreContext';
import type { AdminSiteSettings } from '@/features/admin/types';
import { LimitedInput, LimitedTextarea } from './LimitedField';
import { PhotoSlotBox } from './PhotoSlotBox';
import type { UpdateFieldFn } from './shared';

interface DiagnosticSectionTabProps {
  current: AdminSiteSettings;
  media: SiteMediaMap;
  updateField: UpdateFieldFn;
  onPhotoUpload: (slot: SiteMediaSlot, file: File) => Promise<void>;
  uploadingSlot: SiteMediaSlot | null;
}

const DIAGNOSTIC_STEPS = [
  { id: '1', label: '01. Գնահատում' },
  { id: '2', label: '02. Անհատական ծրագիր' },
  { id: '3', label: '03. Լիարժեք արդյունք' },
] as const;

export function DiagnosticSectionTab({
  current,
  media,
  updateField,
  onPhotoUpload,
  uploadingSlot,
}: DiagnosticSectionTabProps) {
  const [diagStep, setDiagStep] = useState<'1' | '2' | '3'>('1');

  const titleKey = `diagnosticStep${diagStep}Title` as keyof AdminSiteSettings;
  const subKey = `diagnosticStep${diagStep}Subtitle` as keyof AdminSiteSettings;
  const f1Key = `diagnosticStep${diagStep}F1` as keyof AdminSiteSettings;
  const f2Key = `diagnosticStep${diagStep}F2` as keyof AdminSiteSettings;
  const f3Key = `diagnosticStep${diagStep}F3` as keyof AdminSiteSettings;

  return (
    <div className="rounded-[28px] bg-white p-5 sm:p-7 border border-slate-200/80 shadow-xs">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        <div className="lg:col-span-5 space-y-4">
          <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#008587]">
            «Գնահատում» բաժնի նկար
          </div>
          <PhotoSlotBox
            src={media.diagnostic}
            slot="diagnostic_img"
            label="Գնահատման նկար"
            className="h-[300px] sm:h-[340px] rounded-3xl border border-slate-200 bg-slate-50 shadow-sm"
            onUpload={onPhotoUpload}
            uploadingSlot={uploadingSlot}
          />

          <div className="space-y-2.5 rounded-2xl bg-[#f7fbfb] border border-teal-100 p-3.5">
            <div className="text-[11px] font-bold text-slate-500">
              Նկարի վրա երևացող 2 քարտերը
            </div>
            <div className="grid grid-cols-12 gap-2 items-start bg-white p-2.5 rounded-xl border border-slate-200/70">
              <LimitedInput
                wrapperClassName="col-span-5"
                value={current.diagnosticBadge1Title}
                maxLength={getSettingLimit('diagnosticBadge1Title')}
                onValueChange={(v) => updateField('diagnosticBadge1Title', v)}
                className="text-xs font-bold"
              />
              <LimitedInput
                wrapperClassName="col-span-3"
                value={current.diagnosticBadge1Val}
                maxLength={getSettingLimit('diagnosticBadge1Val')}
                onValueChange={(v) => updateField('diagnosticBadge1Val', v)}
                className="text-xs font-medium"
              />
              <LimitedInput
                wrapperClassName="col-span-4"
                value={current.diagnosticBadge1Status}
                maxLength={getSettingLimit('diagnosticBadge1Status')}
                onValueChange={(v) => updateField('diagnosticBadge1Status', v)}
                className="text-xs font-bold text-emerald-600"
              />
            </div>

            <div className="grid grid-cols-12 gap-2 items-start bg-white p-2.5 rounded-xl border border-slate-200/70">
              <LimitedInput
                wrapperClassName="col-span-5"
                value={current.diagnosticBadge2Title}
                maxLength={getSettingLimit('diagnosticBadge2Title')}
                onValueChange={(v) => updateField('diagnosticBadge2Title', v)}
                className="text-xs font-bold"
              />
              <LimitedInput
                wrapperClassName="col-span-3"
                value={current.diagnosticBadge2Val}
                maxLength={getSettingLimit('diagnosticBadge2Val')}
                onValueChange={(v) => updateField('diagnosticBadge2Val', v)}
                className="text-xs font-medium"
              />
              <LimitedInput
                wrapperClassName="col-span-4"
                value={current.diagnosticBadge2Status}
                maxLength={getSettingLimit('diagnosticBadge2Status')}
                onValueChange={(v) => updateField('diagnosticBadge2Status', v)}
                className="text-xs font-bold text-[#008f90]"
              />
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            {DIAGNOSTIC_STEPS.map((s) => {
              const isStepActive = diagStep === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setDiagStep(s.id)}
                  className={`relative rounded-full px-4 py-2 text-xs font-bold transition-colors duration-200 cursor-pointer ${
                    isStepActive
                      ? 'text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-teal-50 hover:text-[#02B0AF]'
                  }`}
                >
                  {isStepActive && (
                    <motion.span
                      layoutId="diagnostic-step-pill"
                      transition={{ type: 'spring', stiffness: 360, damping: 30, mass: 0.75 }}
                      className="pointer-events-none absolute inset-0 rounded-full bg-[#0c232c]"
                    />
                  )}
                  <span className="relative z-10">{s.label}</span>
                </button>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={diagStep}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="rounded-3xl border border-slate-200/80 bg-[#F8FAFC] p-5 space-y-4"
            >
              <div>
                <label className="text-[11px] font-bold text-slate-400">Վերնագիր</label>
                <LimitedInput
                  value={String(current[titleKey])}
                  maxLength={getSettingLimit(titleKey)}
                  onValueChange={(v) => updateField(titleKey, v)}
                  className="mt-1 text-lg sm:text-xl font-black text-[#0c232c]"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-slate-400">Նկարագրություն</label>
                <LimitedTextarea
                  rows={3}
                  value={String(current[subKey])}
                  maxLength={getSettingLimit(subKey)}
                  onValueChange={(v) => updateField(subKey, v)}
                  className="mt-1 text-xs sm:text-sm font-medium text-slate-600"
                />
              </div>
              <div className="space-y-2.5 pt-2">
                <label className="text-[11px] font-bold text-slate-400">3 հիմնական կետերը</label>
                {([f1Key, f2Key, f3Key] as const).map((fk, idx) => (
                  <div key={fk} className="flex items-start gap-2.5">
                    <div className="mt-1.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#0c232c] text-white">
                      <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                    </div>
                    <LimitedInput
                      wrapperClassName="flex-1"
                      value={String(current[fk])}
                      maxLength={getSettingLimit(fk)}
                      onValueChange={(v) => updateField(fk, v)}
                      placeholder={`Կետ ${idx + 1}`}
                      className="text-xs sm:text-sm font-medium text-slate-700"
                    />
                  </div>
                ))}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
