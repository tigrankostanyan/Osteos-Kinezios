import { useEffect, useState } from 'react';

interface ScrollMetrics {
  isScrolled: boolean;
  showScrollTop: boolean;
}

type Subscriber = (metrics: ScrollMetrics) => void;

const subscribers = new Set<Subscriber>();
let currentMetrics: ScrollMetrics = { isScrolled: false, showScrollTop: false };
let observer: IntersectionObserver | null = null;
let topSentinel: HTMLDivElement | null = null;
let deepSentinel: HTMLDivElement | null = null;

function notifySubscribers() {
  for (const fn of subscribers) {
    fn(currentMetrics);
  }
}

function createSentinel(heightPx: number): HTMLDivElement {
  const el = document.createElement('div');
  el.setAttribute('aria-hidden', 'true');
  el.style.position = 'absolute';
  el.style.top = '0';
  el.style.left = '0';
  el.style.width = '1px';
  el.style.height = `${heightPx}px`;
  el.style.pointerEvents = 'none';
  el.style.visibility = 'hidden';
  el.style.contain = 'strict';
  document.body.appendChild(el);
  return el;
}

function startObserving() {
  if (observer || typeof window === 'undefined' || typeof document === 'undefined') return;
  if (!document.body || typeof IntersectionObserver === 'undefined') return;

  topSentinel = createSentinel(24);
  deepSentinel = createSentinel(480);

  observer = new IntersectionObserver(
    (entries) => {
      let nextScrolled = currentMetrics.isScrolled;
      let nextShowTop = currentMetrics.showScrollTop;

      for (const entry of entries) {
        if (entry.target === topSentinel) {
          nextScrolled = !entry.isIntersecting;
        } else if (entry.target === deepSentinel) {
          nextShowTop = !entry.isIntersecting;
        }
      }

      if (
        nextScrolled !== currentMetrics.isScrolled ||
        nextShowTop !== currentMetrics.showScrollTop
      ) {
        currentMetrics = { isScrolled: nextScrolled, showScrollTop: nextShowTop };
        notifySubscribers();
      }
    },
    { threshold: 0 }
  );

  observer.observe(topSentinel);
  observer.observe(deepSentinel);
}

function stopObserving() {
  if (!observer) return;
  observer.disconnect();
  observer = null;
  topSentinel?.remove();
  deepSentinel?.remove();
  topSentinel = null;
  deepSentinel = null;
}

export function useScrollProgress(): ScrollMetrics {
  const [metrics, setMetrics] = useState<ScrollMetrics>(currentMetrics);

  useEffect(() => {
    subscribers.add(setMetrics);
    startObserving();
    setMetrics(currentMetrics);

    return () => {
      subscribers.delete(setMetrics);
      if (subscribers.size === 0) {
        stopObserving();
      }
    };
  }, []);

  return metrics;
}
