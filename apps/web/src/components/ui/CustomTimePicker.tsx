import { useState, useRef, useEffect } from 'react';
import { Clock } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/cn';

interface CustomTimePickerProps {
  value: string; // Format: "HH:MM"
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  placement?: 'auto' | 'bottom' | 'top';
}

const CLINIC_SLOTS = [
  '09:00', '09:30', '10:00', '10:30',
  '11:00', '11:30', '12:00', '12:30',
  '13:00', '13:30', '14:00', '14:30',
  '15:00', '15:30', '16:00', '16:30',
  '17:00', '17:30', '18:00', '18:30',
  '19:00', '19:30', '20:00',
];

export function CustomTimePicker({
  value,
  onChange,
  placeholder,
  className,
  placement = 'auto',
}: CustomTimePickerProps) {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [openUpwards, setOpenUpwards] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    if (placement === 'top') {
      setOpenUpwards(true);
    } else if (placement === 'bottom') {
      setOpenUpwards(false);
    } else if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      setOpenUpwards(spaceBelow < 280 && rect.top > 260);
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
          <Clock className="h-4 w-4 shrink-0 text-slate-500" />
          <span className={cn('truncate', !value && 'text-slate-600')}>
            {value || placeholder || t('appointment.form.timePlaceholder')}
          </span>
        </div>
      </button>

      {/* Time Slots Popup */}
      {isOpen && (
        <div
          className={cn(
            'absolute left-0 right-0 sm:left-auto sm:right-0 z-50 w-full sm:w-64 max-w-[264px] rounded-2xl bg-white p-3 xs:p-3.5 shadow-[0_16px_40px_rgba(0,0,0,0.16)] border border-gray-150 select-none',
            openUpwards ? 'bottom-full mb-2' : 'top-full mt-1.5'
          )}
        >
            <div className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-2.5 px-1">
              {t('appointment.form.availableSlots')}
            </div>

            {/* Custom styled modern scrollbar with no browser default arrows */}
            <div className="grid grid-cols-3 gap-1.5 max-h-52 overflow-y-auto pr-1.5 [scrollbar-width:thin] [scrollbar-color:#cbd5e1_transparent] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-slate-200 hover:[&::-webkit-scrollbar-thumb]:bg-[#02B0AF] [&::-webkit-scrollbar-thumb]:rounded-full">
              {CLINIC_SLOTS.map((slot) => {
                const isSelected = value === slot;

                return (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => {
                      onChange(slot);
                      setIsOpen(false);
                    }}
                    className={cn(
                      'flex h-9 items-center justify-center rounded-xl text-xs font-semibold transition-all cursor-pointer',
                      isSelected
                        ? 'bg-[#02B0AF] text-white shadow-xs font-bold'
                        : 'bg-gray-50 text-gray-700 hover:bg-teal-50 hover:text-[#02B0AF]'
                    )}
                  >
                    {slot}
                  </button>
                );
              })}
            </div>
        </div>
      )}
    </div>
  );
}
