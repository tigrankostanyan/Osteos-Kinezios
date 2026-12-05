import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useRouterState } from '@tanstack/react-router';
import { CalendarCheck, HeartPulse, Home, MapPin, Phone } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { usePublicSite } from '@/context/PublicSiteContext';
import { useReducedMotionSafe } from '@/hooks/useReducedMotionSafe';
import { useScrollToSection } from '@/hooks/useScrollToSection';
import { CLINIC_CONTACT } from '@/lib/constants';
import { cn } from '@/lib/cn';
import type { SectionId } from '@/types';

type BottomNavId = 'home' | 'services' | 'booking' | 'contact' | 'call';

interface BottomNavItem {
  id: BottomNavId;
  translationKey: string;
  icon: LucideIcon;
  sectionId?: SectionId;
  isCall?: boolean;
}

const BOTTOM_NAV_ITEMS: ReadonlyArray<BottomNavItem> = [
  { id: 'home', translationKey: 'nav.home', icon: Home, sectionId: 'home' },
  { id: 'services', translationKey: 'nav.services', icon: HeartPulse, sectionId: 'services' },
  { id: 'booking', translationKey: 'nav.booking', icon: CalendarCheck, sectionId: 'booking' },
  { id: 'contact', translationKey: 'nav.contact', icon: MapPin, sectionId: 'contact' },
  { id: 'call', translationKey: 'nav.call', icon: Phone, isCall: true },
];

const BAR_HEIGHT = 64;
const CIRCLE_SIZE = 50;
const NOTCH_DEPTH = 30;

function resolveRouteNavId(pathname: string): BottomNavId {
  if (pathname === '/services' || pathname === '/pricing') return 'services';
  if (pathname === '/booking') return 'booking';
  if (pathname === '/contact') return 'contact';
  return 'home';
}

