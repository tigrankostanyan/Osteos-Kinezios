import { useEffect, useRef, useState } from 'react';
import { Bell, CheckCircle2, Menu, Search, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useAdminStore } from '@/features/admin/context/AdminStoreContext';
import { cn } from '@/lib/cn';

interface AdminTopbarProps {
  onOpenMobile: () => void;
}

export function AdminTopbar({ onOpenMobile }: AdminTopbarProps) {
  const {
    settings,
    media,
    searchQuery,
    setSearchQuery,
    bookings,
    inquiries,
    activePage,
    setActivePage,
  } = useAdminStore();

  const [notifOpen, setNotifOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);

  const pendingBookings = bookings.filter((b) => b.status === 'pending');
  const pendingInquiries = inquiries.filter((i) => !i.answered);
  const totalUnread = pendingBookings.length + pendingInquiries.length;

  const firstName = settings.specialistName.replace(/^Դր\.\s*/, '').split(' ')[0] || 'Արմեն';

  // Close notification dropdown when clicking anywhere outside or pressing Escape
  useEffect(() => {
    if (!notifOpen) return;

    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setNotifOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setNotifOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [notifOpen]);

  // Close notification popover when navigating between pages
  useEffect(() => {
    setNotifOpen(false);
  }, [activePage]);

  return (
    <header className="sticky top-0 z-30 w-full bg-[#F5F8FA]/92 backdrop-blur-md border-b border-slate-200/75">
      <div className="mx-auto w-full max-w-[1680px] px-3.5 xs:px-5 sm:px-7 lg:px-8 py-3.5 sm:py-4">
        <div className="flex items-center justify-between gap-2.5 sm:gap-6">
          <div className="flex items-center gap-2.5 xs:gap-3 min-w-0">
            <button
              type="button"
              onClick={onOpenMobile}
              aria-label="Բացել մենյուն"
              className="lg:hidden flex h-9 w-9 xs:h-10 xs:w-10 shrink-0 items-center justify-center rounded-full bg-white border border-slate-200/80 text-slate-700 shadow-2xs hover:border-[#02B0AF] hover:text-[#02B0AF] transition-colors duration-200 cursor-pointer"
            >
              <Menu className="h-4.5 w-4.5 xs:h-5 xs:w-5" />
            </button>

            <div className="min-w-0">
              <h1 className="text-[15px] xs:text-[17px] sm:text-[21px] font-black text-[#112327] tracking-tight truncate flex items-center gap-1.5 xs:gap-2">
                <span className="truncate">Բարի օր, Դր. {firstName}!</span>
                <span className="text-base xs:text-lg sm:text-xl leading-none shrink-0">👋</span>
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 xs:gap-2.5 sm:gap-3.5 shrink-0">
            {/* Desktop Search Input (Pill geometry matching circular buttons, no outline glitch) */}
            <div className="relative hidden md:flex items-center w-64 lg:w-80">
              <Search className="pointer-events-none absolute left-4 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Փնտրել ծառայություն կամ պացիենտ..."
                className="h-10 w-full rounded-full bg-white pl-10 pr-8 text-xs font-medium text-[#112327] placeholder:text-slate-400 shadow-2xs border border-slate-200/80 outline-none focus:outline-none focus-visible:outline-none focus:border-[#02B0AF] focus:ring-2 focus:ring-[#02B0AF]/15 transition-[border-color,box-shadow,background-color] duration-200"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Մաքրել որոնումը"
                  className="absolute right-3 flex h-5 w-5 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {/* Mobile Search Toggle Button */}
            <button
              type="button"
              onClick={() => setMobileSearchOpen((prev) => !prev)}
              aria-label="Որոնել"
              className={cn(
                'md:hidden flex h-9 w-9 xs:h-10 xs:w-10 items-center justify-center rounded-full border shadow-2xs transition-colors duration-200 cursor-pointer',
                mobileSearchOpen || searchQuery
                  ? 'bg-[#02B0AF] border-[#02B0AF] text-white'
                  : 'bg-white border-slate-200/80 text-slate-700 hover:border-[#02B0AF]'
              )}
            >
              <Search className="h-4 w-4 xs:h-[18px] xs:w-[18px]" />
            </button>

            {/* Notifications Button & Popover */}
            <div ref={notifRef} className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((prev) => !prev)}
                aria-label="Ծանուցումներ"
                aria-expanded={notifOpen}
                className={cn(
                  'relative flex h-9 w-9 xs:h-10 xs:w-10 items-center justify-center rounded-full bg-white border shadow-2xs transition-colors duration-200 cursor-pointer',
                  notifOpen
                    ? 'border-[#02B0AF] ring-2 ring-[#02B0AF]/15 text-[#02B0AF]'
                    : 'border-slate-200/80 text-slate-700 hover:border-[#02B0AF]'
                )}
              >
                <Bell
                  className={cn(
                    'h-4 w-4 xs:h-[18px] xs:w-[18px] transition-colors',
                    notifOpen ? 'fill-[#02B0AF] text-[#02B0AF]' : 'fill-slate-700 text-slate-700'
                  )}
                />
                {totalUnread > 0 && (
                  <span className="absolute top-1.5 right-2 flex h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white" />
                )}
              </button>

              <AnimatePresence>
                {notifOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.96 }}
                    transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                    className="fixed left-3 right-3 top-[64px] sm:absolute sm:left-auto sm:right-0 sm:top-full sm:mt-2.5 sm:w-80 rounded-[22px] bg-white p-4 shadow-[0_18px_40px_-8px_rgba(12,35,44,0.16)] border border-slate-100 z-50"
                  >
                    <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
                      <span className="text-xs font-extrabold text-[#112327]">Ծանուցումներ</span>
                      <div className="flex items-center gap-2">
                        <span className="rounded-full bg-[#02B0AF]/12 px-2.5 py-0.5 text-[10.5px] font-bold text-[#02B0AF]">
                          {totalUnread} նոր
                        </span>
                        <button
                          type="button"
                          onClick={() => setNotifOpen(false)}
                          aria-label="Փակել"
                          className="flex h-6 w-6 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors cursor-pointer"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="mt-2.5 space-y-1.5 max-h-64 overflow-y-auto">
                      {totalUnread === 0 ? (
                        <div className="py-6 text-center text-xs text-slate-400 flex flex-col items-center gap-1.5">
                          <CheckCircle2 className="h-5 w-5 text-[#02B0AF]" />
                          <span>Բոլոր հայտերը մշակված են</span>
                        </div>
                      ) : (
                        <>
                          {pendingBookings.slice(0, 3).map((b) => (
                            <button
                              key={b.id}
                              type="button"
                              onClick={() => {
                                setActivePage('bookings');
                                setNotifOpen(false);
                              }}
                              className="w-full text-left rounded-xl p-2.5 hover:bg-slate-50 transition-colors cursor-pointer block"
                            >
                              <div className="text-xs font-bold text-[#112327]">{b.name}</div>
                              <div className="text-[11px] text-slate-500 truncate mt-0.5">
                                {b.serviceTitle}
                              </div>
                            </button>
                          ))}
                          {pendingInquiries.slice(0, 2).map((q) => (
                            <button
                              key={q.id}
                              type="button"
                              onClick={() => {
                                setActivePage('bookings');
                                setNotifOpen(false);
                              }}
                              className="w-full text-left rounded-xl p-2.5 hover:bg-slate-50 transition-colors cursor-pointer block"
                            >
                              <div className="text-xs font-bold text-[#02B0AF]">Հարց՝ {q.phone}</div>
                              <div className="text-[11px] text-slate-500 truncate mt-0.5">
                                {q.question}
                              </div>
                            </button>
                          ))}
                        </>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Profile Avatar Button */}
            <button
              type="button"
              onClick={() => setActivePage('settings')}
              title={settings.specialistName}
              className="flex h-9 w-9 xs:h-10 xs:w-10 sm:h-11 sm:w-11 items-center justify-center rounded-full bg-white p-0.5 ring-2 ring-[#02B0AF]/35 hover:ring-[#02B0AF] transition-all duration-200 cursor-pointer shrink-0"
            >
              <span className="relative block h-full w-full overflow-hidden rounded-full bg-slate-100">
                <img
                  src={media.specialist}
                  alt={settings.specialistName}
                  className="absolute inset-0 h-full w-full object-cover object-top"
                />
              </span>
            </button>
          </div>
        </div>

        {/* Collapsible Mobile Search Bar (for 300px - 767px viewports) */}
        <AnimatePresence>
          {mobileSearchOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="md:hidden overflow-hidden"
            >
              <div className="relative flex items-center pt-3">
                <Search className="pointer-events-none absolute left-3.5 top-[22px] h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Փնտրել ծառայություն կամ պացիենտ..."
                  className="h-10 w-full rounded-full bg-white pl-10 pr-9 text-xs font-medium text-[#112327] placeholder:text-slate-400 shadow-2xs border border-slate-200/80 outline-none focus:outline-none focus-visible:outline-none focus:border-[#02B0AF] focus:ring-2 focus:ring-[#02B0AF]/15 transition-[border-color,box-shadow,background-color] duration-200"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-[20px] flex h-5 w-5 items-center justify-center rounded-full text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
