import { useEffect, useState } from 'react';
import {
  Activity,
  ChevronDown,
  ExternalLink,
  FileQuestion,
  Globe,
  Home,
  LayoutTemplate,
  LogOut,
  Mail,
  MessageSquareQuote,
  Scale,
  Settings,
  Sparkles,
  Stethoscope,
  Video,
  X,
  type LucideIcon,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useNavigate } from '@tanstack/react-router';
import { LogoMark } from '@/components/layout/LogoMark';
import { useAdminAuth } from '@/features/admin/auth/AdminAuthContext';
import { useAdminStore } from '@/features/admin/context/AdminStoreContext';
import type { AdminPageId, AdminSectionId } from '@/features/admin/types';
import { cn } from '@/lib/cn';

interface NavEntry {
  id: AdminPageId;
  label: string;
  icon: LucideIcon;
  showBadge?: boolean;
}

const SIDEBAR_ITEMS: ReadonlyArray<NavEntry> = [
  { id: 'dashboard', label: 'Վահանակ', icon: Home },
  { id: 'sections', label: 'Կայքի բաժիններ', icon: LayoutTemplate },
  { id: 'bookings', label: 'Գրանցումներ', icon: Mail, showBadge: true },
  { id: 'services', label: 'Ծառայություններ', icon: Activity },
  { id: 'consultations', label: 'Վիդեո այցեր', icon: Video },
  { id: 'testimonials', label: 'Կարծիքներ', icon: MessageSquareQuote, showBadge: true },
  { id: 'faq', label: 'ՀՏՀ (FAQ)', icon: FileQuestion },
  { id: 'settings', label: 'Կարգավորումներ', icon: Settings },
];

const SITE_SECTION_SUBITEMS: ReadonlyArray<{
  id: AdminSectionId;
  label: string;
  icon: LucideIcon;
}> = [
  { id: 'hero', label: 'Գլխավոր էկրան', icon: Sparkles },
  { id: 'diagnostic', label: 'Գնահատում', icon: Activity },
  { id: 'comparison', label: 'Գներ և համեմատություն', icon: Scale },
  { id: 'about', label: 'Մեր մասին', icon: Stethoscope },
  { id: 'contacts', label: 'Կոնտակտներ և Լոգո', icon: Globe },
];

interface AdminSidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function AdminSidebar({ mobileOpen, onCloseMobile }: AdminSidebarProps) {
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

