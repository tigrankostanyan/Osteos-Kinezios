import type { FormEvent } from 'react';
import { Activity, ArrowUpRight, type LucideIcon } from 'lucide-react';
import { AdminInput, AdminTextarea } from '@/features/admin/components/ui/AdminFormField';
import { AdminModal } from '@/features/admin/components/ui/AdminModal';
import { ENTITY_LIMITS } from '@/features/admin/constants/fieldLimits';
import type { AdminServiceItem } from '@/features/admin/types';
import { cn } from '@/lib/cn';

export interface ServiceIconOption {
  name: string;
  label: string;
  icon: LucideIcon;
}

interface ServiceEditModalProps {
  editing: AdminServiceItem | null;
  iconOptions: ReadonlyArray<ServiceIconOption>;
  iconMap: Record<string, LucideIcon>;
  onChange: (next: AdminServiceItem) => void;
  onClose: () => void;
  onSubmit: (e: FormEvent) => void;
}

export function ServiceEditModal({
  editing,
  iconOptions,
  iconMap,
  onChange,
  onClose,
  onSubmit,
}: ServiceEditModalProps) {
  const PreviewIcon = editing ? iconMap[editing.iconName] || Activity : Activity;

  return (
    <AdminModal
      open={Boolean(editing)}
      title={editing?.title ? `Խմբագրել՝ ${editing.title}` : 'Նոր ծառայության քարտ'}
      subtitle="Լրացրեք ծառայության իկոնկան, վերնագիրը, նկարագրությունը և ներքևի բեյջը՝ ինչպես կայքում"
      onClose={onClose}
    >
      {editing && (
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="rounded-[22px] bg-[#F0F7FA] p-3.5 sm:p-4 border border-teal-100/80">
            <div className="text-[10.5px] font-extrabold uppercase tracking-wider text-[#02B0AF] mb-2.5">
              Քարտի տեսքը կայքում (Նախադիտում)
            </div>
            <div className="relative flex flex-col justify-between rounded-[24px] bg-white p-4 sm:p-5 border border-slate-100 shadow-2xs overflow-hidden">
              <PreviewIcon
                className="absolute -right-2 -top-2 h-24 w-24 stroke-[1.1] text-slate-900/[0.04] pointer-events-none"
                aria-hidden="true"
              />
              <div className="relative z-1">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50/90 text-[#02B0AF]">
                  <PreviewIcon className="h-5 w-5 stroke-[2]" />
                </div>
                <h4 className="mt-3 text-base font-black text-[#112327]">
                  {editing.title || 'Ծառայության անվանում...'}
                </h4>
                <p className="mt-1 text-xs text-gray-500 leading-relaxed line-clamp-2">
                  {editing.description || 'Ծառայության համառոտ նկարագրությունը կերևա այստեղ...'}
                </p>
              </div>
              <div className="relative z-1 mt-4 flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-[11.5px] font-bold text-[#02B0AF]">
                  <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#02B0AF]" />
                  <span>{editing.badge || '10+ Մասնագետ'}</span>
                </div>
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#02B0AF] text-white">
                  <ArrowUpRight className="h-4 w-4 stroke-[2.3]" />
                </div>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">
              Ընտրեք քարտի իկոնկան
            </label>
            <div className="grid grid-cols-2 xs:grid-cols-4 gap-2">
              {iconOptions.map((opt) => {
                const OptIcon = opt.icon;
                const isSelected = editing.iconName === opt.name;
                return (
                  <button
                    key={opt.name}
                    type="button"
                    onClick={() => onChange({ ...editing, iconName: opt.name })}
                    className={cn(
                      'flex flex-col items-center justify-center gap-1.5 rounded-xl border p-2.5 text-center transition-colors duration-200 cursor-pointer',
                      isSelected
                        ? 'border-[#02B0AF] bg-[#02B0AF]/10 text-[#02B0AF] font-extrabold'
                        : 'border-slate-200/80 bg-slate-50/60 text-slate-600 hover:border-[#02B0AF]/40 hover:bg-white font-semibold',
                    )}
                  >
                    <OptIcon className="h-5 w-5 stroke-[2]" />
                    <span className="text-[10.5px] truncate w-full">{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <AdminInput
            label="Ծառայության անվանում (Վերնագիր)"
            placeholder="Օր.՝ Կինեզիթերապիա"
            value={editing.title}
            maxLength={ENTITY_LIMITS.service.title}
            onChange={(e) =>
              onChange({ ...editing, title: e.target.value.slice(0, ENTITY_LIMITS.service.title) })
            }
            required
          />

          <AdminTextarea
            label="Ծառայության նկարագրություն"
            placeholder="Օր.՝ Շարժողական խնդիրների վերականգնում և ֆիզիկական ֆունկցիաների բարելավում:"
            value={editing.description}
            maxLength={ENTITY_LIMITS.service.description}
            onChange={(e) =>
              onChange({
                ...editing,
                description: e.target.value.slice(0, ENTITY_LIMITS.service.description),
              })
            }
            required
          />

          <AdminInput
            label="Ներքևի նշում / Բեյջ (Badge)"
            placeholder="Օր.՝ 12+ Մասնագետ կամ 100% Անհատական"
            value={editing.badge}
            maxLength={ENTITY_LIMITS.service.badge}
            onChange={(e) =>
              onChange({ ...editing, badge: e.target.value.slice(0, ENTITY_LIMITS.service.badge) })
            }
            required
          />

          <button
            type="submit"
            className="w-full rounded-full bg-gradient-to-r from-[#019897] via-[#02B0AF] to-[#00c5c3] py-3 text-xs sm:text-sm font-bold text-white shadow-[0_6px_18px_rgba(2,176,175,0.3)] hover:brightness-105 active:scale-[0.99] transition-all cursor-pointer"
          >
            Պահպանել ծառայությունը
          </button>
        </form>
      )}
    </AdminModal>
  );
}
