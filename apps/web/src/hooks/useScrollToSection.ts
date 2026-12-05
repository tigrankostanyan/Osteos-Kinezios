import { useCallback } from 'react';
import { useNavigate, useRouterState } from '@tanstack/react-router';
import { HEADER_OFFSET_PX } from '@/lib/constants';
import { getLenisInstance } from '@/hooks/useLenis';
import type { SectionId } from '@/types';

const PAGE_ROUTES: Partial<Record<SectionId, '/services' | '/pricing' | '/booking' | '/contact'>> = {
  services: '/services',
  pricing: '/pricing',
  booking: '/booking',
  contact: '/contact',
};

let pendingHomeSection: SectionId | null = null;

export function consumePendingHomeSection(): SectionId | null {
  const next = pendingHomeSection;
  pendingHomeSection = null;
  return next;
}

export function scrollWindowToTop(instant = false): void {
  const lenis = getLenisInstance();
  if (lenis) {
    lenis.scrollTo(0, { immediate: instant });
    return;
  }
  window.scrollTo({ top: 0, behavior: instant ? 'auto' : 'smooth' });
}

export function scrollElementIntoView(sectionId: SectionId): boolean {
  window.dispatchEvent(new CustomEvent('kinezo:reveal-section', { detail: sectionId }));
  const element = document.getElementById(sectionId);
  if (!element) return false;

  const lenis = getLenisInstance();
  if (lenis) {
    lenis.scrollTo(element, { offset: -HEADER_OFFSET_PX });
    return true;
  }

  const top = element.getBoundingClientRect().top + window.scrollY - HEADER_OFFSET_PX;
  window.scrollTo({
    top: Math.max(0, top),
    behavior: 'smooth',
  });
  return true;
}

export function useScrollToSection() {
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  return useCallback(
    (sectionId: SectionId) => {
      const targetRoute = PAGE_ROUTES[sectionId];
      if (targetRoute) {
        if (pathname === targetRoute) {
          scrollWindowToTop(false);
        } else {
          void navigate({ to: targetRoute }).then(() => {
            requestAnimationFrame(() => scrollWindowToTop(true));
          });
        }
        return;
      }

      if (sectionId === 'home') {
        if (pathname === '/') {
          scrollWindowToTop(false);
        } else {
          pendingHomeSection = null;
          void navigate({ to: '/' }).then(() => {
            requestAnimationFrame(() => scrollWindowToTop(true));
          });
        }
        return;
      }

      if (pathname === '/') {
        scrollElementIntoView(sectionId);
        return;
      }

      pendingHomeSection = sectionId;
      void navigate({ to: '/' });
    },
    [navigate, pathname]
  );
}
