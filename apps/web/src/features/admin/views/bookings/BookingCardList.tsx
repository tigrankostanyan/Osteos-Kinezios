import { Calendar, Check, CheckCircle2, Clock, Mail, Phone, Trash2 } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { AdminBadge } from '@/features/admin/components/ui/AdminBadge';
import type {
  AdminBookingItem,
  AdminInquiryItem,
  BookingStatus,
} from '@/features/admin/types';

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] || ''}${parts[1][0] || ''}`.toUpperCase();
}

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
            const isViewed = item.status !== 'pending';
            return (
              <div
                key={item.id}
                className="rounded-[24px] bg-white p-4 xs:p-5 border border-slate-200/75 shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-3 xs:gap-3.5 min-w-0">
                  <div
                    className={`h-10 w-10 xs:h-11 xs:w-11 rounded-full flex items-center justify-center text-xs font-extrabold shrink-0 border ${
                      isViewed
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200/80'
                        : 'bg-[#02B0AF]/10 text-[#007675] border-[#02B0AF]/25'
                    }`}
                  >
                    {getInitials(item.name)}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-black text-[#112327]">{item.name}</span>
                      <AdminBadge
                        label={isViewed ? 'Դիտված' : 'Նոր'}
                        tone={isViewed ? 'emerald' : 'amber'}
                      />
                      <span className="text-[11px] font-bold text-slate-400">
                        {item.serviceCode}
                      </span>
                    </div>
                    <div className="mt-1 text-xs font-bold text-[#02B0AF]">{item.serviceTitle}</div>
                    {item.notes && (
                      <p className="mt-1 text-xs text-slate-500">Նշում՝ {item.notes}</p>
                    )}
                    <div className="mt-2 flex flex-wrap items-center gap-x-3.5 gap-y-1.5 text-[11.5px] font-semibold text-slate-500">
                      <a
                        href={`tel:${item.phone.replace(/\s+/g, '')}`}
                        className="inline-flex items-center gap-1 hover:text-[#007675] transition-colors"
                      >
                        <Phone className="h-3.5 w-3.5 text-[#02B0AF]" />
                        {item.phone}
                      </a>
                      {item.email && (
                        <span className="inline-flex items-center gap-1">
                          <Mail className="h-3.5 w-3.5 text-slate-400" />
                          {item.email}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5 text-slate-400" />
                        {item.date}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-slate-400" />
                        {item.time}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 self-end lg:self-center shrink-0 w-full xs:w-auto pt-2 lg:pt-0 border-t lg:border-t-0 border-slate-100">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateBookingStatus(item.id, isViewed ? 'pending' : 'completed')
                    }
                    className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition-colors cursor-pointer border ${
                      isViewed
                        ? 'border-slate-200 bg-white text-slate-500 hover:border-amber-300 hover:text-amber-700'
                        : 'border-[#02B0AF] bg-[#02B0AF] text-white hover:bg-[#009695]'
                    }`}
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>{isViewed ? 'Չդիտված' : 'Նշել որպես դիտված'}</span>
                  </button>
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
