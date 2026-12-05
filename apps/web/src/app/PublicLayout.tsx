import { Suspense, lazy, useEffect, useState } from 'react';
import { Outlet } from '@tanstack/react-router';
import { Header } from '@/components/layout/Header';
import { MobileBottomNav } from '@/components/layout/MobileBottomNav';
import { DeferredSection } from '@/components/ui/DeferredSection';
import { PublicSiteProvider } from '@/context/PublicSiteContext';
import { useLenis } from '@/hooks/useLenis';

const Footer = lazy(() =>
  import('@/components/layout/Footer').then((m) => ({ default: m.Footer }))
);

const FloatingWidgets = lazy(() =>
  import('@/components/ui/FloatingWidgets').then((m) => ({ default: m.FloatingWidgets }))
);

export function PublicLayout() {
  useLenis();
  const [showWidgets, setShowWidgets] = useState(false);

  useEffect(() => {
    if (showWidgets) return;

    const activate = () => setShowWidgets(true);

    window.addEventListener('scroll', activate, { passive: true, once: true });
    window.addEventListener('wheel', activate, { passive: true, once: true });
    window.addEventListener('touchstart', activate, { passive: true, once: true });

    return () => {
      window.removeEventListener('scroll', activate);
      window.removeEventListener('wheel', activate);
      window.removeEventListener('touchstart', activate);
    };
  }, [showWidgets]);

  return (
    <PublicSiteProvider>
      <div className="flex min-h-screen flex-col">
        <Header />
        <main className="flex-1 pt-[calc(68px+env(safe-area-inset-top,0px))] sm:pt-[calc(72px+env(safe-area-inset-top,0px))]">
          <Outlet />
        </main>
        <DeferredSection minHeight={480}>
          <Footer />
        </DeferredSection>
        <MobileBottomNav />
        {showWidgets && (
          <Suspense fallback={null}>
            <FloatingWidgets />
          </Suspense>
        )}
      </div>
    </PublicSiteProvider>
  );
}
