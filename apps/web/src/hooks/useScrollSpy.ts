import { useEffect, useState } from 'react';
import { HEADER_OFFSET_PX } from '@/lib/constants';
import type { SectionId } from '@/types';

export function useScrollSpy(sectionIds: ReadonlyArray<SectionId>): SectionId {
  const [activeId, setActiveId] = useState<SectionId>(sectionIds[0] ?? 'home');

  useEffect(() => {
    let scrollRafId: number | null = null;
    let measureRafId: number | null = null;
    let cachedOffsets: Array<{ id: SectionId; top: number }> = [];
    let cachedBottomThreshold = 0;

    const measure = () => {
      measureRafId = null;
      cachedBottomThreshold = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight - 40
      );
      cachedOffsets = sectionIds
        .map((id) => {
          const el = document.getElementById(id);
          return el ? { id, top: el.offsetTop } : null;
        })
        .filter((entry): entry is { id: SectionId; top: number } => entry !== null);
    };

    const updateActive = () => {
      scrollRafId = null;
      const scrollY = window.scrollY;
      if (cachedBottomThreshold > 0 && scrollY >= cachedBottomThreshold) {
        const lastId = sectionIds[sectionIds.length - 1];
        if (lastId) setActiveId((prev) => (prev === lastId ? prev : lastId));
        return;
      }

      const scrollPosition = scrollY + HEADER_OFFSET_PX + 96;
      let current: SectionId = sectionIds[0] ?? 'home';
      for (const entry of cachedOffsets) {
        if (entry.top <= scrollPosition) {
          current = entry.id;
        }
      }
      setActiveId((prev) => (prev === current ? prev : current));
    };

    const scheduleMeasure = () => {
      if (measureRafId === null) {
        measureRafId = window.requestAnimationFrame(() => {
          measure();
          updateActive();
        });
      }
    };

    const onScroll = () => {
      if (scrollRafId === null) {
        scrollRafId = window.requestAnimationFrame(updateActive);
      }
    };

    scheduleMeasure();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', scheduleMeasure, { passive: true });

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && document.body) {
      resizeObserver = new ResizeObserver(scheduleMeasure);
      resizeObserver.observe(document.body);
    }

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', scheduleMeasure);
      resizeObserver?.disconnect();
      if (scrollRafId !== null) window.cancelAnimationFrame(scrollRafId);
      if (measureRafId !== null) window.cancelAnimationFrame(measureRafId);
    };
  }, [sectionIds]);

  return activeId;
}

