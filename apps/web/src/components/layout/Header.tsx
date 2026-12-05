import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { useRouterState } from '@tanstack/react-router';
import { Menu, Phone, Check } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { NAV_ITEMS } from '@/data/navigation';
import { usePublicSite } from '@/context/PublicSiteContext';
import { CLINIC_CONTACT } from '@/lib/constants';
import { cn } from '@/lib/cn';
import { Container } from '@/components/ui/Container';
import { LogoMark } from '@/components/layout/LogoMark';
import { LanguageSwitcher } from '@/components/layout/LanguageSwitcher';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { useReducedMotionSafe } from '@/hooks/useReducedMotionSafe';
import { useScrollProgress } from '@/hooks/useScrollProgress';
import { useScrollToSection } from '@/hooks/useScrollToSection';
import type { SectionId } from '@/types';

const MobileMenu = lazy(() =>
  import('@/components/layout/MobileMenu').then((m) => ({ default: m.MobileMenu }))
);

export function Header() {
  const { t, i18n } = useTranslation();
  const { settings, media } = usePublicSite();
  const isHy = i18n.language === 'hy';
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileLoaded, setMobileLoaded] = useState(false);
  const [phoneCopied, setPhoneCopied] = useState(false);
  const [spiedSection, setSpiedSection] = useState<SectionId>('home');
  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const prefersReducedMotion = useReducedMotionSafe();
  const { isScrolled } = useScrollProgress();
  const scrollToSection = useScrollToSection();
  const navBtnRefs = useRef<Partial<Record<SectionId, HTMLButtonElement | null>>>({});
  const [pill, setPill] = useState<{ left: number; width: number; ready: boolean }>({
    left: 0,
    width: 0,
    ready: false,
  });

  useEffect(() => {
    if (pathname !== '/') return;

    const updateSpiedSection = () => {
      const aboutEl = document.getElementById('about');
      if (!aboutEl) {
        setSpiedSection((prev) => (prev === 'home' ? prev : 'home'));
        return;
      }
      const rect = aboutEl.getBoundingClientRect();
      const next: SectionId = rect.top <= window.innerHeight * 0.45 ? 'about' : 'home';
      setSpiedSection((prev) => (prev === next ? prev : next));
    };

    updateSpiedSection();
    window.addEventListener('scroll', updateSpiedSection, { passive: true });
    window.addEventListener('resize', updateSpiedSection, { passive: true });

    return () => {
      window.removeEventListener('scroll', updateSpiedSection);
      window.removeEventListener('resize', updateSpiedSection);
    };
  }, [pathname]);

  const activeSection: SectionId =
    pathname === '/services'
      ? 'services'
      : pathname === '/pricing'
        ? 'pricing'
        : pathname === '/booking'
          ? 'booking'
          : pathname === '/contact'
            ? 'contact'
            : spiedSection;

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
      setTimeout(() => setPhoneCopied(false), 2200);
    } catch {
      // Fallback
    }
  };

  useEffect(() => {
    if (isDesktop && mobileOpen) {
      setMobileOpen(false);
    }
  }, [isDesktop, mobileOpen]);

  useEffect(() => {
    if (!isDesktop) return;
    let rafId = 0;
    const measure = () => {
      rafId = window.requestAnimationFrame(() => {
        const btn = navBtnRefs.current[activeSection];
        if (!btn) return;
        setPill({ left: btn.offsetLeft, width: btn.offsetWidth, ready: true });
      });
    };
    measure();
    window.addEventListener('resize', measure, { passive: true });
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', measure);
    };
  }, [activeSection, i18n.language, isDesktop]);

  return (
    <>
      <header
        style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}
        className={cn(
          'fixed top-0 left-0 right-0 z-40 w-full transition-colors duration-200 bg-white',
          isScrolled
            ? 'border-b border-gray-100 shadow-xs'
            : 'border-b border-gray-100/50'
        )}
      >
        {/* Solid top shield prevents page content from peeking above the header during iOS toolbar collapse */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-full h-[120px] bg-white"
        />
        <Container
          className={cn(
            'flex items-center justify-between gap-2 transition-[height] duration-200',
            isScrolled ? 'h-[64px]' : 'h-[68px] sm:h-[72px]'
          )}
        >
          {/* Brand Logo */}
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection('home');
            }}
            className="group flex min-w-0 items-center gap-2 sm:gap-2.5 rounded-lg focus-visible:outline-none"
          >
            <LogoMark
              src={media.logo}
              className="h-[28px] w-[28px] xs:h-[32px] xs:w-[32px] sm:h-[36px] sm:w-[36px] shrink-0 transition-transform group-hover:scale-105"
            />
            <div className="flex flex-col justify-center min-w-0">
              <span className="block text-[16px] xs:text-[18px] sm:text-[20px] font-extrabold tracking-tight text-[#0c232c] leading-none uppercase font-sans truncate">
                {settings.brandName || t('brand.name')}
              </span>
              <span className="hidden xxs:block text-[9px] xs:text-[10px] sm:text-[10.5px] font-medium text-gray-500 leading-tight mt-0.5 max-w-[105px] xs:max-w-[165px] sm:max-w-none truncate">
                {isHy ? settings.brandTagline : t('brand.tagline')}
              </span>
            </div>
          </a>

          <nav
            aria-label="Primary"
            className="relative hidden lg:flex lg:items-center lg:gap-1 xl:gap-1.5 rounded-full bg-slate-100/80 border border-slate-200/75 p-1"
          >
            {pill.ready && (
              <span
                aria-hidden="true"
                style={{
                  width: `${pill.width}px`,
                  transform: `translate3d(${pill.left}px, 0, 0)`,
                }}
                className={cn(
                  'pointer-events-none absolute left-0 top-1 bottom-1 rounded-full bg-gradient-to-r from-[#006e6d] via-[#007b7a] to-[#008281] shadow-[0_4px_14px_rgba(0,118,117,0.34)] will-change-transform',
                  prefersReducedMotion
                    ? 'transition-none'
                    : 'transition-[transform,width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]'
                )}
              />
            )}
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  ref={(el) => {
                    navBtnRefs.current[item.id] = el;
                  }}
                  type="button"
                  onClick={() => {
                    setSpiedSection(item.id);
                    scrollToSection(item.id);
                  }}
                  aria-current={isActive ? 'page' : undefined}
                  className={cn(
                    'relative rounded-full px-3.5 xl:px-4 py-1.5 text-[12.5px] xl:text-[13.5px] whitespace-nowrap transition-colors duration-200 focus-visible:outline-none cursor-pointer select-none',
                    isActive
                      ? 'font-bold text-white'
                      : 'font-medium text-slate-600 hover:text-[#02B0AF]',
                    isActive &&
                      !pill.ready &&
                      'bg-gradient-to-r from-[#006e6d] via-[#007b7a] to-[#008281] shadow-[0_4px_14px_rgba(0,118,117,0.34)]'
                  )}
                >
                  <span className="relative z-10">{t(item.translationKey)}</span>
                </button>
              );
            })}
          </nav>

          {/* Right Controls */}
          <div className="hidden lg:flex lg:items-center lg:gap-3.5 xl:gap-5">
            <LanguageSwitcher />

            <button
              type="button"
              onClick={handleCopyPhone}
              title={t('nav.copyPhoneTitle')}
              className="group relative inline-flex items-center gap-2 text-sm font-bold text-[#1f2937] transition-all hover:text-[#02B0AF] hover:border-[#02B0AF]/40 hover:bg-teal-50/60 focus-visible:outline-none rounded-full border border-slate-200/90 bg-slate-50/70 py-2 px-4 active:scale-95 cursor-pointer"
            >
              {phoneCopied ? (
                <>
                  <Check className="h-[15px] w-[15px] shrink-0 text-emerald-600 stroke-[2.5] transition-transform scale-110" />
                  <span className="whitespace-nowrap tracking-normal font-bold text-[13.5px] text-emerald-600">
                    {t('nav.copied')}
                  </span>
                </>
              ) : (
                <>
                  <Phone className="h-[15px] w-[15px] shrink-0 text-[#02B0AF] fill-[#02B0AF] stroke-[1] transition-transform group-hover:scale-110" />
                  <span className="whitespace-nowrap tracking-normal font-bold text-[13px] xl:text-[13.5px] text-[#1f2937] group-hover:text-[#02B0AF]">
                    {displayPhone}
                  </span>
                </>
              )}

              {/* Floating Tooltip Confirmation */}
              {phoneCopied && (
                <span className="absolute -bottom-8 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-[#112327] text-white text-[11px] font-bold px-2.5 py-0.5 shadow-md pointer-events-none z-50 flex items-center gap-1 transition-all duration-150">
                  <Check className="h-3 w-3 text-[#02B0AF] stroke-[2.5]" />
                  <span>{displayPhone}</span>
                </span>
              )}
            </button>
          </div>

          {/* Mobile Controls (fits cleanly down to 300px) */}
          <div className="flex items-center gap-1.5 xs:gap-2 lg:hidden shrink-0">
            <LanguageSwitcher compact />
            <button
              type="button"
              onClick={() => {
                setMobileLoaded(true);
                setMobileOpen(true);
              }}
              aria-label={t('nav.openMenu')}
              aria-expanded={mobileOpen}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-brand-200 bg-brand-50/60 text-brand-800 transition-colors hover:bg-brand-100 focus-visible:outline-none cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </Container>
      </header>

      {mobileLoaded && (
        <Suspense fallback={null}>
          <MobileMenu
            open={mobileOpen}
            activeSection={activeSection}
            onClose={() => setMobileOpen(false)}
            onNavigate={scrollToSection}
          />
        </Suspense>
      )}
    </>
  );
}
