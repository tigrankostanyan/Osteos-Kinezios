import { Suspense, useEffect, useRef, useState, type ReactNode } from 'react';

interface DeferredSectionProps {
  id?: string;
  minHeight?: number;
  rootMargin?: string;
  children: ReactNode;
}

export function DeferredSection({
  id,
  minHeight = 420,
  rootMargin = '120px 0px',
  children,
}: DeferredSectionProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    if (mounted) return;
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setMounted(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setMounted(true);
          observer.disconnect();
        }
      },
      { rootMargin }
    );

    observer.observe(el);

    const onRevealRequest = (ev: Event) => {
      const targetId = (ev as CustomEvent<string>).detail;
      if (!targetId || !id || targetId === id) {
        setMounted(true);
        observer.disconnect();
      }
    };

    window.addEventListener('kinezo:reveal-section', onRevealRequest);
    return () => {
      observer.disconnect();
      window.removeEventListener('kinezo:reveal-section', onRevealRequest);
    };
  }, [id, mounted, rootMargin]);

  if (!mounted) {
    return (
      <div
        ref={ref}
        id={id}
        style={{ minHeight }}
        aria-busy="true"
      />
    );
  }

  return (
    <Suspense fallback={<div id={id} style={{ minHeight }} />}>
      {children}
    </Suspense>
  );
}
