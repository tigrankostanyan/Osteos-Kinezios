import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  Banknote,
  CheckCircle2,
  Clock,
  UserCheck,
  Users,
  X,
  type LucideIcon,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { AdminServiceItem } from '@/features/admin/types';

interface ServiceDetailModalProps {
  selectedService: AdminServiceItem | null;
  SelectedIcon: LucideIcon;
  onClose: () => void;
  onBookService: (service: AdminServiceItem) => void;
}

export function ServiceDetailModal({
  selectedService,
  SelectedIcon,
  onClose,
  onBookService,
}: ServiceDetailModalProps) {
  const { t } = useTranslation();

  useEffect(() => {
    if (!selectedService) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [selectedService, onClose]);

  return (
    <AnimatePresence>
      {selectedService && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 xs:p-4 sm:p-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#0c232c]/70 backdrop-blur-sm"
            aria-hidden="true"
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="service-modal-title"
            initial={{ opacity: 0, scale: 0.95, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 16 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-[24px] sm:rounded-[30px] bg-white shadow-2xl border border-slate-100"
          >
            <div className="relative h-36 xs:h-44 sm:h-48 w-full bg-gradient-to-br from-[#018f8e] to-[#02B0AF] overflow-hidden">
              {selectedService.image && (
                <img
                  src={selectedService.image}
                  alt={t(selectedService.title, { defaultValue: selectedService.title })}
                  width={576}
                  height={192}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover opacity-85"
                />
              )}
              <div
                className="absolute inset-0 bg-gradient-to-t from-[#0c232c]/85 via-[#0c232c]/35 to-transparent"
                aria-hidden="true"
              />

              <button
                type="button"
                onClick={onClose}
                aria-label={t('services.modal.close')}
                className="absolute top-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-black/40 text-white hover:bg-black/60 backdrop-blur-xs transition-colors cursor-pointer"
              >
                <X className="h-4.5 w-4.5" />
              </button>

              <div className="absolute bottom-3.5 left-4 right-4 sm:left-6 sm:right-6 flex items-end gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#02B0AF] text-white shadow-md border border-white/25">
                  <SelectedIcon className="h-5 w-5 stroke-[2.2]" />
                </div>
                <div className="min-w-0">
                  {selectedService.badge && (
                    <span className="inline-block rounded-full bg-white/20 backdrop-blur-xs px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-teal-50 mb-1">
                      {t(selectedService.badge, { defaultValue: selectedService.badge })}
                    </span>
                  )}
                  <h3
                    id="service-modal-title"
                    className="text-lg xs:text-xl sm:text-2xl font-black text-white leading-tight break-words"
                  >
                    {t(selectedService.title, { defaultValue: selectedService.title })}
                  </h3>
                </div>
              </div>
            </div>

            <div className="p-4 xs:p-5 sm:p-6 space-y-5">
              <p className="text-xs xs:text-[13.5px] sm:text-sm text-gray-600 font-medium leading-relaxed">
                {t(selectedService.description, { defaultValue: selectedService.description })}
              </p>

              <div className="grid grid-cols-1 xs:grid-cols-2 gap-2.5">
                {selectedService.price && (
                  <div className="rounded-xl bg-[#f0f9f8] border border-teal-100 p-3 flex items-center gap-2.5">
                    <Banknote className="h-4.5 w-4.5 text-[#02B0AF] shrink-0" />
                    <div className="min-w-0">
                      <div className="text-[10px] font-bold uppercase tracking-wide text-gray-400">
                        {t('services.modal.price')}
                      </div>
                      <div className="text-xs sm:text-sm font-black text-[#0c232c]">
                        {selectedService.price}
                      </div>
                    </div>
                  </div>
                )}

                {selectedService.duration && (
                  <div className="rounded-xl bg-slate-50 border border-slate-100 p-3 flex items-center gap-2.5">
                    <Clock className="h-4.5 w-4.5 text-[#02B0AF] shrink-0" />
                    <div className="min-w-0">
                      <div className="text-[10px] font-bold uppercase tracking-wide text-gray-400">
                        {t('services.modal.duration')}
                      </div>
                      <div className="text-xs sm:text-sm font-black text-[#0c232c]">
                        {selectedService.duration}
                      </div>
                    </div>
                  </div>
                )}

                {selectedService.specialistName && (
                  <div className="rounded-xl bg-slate-50 border border-slate-100 p-3 flex items-center gap-2.5">
                    <UserCheck className="h-4.5 w-4.5 text-[#02B0AF] shrink-0" />
                    <div className="min-w-0">
                      <div className="text-[10px] font-bold uppercase tracking-wide text-gray-400">
                        {t('services.modal.specialist')}
                      </div>
                      <div className="text-xs sm:text-[13px] font-bold text-[#0c232c] truncate">
                        {selectedService.specialistName}
                      </div>
                    </div>
                  </div>
                )}

                {typeof selectedService.patientsCount === 'number' && (
                  <div className="rounded-xl bg-slate-50 border border-slate-100 p-3 flex items-center gap-2.5">
                    <Users className="h-4.5 w-4.5 text-[#02B0AF] shrink-0" />
                    <div className="min-w-0">
                      <div className="text-[10px] font-bold uppercase tracking-wide text-gray-400">
                        {t('services.modal.patients')}
                      </div>
                      <div className="text-xs sm:text-sm font-black text-[#0c232c]">
                        {selectedService.patientsCount}+
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="rounded-2xl bg-[#f8fbfb] border border-slate-100 p-4">
                <h4 className="text-xs font-extrabold uppercase tracking-wide text-[#0c232c] mb-2.5">
                  {t('services.modal.includedTitle')}
                </h4>
                <ul className="space-y-2">
                  {(['included1', 'included2', 'included3'] as const).map((key) => (
                    <li
                      key={key}
                      className="flex items-start gap-2 text-xs sm:text-[13px] text-gray-600 leading-snug"
                    >
                      <CheckCircle2 className="h-4 w-4 text-[#02B0AF] shrink-0 mt-0.5" />
                      <span>{t(`services.modal.${key}`)}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-col-reverse xs:flex-row items-stretch xs:items-center justify-end gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-full border border-slate-200 px-5 py-2.5 text-xs sm:text-[13px] font-bold text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  {t('services.modal.close')}
                </button>

                <button
                  type="button"
                  onClick={() => onBookService(selectedService)}
                  className="group inline-flex items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-[#019897] via-[#02B0AF] to-[#00c5c3] hover:brightness-105 px-6 py-2.5 text-xs sm:text-[13.5px] font-bold text-white shadow-[0_6px_18px_rgba(2,176,175,0.35)] transition-all cursor-pointer border border-teal-300/30"
                >
                  <span>{t('services.modal.bookThis')}</span>
                  <ArrowUpRight className="h-4 w-4 stroke-[2.3] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
