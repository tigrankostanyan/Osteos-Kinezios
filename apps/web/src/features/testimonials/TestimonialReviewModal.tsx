import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Send, Star, X } from 'lucide-react';
import { ENTITY_LIMITS } from '@/features/admin/constants/fieldLimits';
import { apiRequest } from '@/lib/apiClient';

interface TestimonialReviewModalProps {
  open: boolean;
  onClose: () => void;
}

export function TestimonialReviewModal({ open, onClose }: TestimonialReviewModalProps) {
  const [name, setName] = useState('');
  const [caseLabel, setCaseLabel] = useState('');
  const [rating, setRating] = useState(5);
  const [quote, setQuote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!open) return;
    setSubmitted(false);
    setError(null);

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
  }, [open, onClose]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (name.trim().length < 2) {
      setError('Խնդրում ենք մուտքագրել Ձեր անունը');
      return;
    }
    if (quote.trim().length < 10) {
      setError('Խնդրում ենք գրել առնվազն 10 նիշ կարծիք');
      return;
    }

    setSubmitting(true);
    try {
      await apiRequest('/api/v1/testimonials/submit', {
        method: 'POST',
        body: {
          name: name.trim(),
          caseLabel: caseLabel.trim() || 'Պացիենտ',
          rating,
          quote: quote.trim(),
        },
      });
      setSubmitted(true);
      setName('');
      setCaseLabel('');
      setRating(5);
      setQuote('');
    } catch (err) {
      setError(
        err instanceof Error && err.message
          ? err.message
          : 'Չհաջողվեց ուղարկել կարծիքը։ Փորձեք կրկին։',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0c232c]/55 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="review-modal-title"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            data-lenis-prevent
            className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-[28px] border border-teal-100 bg-white p-6 sm:p-7 shadow-[0_24px_60px_rgba(12,35,44,0.25)]"
          >
            <div className="flex items-start justify-between gap-3 mb-5">
              <div>
                <h3
                  id="review-modal-title"
                  className="text-lg sm:text-xl font-black text-[#112327] tracking-tight"
                >
                  Կիսվեք Ձեր փորձով
                </h3>
                <p className="text-xs sm:text-[13px] font-medium text-slate-500 mt-1">
                  Ձեր կարծիքը կհրապարակվի կայքում ադմինիստրատորի հաստատումից հետո
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Փակել"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 hover:text-slate-700 transition-colors cursor-pointer"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            {submitted ? (
              <div className="space-y-4">
                <div className="flex items-start gap-3 rounded-2xl bg-emerald-50 border border-emerald-200 p-4 text-emerald-800">
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600 mt-0.5" />
                  <p className="text-xs sm:text-sm font-bold leading-relaxed">
                    Շնորհակալություն։ Ձեր կարծիքը ուղարկվեց և կհրապարակվի հաստատումից հետո։
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  className="w-full rounded-full bg-slate-100 py-3 text-sm font-bold text-slate-700 hover:bg-slate-200 transition-colors cursor-pointer"
                >
                  Փակել
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Ձեր անունը *
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={ENTITY_LIMITS.testimonial.name}
                      value={name}
                      onChange={(e) => setName(e.target.value.slice(0, ENTITY_LIMITS.testimonial.name))}
                      placeholder="Օր.՝ Անի Մարտիրոսյան"
                      className={`w-full rounded-xl border bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#112327] focus:bg-white focus:outline-none transition-colors ${
                        name.length >= ENTITY_LIMITS.testimonial.name
                          ? 'border-rose-400 focus:border-rose-500 ring-1 ring-rose-200'
                          : 'border-slate-200 focus:border-[#02B0AF]'
                      }`}
                    />
                    <div className="mt-1 flex justify-end">
                      <span
                        className={`text-[10.5px] font-bold tabular-nums ${
                          name.length >= ENTITY_LIMITS.testimonial.name
                            ? 'text-rose-600'
                            : name.length >= Math.floor(ENTITY_LIMITS.testimonial.name * 0.85)
                              ? 'text-amber-600'
                              : 'text-slate-400'
                        }`}
                      >
                        {name.length} / {ENTITY_LIMITS.testimonial.name}
                      </span>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Ինչ խնդրով եք դիմել
                    </label>
                    <input
                      type="text"
                      maxLength={ENTITY_LIMITS.testimonial.caseLabel}
                      value={caseLabel}
                      onChange={(e) =>
                        setCaseLabel(e.target.value.slice(0, ENTITY_LIMITS.testimonial.caseLabel))
                      }
                      placeholder="Օր.՝ Մեջքի ցավ / Կինեզոթերապիա"
                      className={`w-full rounded-xl border bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#112327] focus:bg-white focus:outline-none transition-colors ${
                        caseLabel.length >= ENTITY_LIMITS.testimonial.caseLabel
                          ? 'border-rose-400 focus:border-rose-500 ring-1 ring-rose-200'
                          : 'border-slate-200 focus:border-[#02B0AF]'
                      }`}
                    />
                    <div className="mt-1 flex justify-end">
                      <span
                        className={`text-[10.5px] font-bold tabular-nums ${
                          caseLabel.length >= ENTITY_LIMITS.testimonial.caseLabel
                            ? 'text-rose-600'
                            : caseLabel.length >=
                                Math.floor(ENTITY_LIMITS.testimonial.caseLabel * 0.85)
                              ? 'text-amber-600'
                              : 'text-slate-400'
                        }`}
                      >
                        {caseLabel.length} / {ENTITY_LIMITS.testimonial.caseLabel}
                      </span>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Գնահատական
                  </label>
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        className="p-1 cursor-pointer transition-transform hover:scale-110"
                        aria-label={`${star} աստղ`}
                      >
                        <Star
                          className={`h-6 w-6 ${
                            star <= rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Ձեր կարծիքը * (առավելագույնը {ENTITY_LIMITS.testimonial.quote} նիշ)
                  </label>
                  <textarea
                    required
                    rows={4}
                    maxLength={ENTITY_LIMITS.testimonial.quote}
                    value={quote}
                    onChange={(e) =>
                      setQuote(e.target.value.slice(0, ENTITY_LIMITS.testimonial.quote))
                    }
                    placeholder="Գրեք Ձեր տպավորությունները բուժման և մասնագետների մասին..."
                    className={`w-full rounded-xl border bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#112327] focus:bg-white focus:outline-none resize-none transition-colors ${
                      quote.length >= ENTITY_LIMITS.testimonial.quote
                        ? 'border-rose-400 focus:border-rose-500 ring-1 ring-rose-200'
                        : 'border-slate-200 focus:border-[#02B0AF]'
                    }`}
                  />
                  <div className="mt-1 flex justify-end">
                    <span
                      className={`text-[11px] font-bold tabular-nums ${
                        quote.length >= ENTITY_LIMITS.testimonial.quote
                          ? 'text-rose-600'
                          : quote.length >= Math.floor(ENTITY_LIMITS.testimonial.quote * 0.85)
                            ? 'text-amber-600'
                            : 'text-slate-400'
                      }`}
                    >
                      {quote.length} / {ENTITY_LIMITS.testimonial.quote}
                    </span>
                  </div>
                </div>

                {error && <p className="text-xs font-bold text-rose-600">{error}</p>}

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#019897] via-[#02B0AF] to-[#00c5c3] py-3.5 text-sm font-bold text-white shadow-[0_6px_18px_rgba(2,176,175,0.32)] hover:brightness-105 disabled:opacity-60 transition-all cursor-pointer"
                >
                  <Send className="h-4 w-4" />
                  <span>{submitting ? 'Ուղարկվում է...' : 'Ուղարկել կարծիքը'}</span>
                </button>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
