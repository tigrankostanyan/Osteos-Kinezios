import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useReducedMotionSafe } from '@/hooks/useReducedMotionSafe';
import { cn } from '@/lib/cn';

interface RevealProps {
  children: ReactNode;
  delay?: number;
  yOffset?: number;
  duration?: number;
  className?: string;
}

export function Reveal({
  children,
  delay = 0,
  yOffset = 48,
  duration = 0.55,
  className,
}: RevealProps) {
  const shouldReduceMotion = useReducedMotionSafe();
  const outerRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [settled, setSettled] = useState(false);

  useEffect(() => {
    if (shouldReduceMotion || visible) return;
    const el = outerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      setSettled(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.06, rootMargin: '0px 0px -24px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [shouldReduceMotion, visible]);

  if (shouldReduceMotion) {
    return <div className={className}>{children}</div>;
  }

  const isFlexCol = Boolean(className && className.includes('flex-col'));
  const spaceYClasses = className
    ? className
        .split(/\s+/)
        .filter((token) => token.startsWith('space-y-'))
        .join(' ')
    : '';

  const clampedDelay = Math.min(Math.max(delay, 0), 0.35);

  return (
    <div ref={outerRef} className={cn('min-w-0', className)}>
      <div
        onTransitionEnd={(e) => {
          if (e.target === e.currentTarget && visible && !settled) {
            setSettled(true);
          }
        }}
        style={{
          transform: visible ? 'translate3d(0, 0, 0)' : `translate3d(0, ${Math.min(yOffset, 24)}px, 0)`,
          transitionProperty: settled ? 'none' : 'transform',
          transitionDuration: `${duration}s`,
          transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
          transitionDelay: `${clampedDelay}s`,
          willChange: settled ? 'auto' : 'transform',
          backfaceVisibility: 'hidden',
          WebkitBackfaceVisibility: 'hidden',
        }}
        className={cn(
          'min-w-0 h-full',
          isFlexCol && 'flex flex-1 flex-col',
          spaceYClasses
        )}
      >
        {children}
      </div>
    </div>
  );
}
