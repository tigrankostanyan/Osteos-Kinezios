import type { InputHTMLAttributes, TextareaHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';
import { DARK_INLINE_INPUT_CLASS, INLINE_INPUT_CLASS } from './shared';

interface LimitedInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange'> {
  value: string;
  maxLength: number;
  dark?: boolean;
  wrapperClassName?: string;
  onValueChange: (next: string) => void;
}

export function LimitedInput({
  value,
  maxLength,
  dark = false,
  className,
  wrapperClassName,
  onValueChange,
  ...props
}: LimitedInputProps) {
  const len = value.length;
  const isAtLimit = len >= maxLength;
  const isNearLimit = !isAtLimit && len >= Math.floor(maxLength * 0.85);

  return (
    <div className={cn('min-w-0', wrapperClassName)}>
      <input
        {...props}
        value={value}
        maxLength={maxLength}
        onChange={(e) => onValueChange(e.target.value.slice(0, maxLength))}
        className={cn(
          dark ? DARK_INLINE_INPUT_CLASS : INLINE_INPUT_CLASS,
          isAtLimit &&
            (dark
              ? 'border-rose-300 focus:border-rose-300 ring-1 ring-rose-300/40'
              : 'border-rose-400 focus:border-rose-500 ring-1 ring-rose-200'),
          className,
        )}
      />
      <div className="mt-0.5 flex justify-end">
        <span
          className={cn(
            'text-[10px] font-bold tabular-nums leading-none',
            isAtLimit
              ? dark
                ? 'text-rose-200'
                : 'text-rose-600'
              : isNearLimit
                ? dark
                  ? 'text-amber-200'
                  : 'text-amber-600'
                : dark
                  ? 'text-white/55'
                  : 'text-slate-400',
          )}
        >
          {len} / {maxLength}
        </span>
      </div>
    </div>
  );
}

interface LimitedTextareaProps
  extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'value' | 'onChange'> {
  value: string;
  maxLength: number;
  dark?: boolean;
  wrapperClassName?: string;
  onValueChange: (next: string) => void;
}

export function LimitedTextarea({
  value,
  maxLength,
  dark = false,
  className,
  wrapperClassName,
  onValueChange,
  ...props
}: LimitedTextareaProps) {
  const len = value.length;
  const isAtLimit = len >= maxLength;
  const isNearLimit = !isAtLimit && len >= Math.floor(maxLength * 0.85);

  return (
    <div className={cn('min-w-0', wrapperClassName)}>
      <textarea
        {...props}
        value={value}
        maxLength={maxLength}
        onChange={(e) => onValueChange(e.target.value.slice(0, maxLength))}
        className={cn(
          dark ? DARK_INLINE_INPUT_CLASS : INLINE_INPUT_CLASS,
          'resize-none',
          isAtLimit &&
            (dark
              ? 'border-rose-300 focus:border-rose-300 ring-1 ring-rose-300/40'
              : 'border-rose-400 focus:border-rose-500 ring-1 ring-rose-200'),
          className,
        )}
      />
      <div className="mt-0.5 flex justify-end">
        <span
          className={cn(
            'text-[10px] font-bold tabular-nums leading-none',
            isAtLimit
              ? dark
                ? 'text-rose-200'
                : 'text-rose-600'
              : isNearLimit
                ? dark
                  ? 'text-amber-200'
                  : 'text-amber-600'
                : dark
                  ? 'text-white/55'
                  : 'text-slate-400',
          )}
        >
          {len} / {maxLength}
        </span>
      </div>
    </div>
  );
}
