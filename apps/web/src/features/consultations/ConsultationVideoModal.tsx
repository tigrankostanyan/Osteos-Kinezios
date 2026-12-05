import { useEffect } from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { DEFAULT_YOUTUBE_URL, extractYouTubeId, safeExternalUrl } from '@/data/consultations';
import type { AdminConsultationItem } from '@/features/admin/types';

interface ConsultationVideoModalProps {
  activeVideo: AdminConsultationItem | null;
  onClose: () => void;
  onBookVisit: () => void;
}

export function ConsultationVideoModal({
  activeVideo,
  onClose,
  onBookVisit,
}: ConsultationVideoModalProps) {
  const { t } = useTranslation();

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        onClose();
      }
    }
    if (activeVideo) {
      window.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [activeVideo, onClose]);

  return (
    <AnimatePresence>
      {activeVideo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/85 backdrop-blur-md"
            aria-hidden="true"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 15 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full max-w-4xl rounded-3xl bg-[#0c232c] overflow-hidden shadow-2xl z-10 border border-white/10"
            role="dialog"
            aria-modal="true"
          >
            <div className="flex items-center justify-between gap-2 px-3.5 py-3 sm:px-5 sm:py-4 border-b border-white/10 bg-[#091b22]">
              <div className="flex items-center gap-2 min-w-0 pr-1">
                <span className="hidden xs:inline-block shrink-0 rounded-full bg-[#02B0AF] px-2.5 py-0.5 text-[10px] font-bold uppercase text-white">
                  {activeVideo.diagnosis}
                </span>
                <span className="text-xs sm:text-sm font-bold text-white truncate">
                  {activeVideo.patientName} — {activeVideo.title}
                </span>
              </div>

              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                <a
                  href={safeExternalUrl(activeVideo.youtubeUrl, DEFAULT_YOUTUBE_URL)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-full bg-white/10 hover:bg-[#02B0AF] text-white text-[11px] sm:text-xs font-semibold transition-colors"
                >
                  <span className="hidden xs:inline">YouTube</span>
                  <ArrowUpRight className="h-3.5 w-3.5 stroke-[2.2]" />
                </a>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label={t('consultations.modal.close')}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors focus-visible:outline-none cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            <div className="relative aspect-video w-full bg-black">
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${extractYouTubeId(activeVideo.youtubeId || activeVideo.youtubeUrl)}?autoplay=1&rel=0&modestbranding=1`}
                title={activeVideo.title}
                referrerPolicy="strict-origin-when-cross-origin"
                className="absolute inset-0 h-full w-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-5 bg-[#091b22] border-t border-white/10">
              <div className="text-center sm:text-left">
                <div className="text-xs sm:text-sm font-bold text-white">
                  {t('consultations.modal.bookCta')}
                </div>
                <div className="text-[11px] text-gray-400 mt-0.5">
                  {t('brand.name')} — {t('brand.tagline')}
                </div>
              </div>

              <button
                type="button"
                onClick={onBookVisit}
                className="group w-full sm:w-auto inline-flex items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-[#019897] via-[#02B0AF] to-[#00c5c3] hover:brightness-105 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] text-white font-bold text-xs sm:text-[13px] px-6 py-2.5 transition-all duration-200 shadow-[0_4px_16px_rgba(2,176,175,0.35)] hover:shadow-[0_6px_22px_rgba(2,176,175,0.48)] cursor-pointer focus-visible:outline-none border border-teal-300/30"
              >
                <span>{t('hero.primaryCta')}</span>
                <ArrowUpRight className="h-4 w-4 stroke-[2.3] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
