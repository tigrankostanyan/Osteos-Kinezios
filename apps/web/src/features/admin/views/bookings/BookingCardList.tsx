import { Calendar, CheckCircle2, Clock, MapPin, Phone, Trash2, Video } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { AdminBadge } from '@/features/admin/components/ui/AdminBadge';
import { AdminSelect, type AdminSelectOption } from '@/features/admin/components/ui/AdminFormField';
import type {
  AdminBookingItem,
  AdminInquiryItem,
  BookingStatus,
} from '@/features/admin/types';
import { DEFAULT_MEDIA_URLS } from '@/lib/apiClient';

const patient1Img = DEFAULT_MEDIA_URLS.testimonials.patient1;

const STATUS_META: Record<
  BookingStatus,
  { label: string; tone: 'amber' | 'teal' | 'emerald' | 'rose' }
> = {
  pending: { label: 'Սպասվող', tone: 'amber' },
  confirmed: { label: 'Հաստատված', tone: 'teal' },
  completed: { label: 'Ավարտված', tone: 'emerald' },
  cancelled: { label: 'Չեղարկված', tone: 'rose' },
};

const BOOKING_STATUS_OPTIONS: ReadonlyArray<AdminSelectOption> = [
  { value: 'pending', label: 'Սպասվող', dotColor: '#f59e0b' },
  { value: 'confirmed', label: 'Հաստատված', dotColor: '#02B0AF' },
  { value: 'completed', label: 'Ավարտված', dotColor: '#10b981' },
  { value: 'cancelled', label: 'Չեղարկված', dotColor: '#f43f5e' },
];

interface BookingCardListProps {
  section: 'appointments' | 'inquiries';
  filteredBookings: AdminBookingItem[];
  inquiries: AdminInquiryItem[];
  onUpdateBookingStatus: (id: string, status: BookingStatus) => void;
  onDeleteBooking: (id: string) => void;
  onToggleInquiryAnswered: (id: string) => void;
  onDeleteInquiry: (id: string) => void;
}

export function BookingCardList({
  section,
  filteredBookings,
  inquiries,
  onUpdateBookingStatus,
  onDeleteBooking,
  onToggleInquiryAnswered,
  onDeleteInquiry,
}: BookingCardListProps) {
  return (
    <AnimatePresence mode="wait">
      {section === 'appointments' ? (
        <motion.div
          key="appointments-tab"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.2 }}
          className="grid grid-cols-1 gap-3.5"
        >
          {filteredBookings.map((item) => {
            const meta = STATUS_META[item.status];
            return (
              <div
                key={item.id}
                className="rounded-[24px] bg-white p-4 xs:p-5 border border-slate-200/75 shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-3 xs:gap-3.5 min-w-0">
                  <img
                    src={item.avatar || patient1Img}
                    alt={item.name}
                    className="h-10 w-10 xs:h-11 xs:w-11 rounded-full object-cover border border-slate-200 shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-black text-[#112327]">{item.name}</span>
                      <AdminBadge label={meta.label} tone={meta.tone} />
                      <span className="text-[11px] font-bold text-slate-400">
                        {item.serviceCode}
                      </span>
                    </div>
                    <div className="mt-1 text-xs font-bold text-[#02B0AF]">{item.serviceTitle}</div>
                    {item.notes && (
                      <p className="mt-1 text-xs text-slate-500 line-clamp-1">Նշում՝ {item.notes}</p>
                    )}
                    <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11.5px] font-semibold text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <Phone className="h-3.5 w-3.5 text-[#02B0AF]" />
                        {item.phone}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5 text-slate-400" />
                        {item.date}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-slate-400" />
                        {item.time}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        {item.visitType === 'online' ? (
                          <Video className="h-3.5 w-3.5 text-violet-500" />
                        ) : (
                          <MapPin className="h-3.5 w-3.5 text-emerald-600" />
                        )}
                        {item.visitType === 'online' ? 'Առցանց' : 'Կլինիկայում'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 self-end lg:self-center shrink-0 w-full xs:w-auto pt-2 lg:pt-0 border-t lg:border-t-0 border-slate-100">
                  <AdminSelect
                    variant="pill"
                    value={item.status}
                    options={BOOKING_STATUS_OPTIONS}
                    onValueChange={(next) =>
                      onUpdateBookingStatus(item.id, next as BookingStatus)
                    }
                    className="flex-1 xs:flex-none"
                  />
                  <button
                    type="button"
                    onClick={() => onDeleteBooking(item.id)}
                    aria-label="Ջնջել"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-200 text-slate-400 hover:bg-rose-50 hover:border-rose-200 hover:text-rose-600 transition-colors cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </motion.div>
      ) : (
        <motion.div
          key="inquiries-tab"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.2 }}
          className="space-y-3.5"
        >
          {inquiries.map((inq) => (
            <div
              key={inq.id}
              className="rounded-[24px] bg-white p-4 xs:p-5 border border-slate-200/75 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-black text-[#112327]">{inq.phone}</span>
                  <AdminBadge
                    label={inq.answered ? 'Պատասխանված' : 'Նոր հարց'}
                    tone={inq.answered ? 'emerald' : 'amber'}
                  />
                  <span className="text-[11px] text-slate-400">{inq.createdAt}</span>
                </div>
                <p className="mt-1.5 text-xs sm:text-sm font-medium text-slate-700 leading-relaxed">
                  {inq.question}
                </p>
              </div>
              <div className="flex items-center justify-end gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => onToggleInquiryAnswered(inq.id)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-3.5 py-2 text-xs font-bold text-slate-700 hover:border-[#02B0AF] hover:text-[#02B0AF] transition-colors cursor-pointer"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>{inq.answered ? 'Չպատասխանված' : 'Պատասխանված'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteInquiry(inq.id)}
                  aria-label="Ջնջել"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-200 text-slate-400 hover:bg-rose-50 hover:border-rose-200 hover:text-rose-600 transition-colors cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
