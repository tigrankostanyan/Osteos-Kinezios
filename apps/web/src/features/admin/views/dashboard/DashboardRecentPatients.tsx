import { ArrowUpRight } from 'lucide-react';
import { DEFAULT_MEDIA_URLS } from '@/lib/apiClient';

const patient1Img = DEFAULT_MEDIA_URLS.testimonials.patient1;
import { useAdminStore } from '@/features/admin/context/AdminStoreContext';

export function DashboardRecentPatients() {
  const { bookings, searchQuery, setActivePage } = useAdminStore();

  const filtered = bookings.filter((b) => {
    const q = searchQuery.trim().toLowerCase();
    return (
      !q ||
      b.name.toLowerCase().includes(q) ||
      b.serviceCode.toLowerCase().includes(q) ||
      b.patientCode.toLowerCase().includes(q)
    );
  });

  return (
    <div className="rounded-[24px] bg-white p-4.5 xs:p-5 sm:p-6 shadow-[0_4px_20px_rgba(12,35,44,0.03)] border border-slate-200/75 h-full flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between gap-2 mb-4">
          <h3 className="text-base sm:text-[17px] font-black text-[#112327] tracking-tight truncate">
            Վերջին գրանցված պացիենտներ
          </h3>
          <button
            type="button"
            onClick={() => setActivePage('bookings')}
            className="inline-flex items-center gap-1 rounded-full bg-[#02B0AF]/10 px-3 py-1.5 text-xs font-bold text-[#02B0AF] hover:bg-[#02B0AF] hover:text-white transition-colors cursor-pointer shrink-0"
          >
            <span>Բոլորը</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="divide-y divide-slate-100/80">
          {filtered.slice(0, 4).map((item) => (
            <div
              key={item.id}
              onClick={() => setActivePage('bookings')}
              className="flex items-center justify-between gap-2.5 sm:gap-3 py-3 first:pt-1 last:pb-1 hover:bg-slate-50/80 rounded-xl px-2 -mx-2 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2.5 xs:gap-3 min-w-0 flex-1">
                <img
                  src={item.avatar || patient1Img}
                  alt={item.name}
                  className="h-9 w-9 xs:h-10 xs:w-10 shrink-0 rounded-full object-cover border border-slate-200"
                />
                <div className="min-w-0">
                  <div className="text-xs sm:text-[13.5px] font-extrabold text-[#112327] truncate">
                    {item.name}
                  </div>
                  <div className="sm:hidden text-[10.5px] font-semibold text-slate-400 truncate">
                    {item.serviceCode}
                  </div>
                </div>
              </div>

              <div className="hidden sm:block text-xs font-semibold text-slate-400 w-28 text-center shrink-0">
                {item.patientCode}
              </div>

              <div className="hidden sm:block text-xs font-extrabold text-[#112327] w-24 text-center shrink-0">
                {item.serviceCode}
              </div>

              <div className="text-xs font-black text-[#02B0AF] bg-[#02B0AF]/10 rounded-full px-2.5 py-0.5 text-center shrink-0">
                {item.progress}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
