import { useState, useRef, useEffect, useMemo } from 'react';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/cn';

interface CustomDatePickerProps {
  value: string; // Format: "YYYY-MM-DD"
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  placement?: 'auto' | 'top' | 'bottom';
}

const MONTH_NAMES_HY = [
  'Հունվար', 'Փետրվար', 'Մարտ', 'Ապրիլ', 'Մայիս', 'Հունիս',
  'Հուլիս', 'Օգոստոս', 'Սեպտեմբեր', 'Հոկտեմբեր', 'Նոյեմբեր', 'Դեկտեմբեր',
];
const MONTH_NAMES_EN = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const MONTH_NAMES_RU = [
  'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
  'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь',
];

const WEEKDAYS_HY = ['Երկ', 'Երք', 'Չրք', 'Հնգ', 'Ուրբ', 'Շբթ', 'Կիր'];
const WEEKDAYS_EN = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
const WEEKDAYS_RU = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];

export function CustomDatePicker({
  value,
  onChange,
  placeholder,
  className,
  placement = 'auto',
}: CustomDatePickerProps) {
  const { t, i18n } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [openUpwards, setOpenUpwards] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Parse initial date or default to today
  const selectedDate = useMemo(() => {
    if (!value) return null;
    const [y, m, d] = value.split('-').map(Number);
    if (!y || !m || !d) return null;
    return new Date(y, m - 1, d);
  }, [value]);

  const [viewDate, setViewDate] = useState<Date>(() => selectedDate || new Date());

  const lang = i18n.language?.startsWith('ru')
    ? 'ru'
    : i18n.language?.startsWith('en')
    ? 'en'
    : 'hy';

  const monthNames =
    lang === 'ru' ? MONTH_NAMES_RU : lang === 'en' ? MONTH_NAMES_EN : MONTH_NAMES_HY;
  const weekdays =
    lang === 'ru' ? WEEKDAYS_RU : lang === 'en' ? WEEKDAYS_EN : WEEKDAYS_HY;

  // Format display text on trigger button
  const formattedDisplay = useMemo(() => {
    if (!selectedDate) return '';
    const day = String(selectedDate.getDate()).padStart(2, '0');
    const month = monthNames[selectedDate.getMonth()].slice(0, 3);
    const year = selectedDate.getFullYear();
    return `${day} ${month}, ${year}`;
  }, [selectedDate, monthNames]);

  useEffect(() => {
    if (!isOpen) return;

    if (placement === 'top') {
      setOpenUpwards(true);
    } else if (placement === 'bottom') {
      setOpenUpwards(false);
    } else if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      setOpenUpwards(spaceBelow < 340 && rect.top > 320);
    }
  }, [isOpen, placement]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();

  // Calendar math
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayIndex = (new Date(year, month, 1).getDay() + 6) % 7; // Monday = 0

  const handlePrevMonth = () => {
    setViewDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setViewDate(new Date(year, month + 1, 1));
  };

  const handleSelectDay = (day: number) => {
    const mm = String(month + 1).padStart(2, '0');
    const dd = String(day).padStart(2, '0');
    onChange(`${year}-${mm}-${dd}`);
    setIsOpen(false);
  };

  const today = new Date();
  const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const isCurrentMonth = today.getFullYear() === year && today.getMonth() === month;

  const isDayDisabled = (day: number): boolean => {
    const cellDate = new Date(year, month, day);
    if (cellDate < todayStart) return true;
    // Sunday (0) is closed
    if (cellDate.getDay() === 0) return true;
    return false;
  };

  return (
    <div ref={containerRef} className={cn('relative w-full', className)}>
      {/* Trigger */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        className={cn(
          'flex h-11 w-full items-center justify-between rounded-xl bg-gray-50/90 px-3.5 text-xs sm:text-[13px] font-medium text-gray-800 border transition-all cursor-pointer focus-visible:outline-none select-none',
          isOpen
            ? 'border-[#02B0AF] bg-white ring-2 ring-[#02B0AF]/15 shadow-sm'
            : 'border-gray-200/80 hover:border-gray-300 hover:bg-white'
        )}
      >
        <div className="flex items-center gap-2.5 truncate">
          <CalendarIcon className="h-4 w-4 shrink-0 text-slate-500" />
          <span className={cn('truncate', !value && 'text-slate-600')}>
            {formattedDisplay || placeholder || t('appointment.form.datePlaceholder')}
          </span>
        </div>
      </button>

      {/* Calendar Popup */}
      {isOpen && (
        <div
          className={cn(
            'absolute left-0 right-0 sm:left-auto sm:right-0 z-50 w-full sm:w-72 max-w-[288px] rounded-2xl bg-white p-3 xs:p-4 shadow-[0_16px_40px_rgba(0,0,0,0.16)] border border-gray-150 select-none',
            openUpwards ? 'bottom-full mb-2' : 'top-full mt-1.5'
          )}
        >
            {/* Header: Month & Year + Arrows */}
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs sm:text-sm font-bold text-[#112327]">
                {monthNames[month]} {year}
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={handlePrevMonth}
                  className="flex h-7 w-7 items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100 hover:text-gray-800 transition-colors"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={handleNextMonth}
                  className="flex h-7 w-7 items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100 hover:text-gray-800 transition-colors"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Weekdays Row */}
            <div className="grid grid-cols-7 gap-0.5 xs:gap-1 text-center mb-1">
              {weekdays.map((wd) => (
                <div key={wd} className="text-[9.5px] xs:text-[10px] font-bold text-gray-400 py-1 truncate">
                  {wd}
                </div>
              ))}
            </div>

            {/* Days Grid */}
            <div className="grid grid-cols-7 gap-0.5 xs:gap-1 text-center">
              {/* Blank offset days */}
              {Array.from({ length: firstDayIndex }).map((_, i) => (
                <div key={`empty-${i}`} className="h-7 xs:h-8 w-full" />
              ))}

              {/* Day cells */}
              {Array.from({ length: daysInMonth }).map((_, i) => {
                const day = i + 1;
                const disabled = isDayDisabled(day);
                const isSelected =
                  selectedDate &&
                  selectedDate.getFullYear() === year &&
                  selectedDate.getMonth() === month &&
                  selectedDate.getDate() === day;

                const isToday = isCurrentMonth && today.getDate() === day;

                return (
                  <button
                    key={`day-${day}`}
                    type="button"
                    disabled={disabled}
                    onClick={() => !disabled && handleSelectDay(day)}
                    className={cn(
                      'flex h-7 xs:h-8 w-full items-center justify-center rounded-lg text-[11px] xs:text-xs font-semibold transition-all',
                      disabled
                        ? 'text-gray-300 cursor-not-allowed'
                        : isSelected
                        ? 'bg-[#02B0AF] text-white shadow-xs font-bold cursor-pointer'
                        : isToday
                        ? 'text-[#02B0AF] font-bold border border-[#02B0AF]/40 hover:bg-teal-50 cursor-pointer'
                        : 'text-gray-700 hover:bg-teal-50/80 hover:text-[#02B0AF] cursor-pointer'
                    )}
                  >
                    {day}
                  </button>
                );
              })}
            </div>

            {/* Bottom Quick Actions: Today & Clear */}
            <div className="mt-3 pt-2.5 border-t border-gray-100 flex items-center justify-between text-[11px] font-bold">
              <button
                type="button"
                disabled={today.getDay() === 0}
                onClick={() => {
                  const now = new Date();
                  if (now.getDay() === 0) return;
                  const y = now.getFullYear();
                  const m = String(now.getMonth() + 1).padStart(2, '0');
                  const d = String(now.getDate()).padStart(2, '0');
                  onChange(`${y}-${m}-${d}`);
                  setIsOpen(false);
                }}
                className="text-[#02B0AF] hover:underline cursor-pointer disabled:text-gray-300 disabled:no-underline disabled:cursor-not-allowed"
              >
                {t('appointment.form.today')}
              </button>
              {value && (
                <button
                  type="button"
                  onClick={() => {
                    onChange('');
                    setIsOpen(false);
                  }}
                  className="text-gray-400 hover:text-red-500 cursor-pointer"
                >
                  {t('appointment.form.clear')}
                </button>
              )}
            </div>
        </div>
      )}
    </div>
  );
}
