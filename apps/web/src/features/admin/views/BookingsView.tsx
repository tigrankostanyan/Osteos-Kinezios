import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { AdminModal } from '@/features/admin/components/ui/AdminModal';
import { AdminPageHeader } from '@/features/admin/components/ui/AdminPageHeader';
import { AdminTabs } from '@/features/admin/components/ui/AdminTabs';
import { useAdminStore } from '@/features/admin/context/AdminStoreContext';
import { BookingCardList } from './bookings/BookingCardList';
import { CreateBookingModal } from './bookings/CreateBookingModal';

type DeleteTarget =
  | { kind: 'booking'; id: string; label: string }
  | { kind: 'inquiry'; id: string; label: string }
  | null;

export function BookingsView() {
  const {
    bookings,
    inquiries,
    services,
    searchQuery,
    addBooking,
    updateBookingStatus,
    deleteBooking,
    toggleInquiryAnswered,
    deleteInquiry,
  } = useAdminStore();

  const [section, setSection] = useState<'appointments' | 'inquiries'>('appointments');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'viewed'>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget>(null);

  const handleRequestDeleteBooking = (id: string) => {
    const found = bookings.find((b) => b.id === id);
    setDeleteTarget({
      kind: 'booking',
      id,
      label: found ? `${found.name} (${found.phone})` : id,
    });
  };

  const handleRequestDeleteInquiry = (id: string) => {
    const found = inquiries.find((inq) => inq.id === id);
    setDeleteTarget({
      kind: 'inquiry',
      id,
      label: found ? found.phone || found.question.slice(0, 40) : id,
    });
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    if (deleteTarget.kind === 'booking') {
      deleteBooking(deleteTarget.id);
    } else {
      deleteInquiry(deleteTarget.id);
    }
    setDeleteTarget(null);
  };

  const q = searchQuery.trim().toLowerCase();
  const filteredBookings = bookings.filter((b) => {
    const matchesStatus =
      statusFilter === 'all'
        ? true
        : statusFilter === 'pending'
          ? b.status === 'pending'
          : b.status !== 'pending';
    const matchesQuery =
      !q ||
      b.name.toLowerCase().includes(q) ||
      b.phone.toLowerCase().includes(q) ||
      b.serviceTitle.toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  return (
    <div>
      <AdminPageHeader
        title="Գրանցումներ և Հարցումներ"
        subtitle="Կառավարեք կայքից ստացված այցերի ամրագրումները և պացիենտների հարցերը"
        count={bookings.length + inquiries.length}
        actionLabel="Նոր գրանցում"
        onAction={() => setModalOpen(true)}
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 mb-5">
        <AdminTabs
          variant="pill"
          activeTab={section}
          onChange={setSection}
          tabs={[
            { id: 'appointments', label: 'Այցերի գրանցումներ', count: bookings.length },
            { id: 'inquiries', label: 'ՀՏՀ Հարցումներ', count: inquiries.length },
          ]}
        />
        {section === 'appointments' && (
          <AdminTabs
            variant="underline"
            activeTab={statusFilter}
            onChange={setStatusFilter}
            tabs={[
              { id: 'all', label: 'Բոլորը' },
              { id: 'pending', label: 'Նոր' },
              { id: 'viewed', label: 'Դիտված' },
            ]}
          />
        )}
      </div>

      <BookingCardList
        section={section}
        filteredBookings={filteredBookings}
        inquiries={inquiries}
        onUpdateBookingStatus={updateBookingStatus}
        onDeleteBooking={handleRequestDeleteBooking}
        onToggleInquiryAnswered={toggleInquiryAnswered}
        onDeleteInquiry={handleRequestDeleteInquiry}
      />

      <CreateBookingModal
        open={modalOpen}
        services={services}
        onClose={() => setModalOpen(false)}
        onCreate={addBooking}
      />

      <AdminModal
        open={Boolean(deleteTarget)}
        title={deleteTarget?.kind === 'inquiry' ? 'Ջնջե՞լ հարցումը' : 'Ջնջե՞լ գրանցումը'}
        subtitle="Այս գործողությունը հնարավոր չէ հետ շրջել"
        onClose={() => setDeleteTarget(null)}
      >
        <p className="text-sm text-slate-600 leading-relaxed">
          Վստա՞հ եք, որ ցանկանում եք ջնջել{' '}
          <span className="font-bold text-slate-900">{deleteTarget?.label}</span>{' '}
          {deleteTarget?.kind === 'inquiry' ? 'հարցումը' : 'գրանցումը'}։
        </p>
        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={() => setDeleteTarget(null)}
            className="rounded-full border border-slate-200 bg-white px-5 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
          >
            Չեղարկել
          </button>
          <button
            type="button"
            onClick={handleConfirmDelete}
            className="inline-flex items-center gap-1.5 rounded-full bg-rose-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-rose-700 transition-colors cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Այո, ջնջել</span>
          </button>
        </div>
      </AdminModal>
    </div>
  );
}
