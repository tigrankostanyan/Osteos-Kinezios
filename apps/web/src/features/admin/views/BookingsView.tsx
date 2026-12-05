import { useState } from 'react';
import { AdminPageHeader } from '@/features/admin/components/ui/AdminPageHeader';
import { AdminTabs } from '@/features/admin/components/ui/AdminTabs';
import { useAdminStore } from '@/features/admin/context/AdminStoreContext';
import type { BookingStatus } from '@/features/admin/types';
import { BookingCardList } from './bookings/BookingCardList';
import { CreateBookingModal } from './bookings/CreateBookingModal';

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
  const [statusFilter, setStatusFilter] = useState<'all' | BookingStatus>('all');
  const [modalOpen, setModalOpen] = useState(false);

  const q = searchQuery.trim().toLowerCase();
  const filteredBookings = bookings.filter(
    (b) =>
      (statusFilter === 'all' || b.status === statusFilter) &&
      (!q ||
        b.name.toLowerCase().includes(q) ||
        b.phone.toLowerCase().includes(q) ||
        b.serviceTitle.toLowerCase().includes(q)),
  );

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
              { id: 'pending', label: 'Սպասվող' },
              { id: 'confirmed', label: 'Հաստատված' },
              { id: 'completed', label: 'Ավարտված' },
              { id: 'cancelled', label: 'Չեղարկված' },
            ]}
          />
        )}
      </div>

      <BookingCardList
        section={section}
        filteredBookings={filteredBookings}
        inquiries={inquiries}
        onUpdateBookingStatus={updateBookingStatus}
        onDeleteBooking={deleteBooking}
        onToggleInquiryAnswered={toggleInquiryAnswered}
        onDeleteInquiry={deleteInquiry}
      />

      <CreateBookingModal
        open={modalOpen}
        services={services}
        onClose={() => setModalOpen(false)}
        onCreate={addBooking}
      />
    </div>
  );
}