  const renderSidebarContent = (isMobile: boolean) => (
    <div className="flex h-full flex-col justify-between bg-white py-5 sm:py-6 select-none overflow-hidden">
      <div className="flex items-center justify-between px-6 sm:px-7 pb-5 border-b border-slate-100/80 shrink-0">
        <button
          type="button"
          onClick={() => handleSelectPage('dashboard')}
          className="flex items-center gap-2.5 text-left focus-visible:outline-none cursor-pointer group"
        >
          {media.logo && (
            <LogoMark
              src={media.logo}
              alt={settings.brandName || 'Logo'}
              className="h-8 w-8 shrink-0 transition-transform duration-200 group-hover:scale-105"
            />
          )}
          {settings.brandName && (
            <span className="text-[22px] font-black tracking-tight leading-none text-[#112327] truncate">
              {settings.brandName}
            </span>
          )}
        </button>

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

      <nav className="flex-1 overflow-y-auto py-4 space-y-1">
        {SIDEBAR_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.id;
          const isSectionsItem = item.id === 'sections';
          const badgeCount = getBadgeCount(item.id);

          return (
            <div key={item.id}>
              <button
                type="button"
                onClick={() => handleSelectPage(item.id)}
                className={cn(
                  'relative flex w-full items-center justify-between px-6 sm:px-7 py-3 text-[13.5px] transition-colors duration-200 cursor-pointer group',
                  isActive
                    ? 'font-extrabold text-[#02B0AF]'
                    : 'font-semibold text-slate-500 hover:text-[#112327] hover:bg-slate-50/80',
                )}
              >
                {isActive && (
                  <motion.span
                    layoutId={isMobile ? 'admin-sidebar-ind-mobile' : 'admin-sidebar-ind-desktop'}
                    transition={{ type: 'spring', stiffness: 320, damping: 30, mass: 0.8 }}
                    className="pointer-events-none absolute inset-0 bg-[#02B0AF]/[0.07]"
                  >
                    <span className="absolute left-0 top-1.5 bottom-1.5 w-[5px] rounded-r-full bg-[#02B0AF]" />
                  </motion.span>
                )}

                <span className="relative z-10 flex items-center gap-3.5 min-w-0">
                  <Icon
                    className={cn(
                      'h-[19px] w-[19px] shrink-0 transition-colors duration-200',
                      isActive
                        ? 'text-[#02B0AF] stroke-[2.3]'
                        : 'text-slate-400 group-hover:text-slate-700 stroke-[1.9]',
                    )}
                  />
                  <span className="truncate">{item.label}</span>
                </span>

                {isSectionsItem ? (
                  <ChevronDown
                    className={cn(
                      'relative z-10 h-4 w-4 shrink-0 transition-transform duration-300',
                      sectionsOpen ? 'rotate-180 text-[#02B0AF]' : 'text-slate-400',
                    )}
                  />
                ) : (
                  badgeCount > 0 && (
                    <span className="relative z-10 flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-[#02B0AF] px-1.5 text-[11px] font-extrabold text-white shadow-2xs">
                      {badgeCount}
                    </span>
                  )
                )}
              </button>

              {isSectionsItem && (
                <AnimatePresence initial={false}>
                  {sectionsOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="ml-8 mr-3 my-1.5 border-l-2 border-slate-100 pl-2.5 space-y-0.5">
                        {SITE_SECTION_SUBITEMS.map((sub) => {
                          const SubIcon = sub.icon;
                          const isSubActive = activePage === 'sections' && activeSection === sub.id;
                          return (
                            <button
                              key={sub.id}
                              type="button"
                              onClick={() => handleSelectSection(sub.id)}
                              className={cn(
                                'relative flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-[12.5px] transition-colors duration-200 cursor-pointer text-left',
                                isSubActive
                                  ? 'text-white font-bold'
                                  : 'text-slate-500 font-semibold hover:bg-teal-50/70 hover:text-[#008587]',
                              )}
                            >
                              {isSubActive && (
                                <motion.span
                                  layoutId={
                                    isMobile ? 'admin-sub-pill-mobile' : 'admin-sub-pill-desktop'
                                  }
                                  transition={{
                                    type: 'spring',
                                    stiffness: 340,
                                    damping: 30,
                                    mass: 0.75,
                                  }}
                                  className="pointer-events-none absolute inset-0 rounded-xl bg-[#02B0AF] shadow-[0_4px_12px_rgba(2,176,175,0.28)]"
                                />
                              )}
                              <SubIcon
                                className={cn(
                                  'relative z-10 h-3.5 w-3.5 shrink-0 transition-colors duration-200',
                                  isSubActive ? 'text-white' : 'text-slate-400',
                                )}
                              />
                              <span className="relative z-10 truncate">{sub.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              )}
            </div>
          );
        })}
      </nav>

      <div className="shrink-0 space-y-1 border-t border-slate-100 pt-4">
        <button
          type="button"
          onClick={() => navigate({ to: '/' })}
          className="flex w-full items-center gap-3.5 px-6 sm:px-7 py-2.5 text-[13.5px] font-semibold text-slate-500 hover:text-[#02B0AF] hover:bg-slate-50 transition-colors cursor-pointer group"
        >
          <ExternalLink className="h-[18px] w-[18px] shrink-0 text-slate-400 group-hover:text-[#02B0AF] transition-colors" />
          <span className="truncate">Կայքի դիտում</span>
        </button>

        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3.5 px-6 sm:px-7 py-2.5 text-[13.5px] font-semibold text-slate-500 hover:text-rose-600 hover:bg-rose-50/60 transition-colors cursor-pointer group"
        >
          <LogOut className="h-[18px] w-[18px] shrink-0 text-slate-400 group-hover:text-rose-600 transition-colors" />
          <span className="truncate">Ելք</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-40 hidden lg:flex lg:w-[256px] lg:flex-col border-r border-slate-200/80 bg-white shadow-[2px_0_16px_rgba(12,35,44,0.02)]">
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
