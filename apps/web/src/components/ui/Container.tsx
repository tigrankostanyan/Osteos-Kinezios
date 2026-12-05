import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

interface ContainerProps {
  children: ReactNode;
  className?: string;
}

export function Container({ children, className }: ContainerProps) {
  return (
    <div
      className={cn(
        'container mx-auto w-full max-w-[1600px] px-3.5 xs:px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12 min-w-0',
        className
      )}
    >
      {children}
    </div>
  );
}
