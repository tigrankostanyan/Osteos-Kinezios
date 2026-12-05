import { useState } from 'react';
import { CheckCircle2, Clock, MessageSquareQuote, Star, Trash2 } from 'lucide-react';
import { AdminBadge } from '@/features/admin/components/ui/AdminBadge';
import { AdminPageHeader } from '@/features/admin/components/ui/AdminPageHeader';
import { useAdminStore } from '@/features/admin/context/AdminStoreContext';
import { getInitialAvatarStyle } from '@/features/testimonials/avatarStyle';

type ReviewFilter = 'all' | 'pending' | 'approved';

export function TestimonialsView() {
  const { testimonials, searchQuery, approveTestimonial, deleteTestimonial } = useAdminStore();
  const [filter, setFilter] = useState<ReviewFilter>('all');
  const [approvingId, setApprovingId] = useState<string | null>(null);

  const pendingCount = testimonials.filter((t) => t.isActive === false).length;
  const approvedCount = testimonials.filter((t) => t.isActive !== false).length;

  const filtered = testimonials.filter((item) => {
    const isPending = item.isActive === false;
    if (filter === 'pending' && !isPending) return false;
    if (filter === 'approved' && isPending) return false;

    const q = searchQuery.trim().toLowerCase();
    return (
      !q ||
      item.name.toLowerCase().includes(q) ||
      item.caseTitle.toLowerCase().includes(q) ||
      item.quote.toLowerCase().includes(q)
    );
  });

  const handleApprove = async (id: string) => {
    setApprovingId(id);
    try {
      await approveTestimonial(id);
    } finally {
      setApprovingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Հիվանդների կարծիքներ"
        subtitle="Ստուգեք կայքից ուղարկված կարծիքները՝ հաստատեք հրապարակելու համար կամ մերժեք (խմբագրումը անջատված է՝ իրական կարծիքների պահպանման համար)"
        extra={
          <div className="inline-flex items-center gap-1 rounded-full bg-white p-1 border border-slate-200/80 shadow-2xs">
            {(
              [
                { id: 'all', label: `Բոլորը (${testimonials.length})` },
                { id: 'pending', label: `Սպասող (${pendingCount})` },
                { id: 'approved', label: `Հրապարակված (${approvedCount})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                  filter === tab.id
                    ? 'bg-[#02B0AF] text-white shadow-2xs'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        }
      />

      {filtered.length === 0 ? (
        <div className="flex min-h-[52vh] flex-col items-center justify-center rounded-[24px] bg-white border border-slate-200/75 text-center select-none p-8">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#02B0AF]/12 text-[#02B0AF]">
            <MessageSquareQuote className="h-8 w-8 stroke-[2]" />
          </div>
          <p className="mt-4 text-base sm:text-lg font-extrabold text-slate-400 tracking-tight">
            {filter === 'pending' ? 'Հաստատման սպասող կարծիքներ չկան' : 'Դեռ կարծիքներ չկան'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((item) => {
            const isPending = item.isActive === false;
            return (
              <div
                key={item.id}
                className={`rounded-[24px] bg-white p-5 sm:p-6 border shadow-2xs flex flex-col justify-between transition-all ${
                  isPending
                    ? 'border-amber-300/90 ring-2 ring-amber-100'
                    : 'border-slate-200/75'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    {isPending ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-200 px-2.5 py-1 text-[11px] font-bold text-amber-700">
                        <Clock className="h-3 w-3" />
                        Սպասում է հաստատման
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
                        <CheckCircle2 className="h-3 w-3" />
                        Հրապարակված
                      </span>
                    )}

                    <div className="flex items-center gap-0.5 text-amber-400 shrink-0">
                      {Array.from({ length: item.rating }).map((_, idx) => (
                        <Star key={idx} className="h-3.5 w-3.5 fill-current" />
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center gap-3 min-w-0">
                    {(() => {
                      const { initial, backgroundColor } = getInitialAvatarStyle(item.name);
                      return (
                        <div
                          aria-hidden="true"
                          style={{ backgroundColor }}
                          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[17px] font-extrabold leading-none text-white shadow-2xs select-none"
                        >
                          {initial}
                        </div>
                      );
                    })()}
                    <div className="min-w-0">
                      <h3 className="text-sm font-black text-[#112327] truncate">{item.name}</h3>
                      <AdminBadge label={item.caseTitle || 'Պացիենտ'} tone="teal" className="mt-0.5" />
                    </div>
                  </div>

                  <p className="mt-4 text-xs sm:text-[13px] text-slate-600 font-medium leading-relaxed whitespace-pre-line">
                    {item.quote}
                  </p>
                </div>

                <div className="mt-5 pt-3.5 border-t border-slate-100 flex items-center justify-between gap-2">
                  {isPending ? (
                    <button
                      type="button"
                      disabled={approvingId === item.id}
                      onClick={() => handleApprove(item.id)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full bg-[#02B0AF] px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#019897] disabled:opacity-60 transition-colors cursor-pointer"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>{approvingId === item.id ? 'Հաստատվում է...' : 'Հաստատել'}</span>
                    </button>
                  ) : (
                    <span className="text-[11px] font-semibold text-slate-400">
                      Երևում է կայքում
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={() => deleteTestimonial(item.id)}
                    title={isPending ? 'Մերժել և ջնջել' : 'Ջնջել կարծիքը'}
                    className={`inline-flex items-center justify-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-bold transition-colors cursor-pointer ${
                      isPending
                        ? 'bg-rose-50 text-rose-600 hover:bg-rose-100'
                        : 'text-slate-400 hover:bg-rose-50 hover:text-rose-600'
                    }`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    {isPending && <span>Մերժել</span>}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