export function MobileBottomNav() {
  const { t } = useTranslation();
  const { settings } = usePublicSite();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const scrollToSection = useScrollToSection();
  const prefersReducedMotion = useReducedMotionSafe();
  const gradientId = useId();

  const barRef = useRef<HTMLDivElement>(null);
  const callResetTimerRef = useRef<number | null>(null);
  const [barWidth, setBarWidth] = useState(360);
  const [transitionsReady, setTransitionsReady] = useState(false);
  const [pressedCall, setPressedCall] = useState(false);

  const displayPhone = settings.phoneDisplay || CLINIC_CONTACT.phoneDisplay;
  const phoneHref = `tel:${displayPhone.replace(/[^+\d]/g, '')}`;

  const routeActiveId = resolveRouteNavId(pathname);
  const activeId: BottomNavId = pressedCall ? 'call' : routeActiveId;
  const activeIndex = Math.max(
    0,
    BOTTOM_NAV_ITEMS.findIndex((item) => item.id === activeId)
  );
  const activeItem = BOTTOM_NAV_ITEMS[activeIndex] ?? BOTTOM_NAV_ITEMS[0];
  const ActiveIcon = activeItem.icon;

  useEffect(() => {
    setPressedCall(false);
    if (callResetTimerRef.current !== null) {
      window.clearTimeout(callResetTimerRef.current);
      callResetTimerRef.current = null;
    }
  }, [pathname]);

  useEffect(() => {
    return () => {
      if (callResetTimerRef.current !== null) {
        window.clearTimeout(callResetTimerRef.current);
      }
    };
  }, []);

  useLayoutEffect(() => {
    const el = barRef.current;
    if (!el) return;

    const updateWidth = () => {
      const nextWidth = el.getBoundingClientRect().width;
      if (nextWidth > 0) {
        setBarWidth(nextWidth);
      }
    };

    updateWidth();

    const rafId = window.requestAnimationFrame(() => {
      setTransitionsReady(true);
    });

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver((entries) => {
        const w = entries[0]?.contentRect.width;
        if (w && w > 0) setBarWidth(w);
      });
      observer.observe(el);
    } else {
      window.addEventListener('resize', updateWidth, { passive: true });
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      observer?.disconnect();
      window.removeEventListener('resize', updateWidth);
    };
  }, []);

  const geometry = useMemo(() => {
    const count = BOTTOM_NAV_ITEMS.length;
    const slotWidth = barWidth / count;
    const centerX = (activeIndex + 0.5) * slotWidth;
    const svgWidth = barWidth * 3;
    const midX = barWidth * 1.5;
    const notchHalfSpan = Math.min(44, Math.max(36, slotWidth * 0.62));
    const ctrlOuter = notchHalfSpan * 0.57;
    const ctrlInner = notchHalfSpan * 0.64;

    const pathD = [
      `M 0 0`,
      `L ${(midX - notchHalfSpan).toFixed(2)} 0`,
      `C ${(midX - ctrlOuter).toFixed(2)} 0, ${(midX - ctrlInner).toFixed(2)} ${NOTCH_DEPTH}, ${midX.toFixed(2)} ${NOTCH_DEPTH}`,
      `C ${(midX + ctrlInner).toFixed(2)} ${NOTCH_DEPTH}, ${(midX + ctrlOuter).toFixed(2)} 0, ${(midX + notchHalfSpan).toFixed(2)} 0`,
      `L ${svgWidth.toFixed(2)} 0`,
      `L ${svgWidth.toFixed(2)} ${BAR_HEIGHT}`,
      `L 0 ${BAR_HEIGHT}`,
      `Z`,
    ].join(' ');

    const notchTranslateX = centerX - midX;
    const circleTranslateX = centerX - CIRCLE_SIZE / 2;

    return {
      svgWidth,
      pathD,
      notchTranslateX,
      circleTranslateX,
    };
  }, [barWidth, activeIndex]);

  const handleCallTap = () => {
    setPressedCall(true);
    if (callResetTimerRef.current !== null) {
      window.clearTimeout(callResetTimerRef.current);
    }
    callResetTimerRef.current = window.setTimeout(() => {
      setPressedCall(false);
      callResetTimerRef.current = null;
    }, 1200);
  };

  const animateSlide = transitionsReady && !prefersReducedMotion;
  const slideTransition = animateSlide
    ? 'transform 420ms cubic-bezier(0.28, 1.06, 0.42, 1)'
    : 'none';

  return (
    <div className="md:hidden fixed inset-x-0 bottom-0 z-40 pointer-events-none px-2.5 pt-7 pb-0">
      {/* Shared SVG gradient definition for active floating icon */}
      <svg width="0" height="0" className="absolute pointer-events-none" aria-hidden="true">
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#006e6d" />
            <stop offset="55%" stopColor="#02B0AF" />
            <stop offset="100%" stopColor="#00c5c3" />
          </linearGradient>
        </defs>
      </svg>

      <nav
        ref={barRef}
        aria-label="Mobile Navigation"
        className="relative mx-auto w-full max-w-[460px] pointer-events-auto select-none"
      >
        <div className="relative w-full" style={{ height: `${BAR_HEIGHT}px` }}>
          {/* Curved notched white bar surface */}
          <div
            aria-hidden="true"
            style={{
              filter:
                'drop-shadow(0 -6px 20px rgba(12, 35, 44, 0.11)) drop-shadow(0 -1px 4px rgba(0, 118, 117, 0.06))',
            }}
            className="pointer-events-none absolute inset-0"
          >
            <div className="relative h-full w-full overflow-hidden rounded-t-[24px] rounded-b-none">
              <svg
                width={geometry.svgWidth}
                height={BAR_HEIGHT}
                viewBox={`0 0 ${geometry.svgWidth} ${BAR_HEIGHT}`}
                fill="none"
                style={{
                  width: `${geometry.svgWidth}px`,
                  height: `${BAR_HEIGHT}px`,
                  transform: `translate3d(${geometry.notchTranslateX.toFixed(2)}px, 0, 0)`,
                  transition: slideTransition,
                }}
                className="block will-change-transform"
              >
                <path
                  d={geometry.pathD}
                  fill="#ffffff"
                  stroke="rgba(12, 35, 44, 0.07)"
                  strokeWidth="1"
                />
              </svg>
            </div>
          </div>

          {/* Elevated sliding active circular button */}
          <div
            aria-hidden="true"
            style={{
              width: `${CIRCLE_SIZE}px`,
              height: `${CIRCLE_SIZE}px`,
              top: '-26px',
              left: 0,
              transform: `translate3d(${geometry.circleTranslateX.toFixed(2)}px, 0, 0)`,
              transition: slideTransition,
            }}
            className="pointer-events-none absolute z-20 flex items-center justify-center rounded-full bg-white border border-teal-500/15 shadow-[0_8px_22px_rgba(0,118,117,0.22),0_2px_6px_rgba(12,35,44,0.08)] will-change-transform"
          >
            <span key={activeId} className="mobile-nav-icon-pop flex items-center justify-center">
              <ActiveIcon
                className="h-[22px] w-[22px]"
                stroke={`url(#${gradientId})`}
                strokeWidth={2.25}
              />
            </span>
          </div>

          {/* Interactive navigation slots */}
          <div className="relative z-10 grid h-full grid-cols-5 items-end">
            {BOTTOM_NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = item.id === activeId;
              const label = t(item.translationKey);

              const content = (
                <>
                  <span
                    className={cn(
                      'flex h-6 w-6 items-center justify-center transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]',
                      isActive
                        ? 'opacity-0 -translate-y-3 scale-75 pointer-events-none'
                        : 'opacity-100 translate-y-0 scale-100 text-slate-600'
                    )}
                  >
                    <Icon className="h-[20px] w-[20px]" strokeWidth={1.85} />
                  </span>
                  <span
                    className={cn(
                      'mt-1 block max-w-full truncate px-0.5 text-[9.5px] xs:text-[10.5px] leading-none tracking-[-0.01em] transition-colors duration-200',
                      isActive ? 'font-bold text-[#0c232c]' : 'font-medium text-slate-500'
                    )}
                  >
                    {label}
                  </span>
                </>
              );

              if (item.isCall) {
                return (
                  <a
                    key={item.id}
                    href={phoneHref}
                    onClick={handleCallTap}
                    aria-label={label}
                    className="flex h-full flex-col items-center justify-end pb-2.5 pt-1.5 cursor-pointer focus-visible:outline-none active:scale-95 transition-transform"
                  >
                    {content}
                  </a>
                );
              }

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setPressedCall(false);
                    if (item.sectionId) {
                      scrollToSection(item.sectionId);
                    }
                  }}
                  aria-label={label}
                  aria-current={isActive ? 'page' : undefined}
                  className="flex h-full flex-col items-center justify-end pb-2.5 pt-1.5 cursor-pointer focus-visible:outline-none active:scale-95 transition-transform"
                >
                  {content}
                </button>
              );
            })}
          </div>
        </div>

        {/* Seamless safe-area base anchored flush to the bottom edge */}
        <div
          aria-hidden="true"
          className="relative -mt-px w-full bg-white"
          style={{ height: 'env(safe-area-inset-bottom, 0px)' }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-full h-[64px] bg-white"
        />
      </nav>
    </div>
  );
}
