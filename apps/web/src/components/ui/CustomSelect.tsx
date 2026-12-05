import { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check, type LucideIcon } from 'lucide-react';
import { cn } from '@/lib/cn';

export interface SelectOption {
  value: string;
  label: string;
  icon?: LucideIcon;
}

interface CustomSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  className?: string;
  icon?: LucideIcon;
}

export function CustomSelect({
  value,
  onChange,
  options,
  placeholder,
  className,
  icon: Icon,
}: CustomSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedOption = options.find((opt) => opt.value === value);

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
      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        className={cn(
          'flex h-11 w-full items-center justify-between rounded-xl bg-gray-50/90 px-3.5 text-xs sm:text-[13px] font-medium text-gray-800 border transition-all cursor-pointer focus-visible:outline-none select-none',
          isOpen
            ? 'border-[#02B0AF] bg-white ring-2 ring-[#02B0AF]/15 shadow-sm'
            : 'border-gray-200/80 hover:border-gray-300 hover:bg-white'
        )}
      >
        <div className="flex items-center gap-2.5 truncate pr-2">
          {Icon && <Icon className="h-4 w-4 shrink-0 text-gray-400" />}
          <span className={cn('truncate', !selectedOption && 'text-gray-400')}>
            {selectedOption ? selectedOption.label : placeholder || 'Ընտրեք'}
          </span>
        </div>

        <ChevronDown
          className={cn(
            'h-4 w-4 shrink-0 text-gray-400 transition-transform duration-200',
            isOpen && 'rotate-180 text-[#02B0AF]'
          )}
        />
      </button>

      {/* Custom Dropdown Menu */}
      {isOpen && (
        <div
          role="listbox"
          className="absolute left-0 right-0 top-full z-50 mt-1.5 max-h-60 overflow-y-auto rounded-2xl bg-white p-1.5 shadow-[0_12px_36px_rgba(0,0,0,0.12)] border border-gray-100 focus:outline-none"
        >
            {options.map((opt) => {
              const isSelected = opt.value === value;
              const OptIcon = opt.icon;

              return (
                <div
                  key={opt.value}
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => {
                    onChange(opt.value);
                    setIsOpen(false);
                  }}
                  className={cn(
                    'flex items-center justify-between gap-2.5 rounded-xl px-3 py-2.5 text-xs sm:text-[13px] cursor-pointer transition-colors',
                    isSelected
                      ? 'bg-teal-50/90 text-[#02B0AF] font-bold'
                      : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900 font-medium'
                  )}
                >
                  <div className="flex items-center gap-2 truncate">
                    {OptIcon && (
                      <OptIcon
                        className={cn(
                          'h-4 w-4 shrink-0',
                          isSelected ? 'text-[#02B0AF]' : 'text-gray-400'
                        )}
                      />
                    )}
                    <span className="truncate">{opt.label}</span>
                  </div>

                  {isSelected && (
                    <Check className="h-4 w-4 shrink-0 text-[#02B0AF]" />
                  )}
                </div>
              );
            })}
        </div>
      )}
    </div>
  );
}

