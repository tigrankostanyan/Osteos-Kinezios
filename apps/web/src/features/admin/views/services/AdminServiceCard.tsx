import { Activity, ArrowUpRight, Edit3, Trash2, type LucideIcon } from 'lucide-react';
import type { AdminServiceItem } from '@/features/admin/types';

interface AdminServiceCardProps {
  item: AdminServiceItem;
  icon: LucideIcon;
  onEdit: (item: AdminServiceItem) => void;
  onDelete: (id: string) => void;
}

export function AdminServiceCard({
  item,
  icon: Icon = Activity,
  onEdit,
  onDelete,
}: AdminServiceCardProps) {
  return (
    <div
      onClick={() => onEdit(item)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onEdit(item);
        }
      }}
      className="group relative flex h-full min-h-[265px] flex-col justify-between rounded-[28px] bg-white p-5 xs:p-6 sm:p-7 shadow-2xs transition-all duration-300 hover:-translate-y-1.5 hover:bg-[#02B0AF] hover:shadow-xl cursor-pointer border border-slate-200/75 overflow-hidden select-none"
    >
      <Icon
        className="absolute -right-3 -top-2 h-32 w-32 stroke-[1.1] text-slate-900/[0.04] transition-colors duration-300 group-hover:text-white/[0.14] pointer-events-none select-none"
        aria-hidden="true"
      />

      <div className="relative z-1">
        <div className="flex items-start justify-between gap-2">
          <div className="flex h-12 w-12 sm:h-13 sm:w-13 shrink-0 items-center justify-center rounded-2xl bg-teal-50/90 text-[#02B0AF] transition-all duration-300 group-hover:bg-white/20 group-hover:text-white shadow-2xs">
            <Icon className="h-6 w-6 stroke-[2]" aria-hidden="true" />
          </div>

          <div className="flex items-center gap-1.5 z-20" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => onEdit(item)}
              title="Խմբագրել"
              className="inline-flex h-8 items-center gap-1 rounded-full bg-slate-100/90 px-2.5 text-[11px] font-bold text-slate-600 transition-colors duration-200 hover:bg-white hover:text-[#02B0AF] group-hover:bg-white/20 group-hover:text-white cursor-pointer"
            >
              <Edit3 className="h-3 w-3" />
              <span>Խմբագրել</span>
            </button>
            <button
              type="button"
              onClick={() => onDelete(item.id)}
              title="Ջնջել ծառայությունը"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100/90 text-slate-400 transition-colors duration-200 hover:bg-rose-500 hover:text-white group-hover:bg-white/20 group-hover:text-white cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <h3 className="mt-4 sm:mt-5 text-lg sm:text-[19px] font-black tracking-tight text-[#112327] transition-colors duration-300 group-hover:text-white">
          {item.title}
        </h3>

        <p className="mt-2 text-xs sm:text-[13px] leading-relaxed text-gray-500 transition-colors duration-300 group-hover:text-white/90 line-clamp-3">
          {item.description}
        </p>
      </div>

      <div className="relative z-1 mt-6 flex items-center pr-14">
        {item.badge && (
          <div className="flex items-center gap-1.5 text-xs font-bold text-[#02B0AF] transition-colors duration-300 group-hover:text-white">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#02B0AF] transition-colors duration-300 group-hover:bg-white shrink-0" />
            <span className="truncate">{item.badge}</span>
          </div>
        )}
      </div>

      <svg
        className="absolute bottom-[56px] right-0 h-4 w-4 pointer-events-none text-[#F5F8FA]"
        viewBox="0 0 16 16"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M16 0 A 16 16 0 0 1 0 16 H 16 Z" />
      </svg>
      <svg
        className="absolute bottom-0 right-[56px] h-4 w-4 pointer-events-none text-[#F5F8FA]"
        viewBox="0 0 16 16"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M0 16 A 16 16 0 0 1 16 0 V 16 Z" />
      </svg>

      <div className="absolute bottom-0 right-0 z-10 flex h-[56px] w-[56px] items-center justify-center rounded-tl-[24px] bg-[#F5F8FA] pointer-events-none">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#02B0AF] text-white shadow-sm transition-transform duration-300 group-hover:scale-110">
          <ArrowUpRight className="h-5 w-5 stroke-[2.3]" aria-hidden="true" />
        </div>
      </div>
    </div>
  );
}
