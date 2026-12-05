import { Activity, ArrowUpRight, Edit3 } from 'lucide-react';
import { useAdminStore } from '@/features/admin/context/AdminStoreContext';
import { SERVICE_ICON_MAP } from '@/features/admin/views/ServicesView';

export function DashboardServicesCard() {
  const { services, searchQuery, setActivePage } = useAdminStore();

  const filtered = services.filter((item) => {
    const q = searchQuery.trim().toLowerCase();
    return (
      !q ||
      item.title.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q) ||
      item.badge.toLowerCase().includes(q)
    );
  });

  return (
    <div className="relative rounded-[24px] bg-white p-4.5 xs:p-5 sm:p-6 shadow-[0_4px_20px_rgba(12,35,44,0.03)] border border-slate-200/75 h-full flex flex-col justify-between overflow-hidden">
      <div>
        <div className="flex items-center justify-between gap-2 mb-4">
          <div>
            <h3 className="text-base sm:text-[17px] font-black text-[#112327] tracking-tight">
              Ծառայություններ
            </h3>
            <p className="text-[11px] font-medium text-slate-400 mt-0.5">
              Կայքում գործող ծառայությունների քարտերը ({services.length})
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActivePage('services')}
            className="inline-flex items-center gap-1 rounded-full bg-[#02B0AF]/10 px-3 py-1.5 text-xs font-bold text-[#02B0AF] hover:bg-[#02B0AF] hover:text-white transition-colors cursor-pointer shrink-0"
          >
            <span>Կառավարել</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {filtered.slice(0, 4).map((service) => {
            const Icon = SERVICE_ICON_MAP[service.iconName] || Activity;

            return (
              <div
                key={service.id}
                onClick={() => setActivePage('services')}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setActivePage('services');
                  }
                }}
                className="group relative flex flex-col justify-between rounded-[20px] bg-[#F8FAFC] hover:bg-[#02B0AF] p-4 border border-slate-200/70 hover:border-[#02B0AF] transition-all duration-200 cursor-pointer overflow-hidden"
              >
                <Icon
                  className="absolute -right-2 -top-2 h-20 w-20 stroke-[1.1] text-slate-900/[0.04] group-hover:text-white/[0.14] transition-colors pointer-events-none"
                  aria-hidden="true"
                />

                <div className="relative z-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-[#02B0AF] group-hover:bg-white/20 group-hover:text-white transition-colors shadow-2xs">
                      <Icon className="h-5 w-5 stroke-[2]" />
                    </div>

                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-white text-slate-400 group-hover:bg-white/20 group-hover:text-white transition-colors">
                      <Edit3 className="h-3.5 w-3.5" />
                    </span>
                  </div>

                  <h4 className="mt-3 text-xs sm:text-[13.5px] font-black text-[#112327] group-hover:text-white transition-colors truncate">
                    {service.title}
                  </h4>

                  <p className="mt-1 text-[11px] text-slate-500 group-hover:text-white/90 transition-colors line-clamp-2 leading-relaxed">
                    {service.description}
                  </p>
                </div>

                <div className="relative z-1 mt-3 pt-2.5 border-t border-slate-200/60 group-hover:border-white/20 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#02B0AF] group-hover:text-white transition-colors min-w-0">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#02B0AF] group-hover:bg-white shrink-0" />
                    <span className="truncate">{service.badge}</span>
                  </div>
                  <ArrowUpRight className="h-3.5 w-3.5 text-[#02B0AF] group-hover:text-white shrink-0" />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
