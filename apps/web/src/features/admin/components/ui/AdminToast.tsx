import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';

export interface AdminToastMessage {
  id: number;
  type: 'success' | 'error';
  text: string;
}

interface AdminToastProps {
  toast: AdminToastMessage | null;
  onDismiss: () => void;
}

export function AdminToast({ toast, onDismiss }: AdminToastProps) {
  return (
    <div
      className="pointer-events-none fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-[70] flex max-w-[calc(100vw-2rem)] sm:max-w-md flex-col items-end gap-2"
      aria-live="polite"
      aria-atomic="true"
    >
      <AnimatePresence mode="wait">
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 20, x: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, x: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, x: 16, scale: 0.96 }}
            transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
            role={toast.type === 'error' ? 'alert' : 'status'}
            className={`pointer-events-auto flex items-center gap-3 rounded-2xl border px-4 py-3.5 text-xs sm:text-[13px] font-bold shadow-[0_14px_34px_rgba(12,35,44,0.16)] backdrop-blur-md ${
              toast.type === 'success'
                ? 'bg-white/95 border-emerald-200 text-emerald-800'
                : 'bg-white/95 border-rose-200 text-rose-700'
            }`}
          >
            <div
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                toast.type === 'success'
                  ? 'bg-emerald-50 text-emerald-600'
                  : 'bg-rose-50 text-rose-600'
              }`}
            >
              {toast.type === 'success' ? (
                <CheckCircle2 className="h-4.5 w-4.5" />
              ) : (
                <AlertCircle className="h-4.5 w-4.5" />
              )}
            </div>

            <span className="leading-snug pr-1">{toast.text}</span>

            <button
              type="button"
              onClick={onDismiss}
              aria-label="Փակել ծանուցումը"
              className="ml-auto flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
