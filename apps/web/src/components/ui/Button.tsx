import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/cn';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'white';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-gradient-to-r from-[#019897] via-[#02B0AF] to-[#00c5c3] text-white shadow-[0_4px_16px_rgba(2,176,175,0.35)] hover:shadow-[0_8px_26px_rgba(2,176,175,0.5)] hover:brightness-105 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] border border-teal-300/30 focus-visible:ring-[#02B0AF]',
  secondary:
    'bg-[#e8f7f5] text-[#02B0AF] border border-[#b2e5df] hover:bg-[#d6f2ee] hover:border-[#02B0AF] active:scale-[0.98] focus-visible:ring-[#02B0AF]',
  outline:
    'bg-white/80 backdrop-blur-xs text-[#02B0AF] border border-[#02B0AF]/40 hover:bg-[#02B0AF] hover:text-white hover:border-[#02B0AF] shadow-2xs active:scale-[0.98] focus-visible:ring-[#02B0AF]',
  ghost:
    'bg-transparent text-gray-700 hover:bg-[#e8f7f5] hover:text-[#02B0AF] active:scale-[0.98] focus-visible:ring-[#02B0AF]',
  white:
    'bg-white text-[#02B0AF] hover:bg-teal-50 hover:shadow-md active:scale-[0.98] shadow-sm font-bold border border-teal-100 focus-visible:ring-white',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'px-4 xs:px-5 py-2 text-xs font-bold rounded-full',
  md: 'px-6 xs:px-7 py-2.5 xs:py-3 text-xs xs:text-sm font-bold rounded-full',
  lg: 'px-8 xs:px-9 py-3.5 xs:py-4 text-sm xs:text-base font-bold rounded-full',
};

export function Button({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className,
  type = 'button',
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        'group inline-flex items-center justify-center gap-2 font-bold leading-snug text-center transition-all duration-200 cursor-pointer',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
        'disabled:pointer-events-none disabled:opacity-60 break-words',
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        fullWidth && 'w-full',
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}
