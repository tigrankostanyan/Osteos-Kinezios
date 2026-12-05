import { useState } from 'react';
import { Edit3, HelpCircle, Trash2 } from 'lucide-react';
import { AdminInput, AdminTextarea } from '@/features/admin/components/ui/AdminFormField';
import { AdminModal } from '@/features/admin/components/ui/AdminModal';
import { AdminPageHeader } from '@/features/admin/components/ui/AdminPageHeader';
import { ENTITY_LIMITS } from '@/features/admin/constants/fieldLimits';
import { useAdminStore } from '@/features/admin/context/AdminStoreContext';
import type { AdminFaqItem } from '@/features/admin/types';

export function FaqView() {
  const { faqs, searchQuery, saveFaq, deleteFaq } = useAdminStore();
  const [editing, setEditing] = useState<AdminFaqItem | null>(null);

  const filtered = faqs.filter((f) => {
    const q = searchQuery.trim().toLowerCase();
    return (
      !q || f.question.toLowerCase().includes(q) || f.answer.toLowerCase().includes(q)
    );
  });

  const handleOpenNew = () => {
    setEditing({
      id: `q-${Date.now()}`,
      question: '',
      answer: '',
    });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.question.trim()) return;
    saveFaq(editing);
    setEditing(null);
  };

  return (
    <div>
      <AdminPageHeader
        title="Հաճախ տրվող հարցեր (FAQ)"
        subtitle="Կառավարեք կայքի ՀՏՀ բաժնի հարցերն ու մանրամասն պատասխանները"
        count={faqs.length}
        actionLabel="Նոր հարց"
        onAction={handleOpenNew}
      />

      <div className="space-y-3.5">
        {filtered.map((item, idx) => (
          <div
            key={item.id}
            className="rounded-[24px] bg-white p-4 xs:p-5 border border-slate-200/75 shadow-2xs flex flex-col sm:flex-row sm:items-start justify-between gap-4"
          >
            <div className="flex items-start gap-3 xs:gap-3.5 min-w-0">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#02B0AF]/12 text-[#02B0AF] font-black text-xs">
                {String(idx + 1).padStart(2, '0')}
              </div>
              <div className="min-w-0">
                <h3 className="text-sm sm:text-[15px] font-black text-[#112327] leading-snug">
                  {item.question}
                </h3>
                <p className="mt-1.5 text-xs sm:text-[13px] text-slate-500 font-medium leading-relaxed">
                  {item.answer}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 self-end sm:self-center shrink-0">
              <button
                type="button"
                onClick={() => setEditing(item)}
                className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-[#02B0AF] hover:text-white transition-colors cursor-pointer"
              >
                <Edit3 className="h-3.5 w-3.5" />
                <span>Խմբագրել</span>
              </button>
              <button
                type="button"
                onClick={() => deleteFaq(item.id)}
                aria-label="Ջնջել"
                className="flex h-8 w-8 items-center justify-center rounded-full text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <AdminModal
        open={Boolean(editing)}
        title="Հարց ու պատասխանի խմբագրում"
        subtitle="Փոփոխությունները պահպանվելուց հետո անմիջապես կերևան կայքում"
        onClose={() => setEditing(null)}
      >
        {editing && (
          <form onSubmit={handleSave} className="space-y-3.5">
            <AdminInput
              label="Հարց"
              value={editing.question}
              maxLength={ENTITY_LIMITS.faq.question}
              onChange={(e) =>
                setEditing({
                  ...editing,
                  question: e.target.value.slice(0, ENTITY_LIMITS.faq.question),
                })
              }
              placeholder="Օր.՝ Քանի՞ այց է պահանջվում արդյունքի համար"
              required
            />
            <AdminTextarea
              label="Պատասխան"
              rows={4}
              value={editing.answer}
              maxLength={ENTITY_LIMITS.faq.answer}
              onChange={(e) =>
                setEditing({
                  ...editing,
                  answer: e.target.value.slice(0, ENTITY_LIMITS.faq.answer),
                })
              }
              placeholder="Մանրամասն պատասխան..."
              required
            />
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-[#019897] via-[#02B0AF] to-[#00c5c3] py-3 text-xs sm:text-sm font-bold text-white shadow-[0_6px_18px_rgba(2,176,175,0.3)] hover:brightness-105 cursor-pointer"
            >
              <HelpCircle className="h-4 w-4" />
              <span>Պահպանել հարցը</span>
            </button>
          </form>
        )}
      </AdminModal>
    </div>
  );
}
