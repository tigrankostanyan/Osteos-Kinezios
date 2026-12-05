import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { Reveal } from '@/components/ui/Reveal';
import { SectionTitle } from '@/components/ui/SectionTitle';
import { DEFAULT_YOUTUBE_URL } from '@/data/consultations';
import { usePublicSite } from '@/context/PublicSiteContext';
import type { AdminConsultationItem } from '@/features/admin/types';
import { useScrollToSection } from '@/hooks/useScrollToSection';
import { ConsultationCard } from './ConsultationCard';
import { ConsultationVideoModal } from './ConsultationVideoModal';

const MARQUEE_SPEED_PX_PER_SEC = 26;

export function Consultations() {
  const { t } = useTranslation();
  const { consultations, ensureConsultations } = usePublicSite();

  useEffect(() => {
    ensureConsultations();
  }, [ensureConsultations]);
  const scrollToSection = useScrollToSection();

  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const firstSetRef = useRef<HTMLDivElement>(null);
  const setWidthRef = useRef(0);
  const isVisibleRef = useRef(true);
  const offsetRef = useRef(0);
  const pendingShiftRef = useRef(0);
  const isHoveredRef = useRef(false);
  const isDraggingRef = useRef(false);
  const hasDraggedRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragLastXRef = useRef(0);
  const activeVideoRef = useRef<AdminConsultationItem | null>(null);

  const [activeVideo, setActiveVideo] = useState<AdminConsultationItem | null>(null);
  const [hoveredCardKey, setHoveredCardKey] = useState<string | null>(null);

  const baseItems = useMemo(() => {
    if (consultations.length === 0) return [];
    const repeats = Math.max(1, Math.ceil(6 / consultations.length));
    return Array.from({ length: repeats }, () => consultations).flat();
  }, [consultations]);

  useEffect(() => {
    activeVideoRef.current = activeVideo;
  }, [activeVideo]);

  useEffect(() => {
    const el = firstSetRef.current;
    if (!el || baseItems.length === 0) return;

    let measureRafId: number | null = null;
    const measureWidth = () => {
      measureRafId = null;
      if (firstSetRef.current) {
        setWidthRef.current = firstSetRef.current.offsetWidth;
      }
    };

    const scheduleMeasure = () => {
      if (measureRafId === null) {
        measureRafId = window.requestAnimationFrame(measureWidth);
      }
    };

    scheduleMeasure();

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver((entries) => {
        const entry = entries[0];
        if (entry) {
          setWidthRef.current = entry.contentRect.width;
        }
      });
      resizeObserver.observe(el);
    }

    let intersectionObserver: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined' && sectionRef.current) {
      intersectionObserver = new IntersectionObserver(
        (entries) => {
          isVisibleRef.current = entries[0]?.isIntersecting ?? true;
        },
        { rootMargin: '120px 0px' }
      );
      intersectionObserver.observe(sectionRef.current);
    }

    return () => {
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      if (measureRafId !== null) window.cancelAnimationFrame(measureRafId);
    };
  }, [baseItems]);

  useEffect(() => {
    if (baseItems.length === 0) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;

      const setWidth = setWidthRef.current;

      if (isVisibleRef.current && setWidth > 0 && trackRef.current) {
        if (Math.abs(pendingShiftRef.current) > 0.25) {
          const step = pendingShiftRef.current * Math.min(1, dt * 9);
          offsetRef.current += step;
          pendingShiftRef.current -= step;
        } else if (pendingShiftRef.current !== 0) {
          offsetRef.current += pendingShiftRef.current;
          pendingShiftRef.current = 0;
        }

        if (
          !prefersReducedMotion &&
          !isHoveredRef.current &&
          !isDraggingRef.current &&
          !activeVideoRef.current
        ) {
          offsetRef.current += MARQUEE_SPEED_PX_PER_SEC * dt;
        }

        offsetRef.current = ((offsetRef.current % setWidth) + setWidth) % setWidth;
        trackRef.current.style.transform = `translate3d(${-offsetRef.current}px, 0, 0)`;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [baseItems]);

  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      if (!isDraggingRef.current) return;
      const dx = e.clientX - dragLastXRef.current;
      dragLastXRef.current = e.clientX;
      if (Math.abs(e.clientX - dragStartXRef.current) > 6) {
        hasDraggedRef.current = true;
      }
      offsetRef.current -= dx;
    };

    const handlePointerUp = () => {
      if (!isDraggingRef.current) return;
      isDraggingRef.current = false;
      window.setTimeout(() => {
        hasDraggedRef.current = false;
      }, 0);
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    isDraggingRef.current = true;
    hasDraggedRef.current = false;
    dragStartXRef.current = e.clientX;
    dragLastXRef.current = e.clientX;
    pendingShiftRef.current = 0;
  };

  const scroll = (direction: 'left' | 'right') => {
    pendingShiftRef.current += direction === 'left' ? -360 : 360;
  };

  return (
    <section
      ref={sectionRef}
      id="consultations"
      className="bg-[#f3f9f8] py-14 sm:py-20 overflow-hidden border-y border-[#e2f0ee]"
    >
      <Container>
        <Reveal>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 sm:gap-6 mb-8 sm:mb-12">
            <div className="max-w-xl">
              <SectionTitle
                lead={t('consultations.titlePart1')}
                accent={t('consultations.titlePart2')}
              />
              <p className="mt-2.5 text-xs sm:text-[14px] text-gray-500 font-medium leading-relaxed max-w-md">
                {t('consultations.subtitle')}
              </p>
            </div>

            <div className="flex items-center gap-2.5 xs:gap-3 self-start md:self-end shrink-0 flex-wrap">
              <div className="flex items-center gap-2 mr-1">
                <button
                  type="button"
                  onClick={() => scroll('left')}
                  aria-label="Previous"
                  className="flex h-9 w-9 xs:h-10 xs:w-10 items-center justify-center rounded-full border border-gray-200/90 bg-white text-gray-700 hover:border-[#02B0AF] hover:text-[#02B0AF] transition-colors focus-visible:outline-none shadow-2xs cursor-pointer"
                >
                  <ChevronLeft className="h-4.5 w-4.5 xs:h-5 xs:w-5" />
                </button>
                <button
                  type="button"
                  onClick={() => scroll('right')}
                  aria-label="Next"
                  className="flex h-9 w-9 xs:h-10 xs:w-10 items-center justify-center rounded-full border border-gray-200/90 bg-white text-gray-700 hover:border-[#02B0AF] hover:text-[#02B0AF] transition-colors focus-visible:outline-none shadow-2xs cursor-pointer"
                >
                  <ChevronRight className="h-4.5 w-4.5 xs:h-5 xs:w-5" />
                </button>
              </div>

              <a
                href={DEFAULT_YOUTUBE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-1.5 xs:gap-2 rounded-full border border-slate-200 bg-white px-4 xs:px-5 py-2 xs:py-2.5 text-xs sm:text-[13px] font-bold text-slate-700 hover:border-[#02B0AF] hover:text-[#02B0AF] hover:shadow-xs active:scale-[0.98] transition-all duration-200 shadow-2xs focus-visible:outline-none"
              >
                <span>{t('consultations.viewAll')}</span>
                <ArrowUpRight className="h-3.5 w-3.5 stroke-[2.3] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
            </div>
          </div>
        </Reveal>
      </Container>

      <Reveal delay={0.12} className="w-full">
        <div
          className="w-full overflow-hidden select-none touch-pan-y cursor-grab active:cursor-grabbing"
          onMouseEnter={() => {
            isHoveredRef.current = true;
          }}
          onMouseLeave={() => {
            isHoveredRef.current = false;
            setHoveredCardKey(null);
          }}
          onPointerDown={handlePointerDown}
        >
          <div
            ref={trackRef}
            className="flex w-max items-start pb-10 pt-2 will-change-transform"
          >
            {[0, 1].map((copyIdx) => (
              <div
                key={copyIdx}
                ref={copyIdx === 0 ? firstSetRef : undefined}
                aria-hidden={copyIdx === 1 || undefined}
                className="flex shrink-0 items-start gap-3.5 sm:gap-5.5 pr-3.5 sm:pr-5.5"
              >
                {baseItems.map((item, idx) => {
                  const cardKey = `${copyIdx}-${idx}-${item.id}`;
                  return (
                    <ConsultationCard
                      key={cardKey}
                      item={item}
                      isHovered={hoveredCardKey === cardKey}
                      tabIndex={copyIdx === 0 ? 0 : -1}
                      onMouseEnter={() => setHoveredCardKey(cardKey)}
                      onMouseLeave={() =>
                        setHoveredCardKey((prev) => (prev === cardKey ? null : prev))
                      }
                      onSelect={() => {
                        if (hasDraggedRef.current) return;
                        setActiveVideo(item);
                      }}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </Reveal>

      <ConsultationVideoModal
        activeVideo={activeVideo}
        onClose={() => setActiveVideo(null)}
        onBookVisit={() => {
          setActiveVideo(null);
          scrollToSection('booking');
        }}
      />
    </section>
  );
}
