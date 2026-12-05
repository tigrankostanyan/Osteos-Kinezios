import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Phone, X, Check, ArrowUpRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { NAV_ITEMS } from '@/data/navigation';
import { usePublicSite } from '@/context/PublicSiteContext';
import { CLINIC_CONTACT } from '@/lib/constants';
import { cn } from '@/lib/cn';
import { Button } from '@/components/ui/Button';
import { LogoMark } from '@/components/layout/LogoMark';
import { LanguageSwitcher } from '@/components/layout/LanguageSwitcher';
import type { SectionId } from '@/types';

interface MobileMenuProps {
  open: boolean;
  activeSection: SectionId;
  onClose: () => void;
  onNavigate: (id: SectionId) => void;
}

export function MobileMenu({
  open,
  activeSection,
  onClose,
  onNavigate,
}: MobileMenuProps) {
  const { t, i18n } = useTranslation();
  const { settings, media } = usePublicSite();
  const isHy = i18n.language === 'hy';
  const [phoneCopied, setPhoneCopied] = useState(false);
  const displayPhone = settings.phoneDisplay || CLINIC_CONTACT.phoneDisplay;

  const handleCopyPhone = async (e: React.MouseEvent) => {
    e.preventDefault();
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(displayPhone);
      } else {
        const textArea = document.createElement('textarea');
        textArea.value = displayPhone;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
      }
      setPhoneCopied(true);
      setTimeout(() => setPhoneCopied(false), 2000);
    } catch {
      // Fallback
    }
  };

  // Lock body scroll while mobile drawer is open
  useEffect(() => {
    if (!open) return;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  const handleItemClick = (id: SectionId) => {
    onClose();
    window.setTimeout(() => onNavigate(id), 120);
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-brand-950/50 backdrop-blur-xs"
            aria-hidden="true"
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={t('brand.name')}
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="fixed bottom-0 right-0 top-0 flex w-full max-w-sm flex-col justify-between overflow-y-auto bg-surface-white p-4 xxs:p-6 shadow-elevated"
          >
            <div>
              <div className="flex items-center justify-between gap-2 border-b border-brand-100 pb-4">
                <div className="flex items-center gap-2.5 min-w-0">
                  <LogoMark src={media.logo} className="h-8 w-8 shrink-0" />
                  <div className="min-w-0">
                    <span className="block text-lg font-extrabold tracking-tight text-[#0c232c] leading-tight">
                      {settings.brandName || t('brand.name')}
                    </span>
                    <span className="block text-xs text-ink-muted break-words leading-tight mt-0.5">
                      {isHy ? settings.brandTagline || t('brand.tagline') : t('brand.tagline')}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label={t('nav.closeMenu')}
                  className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-brand-100 text-ink-primary hover:bg-brand-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <nav className="mt-5 flex flex-col gap-1.5" aria-label="Mobile">
                {NAV_ITEMS.map((item) => {
                  const isActive = activeSection === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleItemClick(item.id)}
                      className={cn(
                        'flex min-h-[46px] w-full items-center justify-between rounded-lg px-3.5 py-2.5 text-left text-sm xxs:text-base font-semibold transition-colors break-words',
                        isActive
                          ? 'bg-brand-50 text-brand-700'
                          : 'text-ink-primary hover:bg-brand-50/60'
                      )}
                    >
                      <span>{t(item.translationKey)}</span>
                      {isActive && (
                        <span className="h-2 w-2 shrink-0 rounded-full bg-brand-600" />
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>

            <div className="mt-8 space-y-4 border-t border-brand-100 pt-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-ink-muted">
                  {t('nav.switchLanguage')}
                </span>
                <LanguageSwitcher />
              </div>

              <button
                type="button"
                onClick={handleCopyPhone}
                className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-teal-200/80 bg-teal-50/70 px-3 py-2.5 text-xs xxs:text-sm font-bold text-teal-800 hover:bg-teal-100 transition-colors cursor-pointer"
              >
                {phoneCopied ? (
                  <>
                    <Check className="h-4 w-4 shrink-0 text-emerald-600 stroke-[2.5]" />
                    <span className="text-emerald-700 font-bold">
                      {t('nav.copied')}
                    </span>
                  </>
                ) : (
                  <>
                    <Phone className="h-4 w-4 shrink-0 text-[#02B0AF]" />
                    <span className="break-all">{displayPhone}</span>
                  </>
                )}
              </button>

              <Button
                fullWidth
                size="md"
                onClick={() => handleItemClick('booking')}
                className="gap-2 text-[14px]"
              >
                <span>{t('nav.bookCta')}</span>
                <ArrowUpRight className="h-4 w-4 stroke-[2.3]" />
              </Button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

