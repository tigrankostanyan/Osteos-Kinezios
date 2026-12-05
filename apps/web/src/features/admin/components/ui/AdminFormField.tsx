import {
  useEffect,
  useRef,
  useState,
  type InputHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { cn } from '@/lib/cn';

interface BaseFieldProps {
  label: string;
}

function CharCounter({ length, max }: { length: number; max: number }) {
  const isAtLimit = length >= max;
  const isNearLimit = !isAtLimit && length >= Math.floor(max * 0.85);
  return (
    <div className="mt-1 flex justify-end">
      <span
        className={cn(
          'text-[10.5px] font-bold tabular-nums transition-colors',
          isAtLimit ? 'text-rose-600' : isNearLimit ? 'text-amber-600' : 'text-slate-400',
        )}
      >
        {length} / {max}
      </span>
    </div>
  );
}

export function AdminInput({
  label,
  className,
  maxLength,
  value,
  ...props
}: BaseFieldProps & InputHTMLAttributes<HTMLInputElement>) {
  const currentLength = typeof value === 'string' ? value.length : 0;
  const isAtLimit = typeof maxLength === 'number' && currentLength >= maxLength;

  return (
    <div className="min-w-0">
      <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5 truncate">
        {label}
      </label>
      <input
        {...props}
        value={value}
        maxLength={maxLength}
        className={cn(
          'w-full h-10 rounded-xl border bg-slate-50/70 px-3.5 text-xs sm:text-[13px] font-medium text-[#112327] placeholder:text-slate-400 outline-none focus:outline-none focus-visible:outline-none focus:bg-white focus:ring-2 transition-[border-color,box-shadow,background-color] duration-200',
          isAtLimit
            ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-200/60'
            : 'border-slate-200/90 focus:border-[#02B0AF] focus:ring-[#02B0AF]/15',
          className,
        )}
      />
      {typeof maxLength === 'number' && <CharCounter length={currentLength} max={maxLength} />}
    </div>
  );
}

export function AdminTextarea({
  label,
  className,
  maxLength,
  value,
  ...props
}: BaseFieldProps & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const currentLength = typeof value === 'string' ? value.length : 0;
  const isAtLimit = typeof maxLength === 'number' && currentLength >= maxLength;

  return (
    <div className="min-w-0">
      <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5 truncate">
        {label}
      </label>
      <textarea
        rows={3}
        {...props}
        value={value}
        maxLength={maxLength}
        className={cn(
          'w-full rounded-xl border bg-slate-50/70 p-3.5 text-xs sm:text-[13px] font-medium text-[#112327] placeholder:text-slate-400 outline-none focus:outline-none focus-visible:outline-none focus:bg-white focus:ring-2 transition-[border-color,box-shadow,background-color] duration-200 resize-none',
          isAtLimit
            ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-200/60'
            : 'border-slate-200/90 focus:border-[#02B0AF] focus:ring-[#02B0AF]/15',
          className,
        )}
      />
      {typeof maxLength === 'number' && <CharCounter length={currentLength} max={maxLength} />}
    </div>
  );
}

export interface AdminSelectOption {
  value: string;
  label: string;
  dotColor?: string;
}

interface AdminSelectProps {
  label?: string;
  value: string;
  options: ReadonlyArray<AdminSelectOption>;
  onValueChange?: (value: string) => void;
  onChange?: (e: { target: { value: string } }) => void;
  className?: string;
  variant?: 'field' | 'pill';
}

export function AdminSelect({
  label,
  value,
  options,
  onValueChange,
  onChange,
  className,
  variant = 'field',
}: AdminSelectProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const selected = options.find((opt) => opt.value === value) || options[0];

  useEffect(() => {
    if (!open) return;

    const handleOutside = (event: MouseEvent | TouchEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('touchstart', handleOutside);
    window.addEventListener('keydown', handleKey);

    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('touchstart', handleOutside);
      window.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  const handlePick = (nextValue: string) => {
    onValueChange?.(nextValue);
    onChange?.({ target: { value: nextValue } });
    setOpen(false);
  };

  return (
    <div ref={containerRef} className={cn('relative min-w-0', className)}>
      {label && (
        <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5 truncate">
          {label}
        </label>
      )}

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="listbox"
        className={cn(
          'flex w-full items-center justify-between gap-2 text-xs sm:text-[13px] font-bold text-[#112327] outline-none focus:outline-none focus-visible:outline-none transition-[border-color,box-shadow,background-color] duration-200 cursor-pointer select-none',
          variant === 'pill'
            ? 'h-9 rounded-full border bg-slate-50/90 px-3.5 min-w-[142px]'
            : 'h-10 rounded-xl border bg-slate-50/70 px-3.5',
          open
            ? 'border-[#02B0AF] bg-white ring-2 ring-[#02B0AF]/15'
            : 'border-slate-200/90 hover:border-[#02B0AF]/50 hover:bg-white'
        )}
      >
        <span className="flex items-center gap-2 truncate">
          {selected?.dotColor && (
            <span
              className="h-2 w-2 rounded-full shrink-0"
              style={{ backgroundColor: selected.dotColor }}
            />
          )}
          <span className="truncate">{selected?.label}</span>
        </span>

        <ChevronDown
          className={cn(
            'h-3.5 w-3.5 shrink-0 text-slate-400 transition-transform duration-200',
            open && 'rotate-180 text-[#02B0AF]'
          )}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.97 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            role="listbox"
            className={cn(
              'absolute z-50 mt-1.5 max-h-60 overflow-y-auto rounded-2xl bg-white p-1.5 shadow-[0_14px_34px_-4px_rgba(12,35,44,0.16)] border border-slate-100 select-none',
              variant === 'pill' ? 'right-0 min-w-[165px]' : 'left-0 right-0'
            )}
          >
            {options.map((opt) => {
              const isSelected = opt.value === value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => handlePick(opt.value)}
                  className={cn(
                    'flex w-full items-center justify-between gap-2.5 rounded-xl px-3 py-2 text-xs font-bold transition-colors cursor-pointer text-left',
                    isSelected
                      ? 'bg-[#02B0AF]/10 text-[#02B0AF]'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-[#112327]'
                  )}
                >
                  <span className="flex items-center gap-2 truncate">
                    {opt.dotColor && (
                      <span
                        className="h-2 w-2 rounded-full shrink-0"
                        style={{ backgroundColor: opt.dotColor }}
                      />
                    )}
                    <span className="truncate">{opt.label}</span>
                  </span>

                  {isSelected && <Check className="h-3.5 w-3.5 shrink-0 text-[#02B0AF]" />}
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
