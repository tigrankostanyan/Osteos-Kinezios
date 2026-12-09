import { ChevronDown } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import type { AdminPageId, AdminSectionId } from '@/features/admin/types';
import { cn } from '@/lib/cn';
import { SIDEBAR_ITEMS, SITE_SECTION_SUBITEMS } from './sidebarConfig';

interface AdminSidebarNavProps {
  isMobile: boolean;
  isCollapsed: boolean;
  activePage: AdminPageId;
  activeSection: AdminSectionId;
  sectionsOpen: boolean;
  getBadgeCount: (id: AdminPageId) => number;
  onSelectPage: (id: AdminPageId) => void;
  onSelectSection: (sectionId: AdminSectionId) => void;
}

export function AdminSidebarNav({
  isMobile,
  isCollapsed,
  activePage,
  activeSection,
  sectionsOpen,
  getBadgeCount,
  onSelectPage,
  onSelectSection,
}: AdminSidebarNavProps) {
  return (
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
              onClick={() => onSelectPage(item.id)}
              title={isCollapsed ? item.label : undefined}
              aria-label={item.label}
              className={cn(
                'relative flex w-full items-center py-3 text-[13.5px] transition-colors duration-200 cursor-pointer group',
                isCollapsed ? 'justify-center px-2' : 'justify-between px-6 sm:px-7',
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

              <span
                className={cn(
                  'relative z-10 flex items-center min-w-0',
                  isCollapsed ? 'justify-center' : 'gap-3.5',
                )}
              >
                <Icon
                  className={cn(
                    'h-[19px] w-[19px] shrink-0 transition-colors duration-200',
                    isActive
                      ? 'text-[#02B0AF] stroke-[2.3]'
                      : 'text-slate-400 group-hover:text-slate-700 stroke-[1.9]',
                  )}
                />
                {!isCollapsed && <span className="truncate">{item.label}</span>}
              </span>

              {isCollapsed && badgeCount > 0 && (
                <span className="absolute right-3 top-2 z-10 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#02B0AF] px-1 text-[9.5px] font-extrabold text-white shadow-2xs">
                  {badgeCount}
                </span>
              )}

              {!isCollapsed &&
                (isSectionsItem ? (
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
                ))}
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
                    <div
                      className={cn(
                        'my-1.5 space-y-0.5',
                        isCollapsed
                          ? 'px-2 flex flex-col items-center'
                          : 'ml-8 mr-3 border-l-2 border-slate-100 pl-2.5',
                      )}
                    >
                      {SITE_SECTION_SUBITEMS.map((sub) => {
                        const SubIcon = sub.icon;
                        const isSubActive = activePage === 'sections' && activeSection === sub.id;
                        return (
                          <button
                            key={sub.id}
                            type="button"
                            onClick={() => onSelectSection(sub.id)}
                            title={isCollapsed ? sub.label : undefined}
                            aria-label={sub.label}
                            className={cn(
                              'relative flex items-center rounded-xl py-2 text-[12.5px] transition-colors duration-200 cursor-pointer',
                              isCollapsed
                                ? 'h-9 w-9 justify-center px-0'
                                : 'w-full gap-2.5 px-3 text-left',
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
                            {!isCollapsed && <span className="relative z-10 truncate">{sub.label}</span>}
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
  );
}
