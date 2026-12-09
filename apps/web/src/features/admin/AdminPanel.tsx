import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AdminSidebar } from '@/features/admin/components/layout/AdminSidebar';
import { AdminTopbar } from '@/features/admin/components/layout/AdminTopbar';
import { useAdminStore } from '@/features/admin/context/AdminStoreContext';
import { BookingsView } from '@/features/admin/views/BookingsView';
import { ConsultationsView } from '@/features/admin/views/ConsultationsView';
import { DashboardView } from '@/features/admin/views/dashboard/DashboardView';
import { FaqView } from '@/features/admin/views/FaqView';
import { ServicesView } from '@/features/admin/views/ServicesView';
import { SettingsView } from '@/features/admin/views/SettingsView';
import { SiteSectionsView } from '@/features/admin/views/SiteSectionsView';
import { TestimonialsView } from '@/features/admin/views/TestimonialsView';

export function AdminPanel() {
  const { activePage } = useAdminStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    try {
      return window.localStorage.getItem('kinezo_admin_sidebar_collapsed') === '1';
    } catch {
      return false;
    }
  });

  const handleToggleCollapse = () => {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem('kinezo_admin_sidebar_collapsed', next ? '1' : '0');
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activePage]);

  return (
    <div className="flex min-h-screen w-full bg-[#F5F8FA] text-[#112327] font-sans">
      <AdminSidebar
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        collapsed={sidebarCollapsed}
        onToggleCollapse={handleToggleCollapse}
      />

      <div
        className={`flex flex-1 flex-col min-w-0 min-h-screen transition-[padding] duration-300 ease-out ${
          sidebarCollapsed ? 'lg:pl-[80px]' : 'lg:pl-[256px]'
        }`}
      >
        <AdminTopbar onOpenMobile={() => setMobileOpen(true)} />

        <main className="mx-auto flex-1 w-full max-w-[1680px] px-3.5 xs:px-5 sm:px-7 lg:px-8 py-5 sm:py-7 lg:py-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={activePage}
              initial={{ opacity: 0, y: 14, scale: 0.995 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.996 }}
              transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
              className="w-full"
            >
              {activePage === 'dashboard' && <DashboardView />}
              {activePage === 'sections' && <SiteSectionsView />}
              {activePage === 'bookings' && <BookingsView />}
              {activePage === 'services' && <ServicesView />}
              {activePage === 'consultations' && <ConsultationsView />}
              {activePage === 'testimonials' && <TestimonialsView />}
              {activePage === 'faq' && <FaqView />}
              {activePage === 'settings' && <SettingsView />}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
