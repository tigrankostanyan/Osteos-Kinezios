import { useEffect, useState } from 'react';
import { ExternalLink, LogOut, PanelLeftClose, PanelLeftOpen, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useNavigate } from '@tanstack/react-router';
import { LogoMark } from '@/components/layout/LogoMark';
import { useAdminAuth } from '@/features/admin/auth/AdminAuthContext';
import { useAdminStore } from '@/features/admin/context/AdminStoreContext';
import type { AdminPageId, AdminSectionId } from '@/features/admin/types';
import { cn } from '@/lib/cn';
import { AdminSidebarNav } from './AdminSidebarNav';

interface AdminSidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
}

export function AdminSidebar({
  mobileOpen,
  onCloseMobile,
  collapsed = false,
  onToggleCollapse,
}: AdminSidebarProps) {
  const navigate = useNavigate();
  const { logoutAdmin } = useAdminAuth();
  const {
    activePage,
    setActivePage,
    activeSection,
    setActiveSection,
    bookings,
    inquiries,
    testimonials,
    settings,
    media,
  } = useAdminStore();

  const [sectionsOpen, setSectionsOpen] = useState(activePage === 'sections');

  useEffect(() => {
    if (activePage === 'sections') {
      setSectionsOpen(true);
    }
  }, [activePage]);

  const handleLogout = async () => {
    await logoutAdmin();
  };

  const unreadBookingsCount =
    bookings.filter((b) => b.status === 'pending').length +
    inquiries.filter((i) => !i.answered).length;

  const pendingTestimonialsCount = testimonials.filter((t) => t.isActive === false).length;

  const getBadgeCount = (id: AdminPageId): number => {
    if (id === 'bookings') return unreadBookingsCount;
    if (id === 'testimonials') return pendingTestimonialsCount;
    return 0;
  };

  const handleSelectPage = (id: AdminPageId) => {
    if (id === 'sections') {
      if (activePage === 'sections') {
        setSectionsOpen((prev) => !prev);
      } else {
        setActivePage('sections');
        setSectionsOpen(true);
      }
      return;
    }
    setActivePage(id);
    onCloseMobile();
  };

  const handleSelectSection = (sectionId: AdminSectionId) => {
    setActivePage('sections');
    setActiveSection(sectionId);
    onCloseMobile();
  };

  const renderSidebarContent = (isMobile: boolean) => {
    const isCollapsed = !isMobile && collapsed;

    return (
      <div className="flex h-full flex-col justify-between bg-white py-5 sm:py-6 select-none overflow-hidden">
        <div
          className={cn(
            'flex items-center pb-5 border-b border-slate-100/80 shrink-0',
            isCollapsed ? 'flex-col gap-3 px-2 justify-center' : 'justify-between px-5 sm:px-6',
          )}
        >
          <button
            type="button"
            onClick={() => handleSelectPage('dashboard')}
            title={settings.brandName || 'Վահանակ'}
            className={cn(
              'flex items-center text-left focus-visible:outline-none cursor-pointer group min-w-0',
              isCollapsed ? 'justify-center' : 'gap-2.5',
            )}
          >
            {media.logo && (
              <LogoMark
                src={media.logo}
                alt={settings.brandName || 'Logo'}
                className="h-8 w-8 shrink-0 transition-transform duration-200 group-hover:scale-105"
              />
            )}
            {!isCollapsed && settings.brandName && (
              <span className="text-[21px] font-black tracking-tight leading-none text-[#112327] truncate">
                {settings.brandName}
              </span>
            )}
          </button>

          {!isMobile && onToggleCollapse && (
            <button
              type="button"
              onClick={onToggleCollapse}
              title={isCollapsed ? 'Բացել մենյուն' : 'Փակել մենյուն'}
              aria-label={isCollapsed ? 'Բացել մենյուն' : 'Փակել մենյուն'}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-slate-100/90 text-slate-500 hover:bg-[#02B0AF]/15 hover:text-[#02B0AF] transition-colors cursor-pointer"
            >
              {isCollapsed ? (
                <PanelLeftOpen className="h-4 w-4" />
              ) : (
                <PanelLeftClose className="h-4 w-4" />
              )}
            </button>
          )}

          {isMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Փակել մենյուն"
              className="lg:hidden flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-500 hover:bg-[#02B0AF]/15 hover:text-[#02B0AF] transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <AdminSidebarNav
          isMobile={isMobile}
          isCollapsed={isCollapsed}
          activePage={activePage}
          activeSection={activeSection}
          sectionsOpen={sectionsOpen}
          getBadgeCount={getBadgeCount}
          onSelectPage={handleSelectPage}
          onSelectSection={handleSelectSection}
        />

        <div className="shrink-0 space-y-1 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={() => navigate({ to: '/' })}
            title={isCollapsed ? 'Կայքի դիտում' : undefined}
            aria-label="Կայքի դիտում"
            className={cn(
              'flex w-full items-center py-2.5 text-[13.5px] font-semibold text-slate-500 hover:text-[#02B0AF] hover:bg-slate-50 transition-colors cursor-pointer group',
              isCollapsed ? 'justify-center px-2' : 'gap-3.5 px-6 sm:px-7',
            )}
          >
            <ExternalLink className="h-[18px] w-[18px] shrink-0 text-slate-400 group-hover:text-[#02B0AF] transition-colors" />
            {!isCollapsed && <span className="truncate">Կայքի դիտում</span>}
          </button>

          <button
            type="button"
            onClick={handleLogout}
            title={isCollapsed ? 'Ելք' : undefined}
            aria-label="Ելք"
            className={cn(
              'flex w-full items-center py-2.5 text-[13.5px] font-semibold text-slate-500 hover:text-rose-600 hover:bg-rose-50/60 transition-colors cursor-pointer group',
              isCollapsed ? 'justify-center px-2' : 'gap-3.5 px-6 sm:px-7',
            )}
          >
            <LogOut className="h-[18px] w-[18px] shrink-0 text-slate-400 group-hover:text-rose-600 transition-colors" />
            {!isCollapsed && <span className="truncate">Ելք</span>}
          </button>
        </div>
      </div>
    );
  };

  return (
    <>
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 hidden lg:flex lg:flex-col border-r border-slate-200/80 bg-white shadow-[2px_0_16px_rgba(12,35,44,0.02)] transition-[width] duration-300 ease-out',
          collapsed ? 'lg:w-[80px]' : 'lg:w-[256px]',
        )}
      >
        {renderSidebarContent(false)}
      </aside>

      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={onCloseMobile}
              className="fixed inset-0 bg-[#0c232c]/55 backdrop-blur-xs"
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 w-[256px] max-w-[84vw] h-full shadow-2xl"
            >
              {renderSidebarContent(true)}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
