import { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { ChevronDown, Globe } from 'lucide-react';
import { SUPPORTED_LOCALES } from '@/lib/constants';
import { switchLocale } from '@/lib/i18n';
import { cn } from '@/lib/cn';
import type { SupportedLocale } from '@/types';

interface LanguageSwitcherProps {
  compact?: boolean;
  className?: string;
}

export function LanguageSwitcher({
  compact = false,
  className,
}: LanguageSwitcherProps) {
  const { i18n, t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const currentLang = (i18n.resolvedLanguage ?? i18n.language ?? 'hy') as SupportedLocale;
  const currentLocale = SUPPORTED_LOCALES.find((l) => l.code === currentLang) ?? SUPPORTED_LOCALES[0];

  const handleSelect = (code: SupportedLocale) => {
    void switchLocale(code);
    setIsOpen(false);
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  return (
    <div
      ref={containerRef}
      className={cn('relative inline-block text-left', className)}
    >
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        aria-label={`${currentLocale.shortLabel} — ${t('nav.switchLanguage')}`}
        className={cn(
          'inline-flex items-center gap-1.5 rounded-full border border-slate-200/90 bg-white/90 px-3 py-1.5 text-xs font-bold text-slate-700 shadow-2xs transition-all duration-200 hover:border-[#02B0AF] hover:text-[#02B0AF] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#02B0AF]/20',
          compact && 'px-2.5 py-1 text-[11px] gap-1',
          isOpen && 'border-[#02B0AF] text-[#02B0AF] ring-2 ring-[#02B0AF]/15'
        )}
      >
        <Globe className={cn('h-3.5 w-3.5 text-[#02B0AF] shrink-0', compact && 'h-3 w-3')} />
        <span className="font-extrabold tracking-tight">{currentLocale.shortLabel}</span>
        <ChevronDown
          className={cn(
            'h-3.5 w-3.5 text-slate-400 transition-transform duration-200 shrink-0',
            isOpen && 'rotate-180 text-[#02B0AF]'
          )}
        />
      </button>

      {isOpen && (
        <div
          role="listbox"
          className="absolute right-0 z-50 mt-1.5 min-w-[120px] overflow-hidden rounded-2xl border border-slate-100 bg-white p-1 shadow-lg ring-1 ring-black/5 animate-in fade-in zoom-in-95 duration-150"
        >
          {SUPPORTED_LOCALES.map((locale) => {
            const isActive = currentLang === locale.code;
            return (
              <button
                key={locale.code}
                role="option"
                aria-selected={isActive}
                type="button"
                onClick={() => handleSelect(locale.code)}
                className={cn(
                  'flex w-full items-center justify-between gap-2 rounded-xl px-3 py-1.5 text-left text-xs font-bold transition-colors cursor-pointer',
                  isActive
                    ? 'bg-[#02B0AF]/10 text-[#02B0AF]'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-[#112327]'
                )}
              >
                <span>{locale.nativeLabel}</span>
                <span
                  className={cn(
                    'text-[10px] uppercase font-extrabold',
                    isActive ? 'text-[#02B0AF]' : 'text-slate-400'
                  )}
                >
                  {locale.shortLabel}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
