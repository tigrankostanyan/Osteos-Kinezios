import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { MoreVertical, PlusSquare, Share, Smartphone, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { resolveMediaUrl } from '@/lib/apiClient';

interface PwaInstallModalProps {
  open: boolean;
  isIos: boolean;
  onClose: () => void;
}

export function PwaInstallModal({ open, isIos, onClose }: PwaInstallModalProps) {
  const { t } = useTranslation();

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0c232c]/55 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-install-title"
        >
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md rounded-[28px] bg-white p-6 sm:p-7 shadow-[0_24px_70px_rgba(12,35,44,0.28)] border border-teal-100"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label={t('pwa.close')}
              className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 hover:text-slate-800 transition-colors cursor-pointer"
            >
              <X className="h-4.5 w-4.5" />
            </button>

            <div className="flex items-center gap-3.5">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#f0f9f8] border border-teal-100 shadow-xs overflow-hidden p-1.5">
                <img
                  src={resolveMediaUrl('/images/site_settings/pwa-192x192.png')}
                  alt="KINEZO"
                  className="h-full w-full object-contain rounded-xl"
                />
              </div>
              <div className="min-w-0 pr-6">
                <span className="inline-flex items-center gap-1 text-[10.5px] font-extrabold uppercase tracking-wider text-[#02B0AF]">
                  <Smartphone className="h-3.5 w-3.5" />
                  <span>{t('pwa.badge')}</span>
                </span>
                <h3
                  id="pwa-install-title"
                  className="text-lg sm:text-xl font-black text-[#0c232c] tracking-tight leading-snug"
                >
                  {t('pwa.title')}
                </h3>
              </div>
            </div>

            <p className="mt-3.5 text-xs sm:text-[13.5px] text-slate-500 font-medium leading-relaxed">
              {t('pwa.subtitle')}
            </p>

            <ol className="mt-5 space-y-3">
              <li className="flex items-start gap-3 rounded-2xl bg-[#f5fbfa] border border-teal-100/80 p-3.5">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-[#02B0AF] text-white text-xs font-black">
                  1
                </span>
                <div className="min-w-0 flex-1 text-xs sm:text-[13.5px] text-[#0c232c] font-semibold leading-snug pt-0.5 flex items-center gap-1.5 flex-wrap">
                  <span>{isIos ? t('pwa.iosStep1') : t('pwa.browserStep1')}</span>
                  {isIos ? (
                    <Share className="h-4 w-4 text-[#02B0AF] shrink-0" />
                  ) : (
                    <MoreVertical className="h-4 w-4 text-[#02B0AF] shrink-0" />
                  )}
                </div>
              </li>

              <li className="flex items-start gap-3 rounded-2xl bg-[#f5fbfa] border border-teal-100/80 p-3.5">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-[#02B0AF] text-white text-xs font-black">
                  2
                </span>
                <div className="min-w-0 flex-1 text-xs sm:text-[13.5px] text-[#0c232c] font-semibold leading-snug pt-0.5 flex items-center gap-1.5 flex-wrap">
                  <span>{isIos ? t('pwa.iosStep2') : t('pwa.browserStep2')}</span>
                  <PlusSquare className="h-4 w-4 text-[#02B0AF] shrink-0" />
                </div>
              </li>
            </ol>

            <button
              type="button"
              onClick={onClose}
              className="mt-5 w-full rounded-full bg-gradient-to-r from-[#019897] via-[#02B0AF] to-[#00c5c3] hover:brightness-105 py-3 text-xs sm:text-sm font-bold text-white shadow-[0_6px_18px_rgba(2,176,175,0.32)] transition-all cursor-pointer"
            >
              {t('pwa.gotIt')}
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
