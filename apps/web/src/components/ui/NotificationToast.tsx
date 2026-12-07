import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';

export type NotificationType = 'success' | 'error' | 'warning' | 'info';

export interface NotificationItem {
  id: number;
  type: NotificationType;
  message: string;
  title?: string;
  durationMs: number;
  closing?: boolean;
}

interface NotificationViewportProps {
  items: NotificationItem[];
  onDismiss: (id: number) => void;
  onPauseAll: () => void;
  onResumeAll: () => void;
}

const VARIANT_STYLES: Record<
  NotificationType,
  {
    container: string;
    accentBar: string;
    iconBg: string;
    titleColor: string;
    progressBar: string;
    Icon: typeof CheckCircle2;
  }
> = {
  success: {
    container: 'border-emerald-200/85 bg-white text-[#112327]',
    accentBar: 'bg-gradient-to-b from-[#02B0AF] to-emerald-500',
    iconBg: 'bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200/70',
    titleColor: 'text-emerald-800',
    progressBar: 'bg-gradient-to-r from-[#02B0AF] to-emerald-500',
    Icon: CheckCircle2,
  },
  error: {
    container: 'border-rose-200/90 bg-white text-[#112327]',
    accentBar: 'bg-gradient-to-b from-rose-500 to-red-500',
    iconBg: 'bg-rose-50 text-rose-600 ring-1 ring-rose-200/70',
    titleColor: 'text-rose-700',
    progressBar: 'bg-gradient-to-r from-rose-500 to-red-500',
    Icon: AlertCircle,
  },
  warning: {
    container: 'border-amber-200/90 bg-white text-[#112327]',
    accentBar: 'bg-gradient-to-b from-amber-400 to-orange-500',
    iconBg: 'bg-amber-50 text-amber-600 ring-1 ring-amber-200/70',
    titleColor: 'text-amber-800',
    progressBar: 'bg-gradient-to-r from-amber-400 to-orange-500',
    Icon: AlertTriangle,
  },
  info: {
    container: 'border-teal-200/85 bg-white text-[#112327]',
    accentBar: 'bg-gradient-to-b from-[#019897] to-[#02B0AF]',
    iconBg: 'bg-teal-50 text-[#02B0AF] ring-1 ring-teal-200/70',
    titleColor: 'text-[#007675]',
    progressBar: 'bg-gradient-to-r from-[#019897] to-[#02B0AF]',
    Icon: Info,
  },
};

const MAX_STACK_DEPTH = 3;
const STACK_PEEK_PX = 12;
const EXPANDED_GAP_PX = 10;

interface NotificationCardProps {
  item: NotificationItem;
  stackIndex: number;
  expanded: boolean;
  expandedOffsetY: number;
  onHeightChange: (id: number, height: number) => void;
  onDismiss: (id: number) => void;
}

function NotificationCard({
  item,
  stackIndex,
  expanded,
  expandedOffsetY,
  onHeightChange,
  onDismiss,
}: NotificationCardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [mounted, setMounted] = useState(false);

  // Trigger smooth CSS entrance on the next animation frame
  useEffect(() => {
    let raf1 = 0;
    let raf2 = 0;
    raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        setMounted(true);
      });
    });
    return () => {
      window.cancelAnimationFrame(raf1);
      window.cancelAnimationFrame(raf2);
    };
  }, []);

  useLayoutEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    const report = () => onHeightChange(item.id, el.getBoundingClientRect().height);
    report();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(report);
    ro.observe(el);
    return () => ro.disconnect();
  }, [item.id, onHeightChange]);

  const style = VARIANT_STYLES[item.type];
  const Icon = style.Icon;

  const isVisibleInDeck = stackIndex < MAX_STACK_DEPTH;
  const clampedDepth = Math.min(stackIndex, MAX_STACK_DEPTH);

  let translateX = 0;
  let translateY = 0;
  let scale = 1;
  let opacity = 1;

  if (!mounted) {
    translateY = 18;
    scale = 0.94;
    opacity = 0;
  } else if (item.closing) {
    translateX = 28;
    translateY = expanded ? -expandedOffsetY : -clampedDepth * STACK_PEEK_PX;
    scale = 0.94;
    opacity = 0;
  } else if (expanded) {
    translateY = -expandedOffsetY;
    scale = 1;
    opacity = isVisibleInDeck ? 1 : 0;
  } else {
    translateY = -clampedDepth * STACK_PEEK_PX;
    scale = 1 - clampedDepth * 0.05;
    opacity = isVisibleInDeck ? Math.max(0.74, 1 - clampedDepth * 0.11) : 0;
  }

  const zIndex = item.closing ? 1 : Math.max(1, 40 - stackIndex);
  const interactive = mounted && !item.closing && isVisibleInDeck;

  return (
    <div
      ref={cardRef}
      role={item.type === 'error' ? 'alert' : 'status'}
      style={{
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        zIndex,
        transform: `translate3d(${translateX}px, ${translateY}px, 0) scale(${scale})`,
        opacity,
        transformOrigin: 'bottom center',
        transition:
          'transform 380ms cubic-bezier(0.22, 1, 0.36, 1), opacity 300ms cubic-bezier(0.22, 1, 0.36, 1)',
        willChange: 'transform, opacity',
        pointerEvents: interactive ? 'auto' : 'none',
      }}
      className={`overflow-hidden rounded-2xl border shadow-[0_16px_40px_-12px_rgba(12,35,44,0.16)] ${style.container}`}
    >
      {/* Left accent stripe */}
      <span
        aria-hidden="true"
        className={`absolute inset-y-0 left-0 w-1 ${style.accentBar}`}
      />

      <div className="flex items-start gap-3 py-3.5 pl-4 pr-3">
        <div
          className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${style.iconBg}`}
        >
          <Icon className="h-[18px] w-[18px] stroke-[2.2]" />
        </div>

        <div className="min-w-0 flex-1 pt-0.5">
          {item.title && (
            <div className={`text-[12px] font-extrabold leading-tight ${style.titleColor}`}>
              {item.title}
            </div>
          )}
          <p
            className={`text-[13px] font-semibold leading-snug text-[#112327] break-words ${
              item.title ? 'mt-0.5' : ''
            }`}
          >
            {item.message}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onDismiss(item.id)}
          aria-label="Փակել ծանուցումը"
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors cursor-pointer"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Pure GPU CSS progress bar */}
      {item.durationMs > 0 && (
        <div className="h-[3px] w-full bg-slate-100/80 overflow-hidden">
          <div
            style={{
              transformOrigin: 'left',
              animation: `kinezo-toast-progress ${item.durationMs}ms linear forwards`,
              animationPlayState: expanded || item.closing ? 'paused' : 'running',
            }}
            className={`h-full w-full ${style.progressBar} opacity-80`}
          />
        </div>
      )}
    </div>
  );
}

export function NotificationViewport({
  items,
  onDismiss,
  onPauseAll,
  onResumeAll,
}: NotificationViewportProps) {
  const [expanded, setExpanded] = useState(false);
  const [heights, setHeights] = useState<Record<number, number>>({});

  const handleHeightChange = useCallback((id: number, height: number) => {
    setHeights((prev) => (prev[id] === height ? prev : { ...prev, [id]: height }));
  }, []);

  // Collapse hover state when all notifications are cleared
  useEffect(() => {
    if (items.length === 0 && expanded) {
      setExpanded(false);
    }
  }, [items.length, expanded]);

  if (items.length === 0) return null;

  // Compute active (non-closing) indices and cumulative Y offsets for hover expansion
  let activeCounter = 0;
  let runningY = 0;
  const layoutMap = new Map<number, { stackIndex: number; expandedOffsetY: number }>();

  for (const item of items) {
    if (item.closing) {
      layoutMap.set(item.id, { stackIndex: activeCounter, expandedOffsetY: runningY });
    } else {
      const idx = activeCounter++;
      const offsetY = runningY;
      layoutMap.set(item.id, { stackIndex: idx, expandedOffsetY: offsetY });
      if (idx < MAX_STACK_DEPTH) {
        runningY += (heights[item.id] ?? 76) + EXPANDED_GAP_PX;
      }
    }
  }

  const frontHeight = heights[items.find((i) => !i.closing)?.id ?? -1] ?? 76;
  const visibleCount = Math.min(activeCounter, MAX_STACK_DEPTH);
  const containerHeight = expanded
    ? Math.max(frontHeight, runningY - EXPANDED_GAP_PX)
    : frontHeight + Math.max(0, visibleCount - 1) * STACK_PEEK_PX;

  return (
    <div
      onMouseEnter={() => {
        setExpanded(true);
        onPauseAll();
      }}
      onMouseLeave={() => {
        setExpanded(false);
        onResumeAll();
      }}
      style={{ height: containerHeight }}
      className="pointer-events-none fixed bottom-4 right-4 left-4 sm:left-auto sm:bottom-5 sm:right-5 z-[120] sm:w-[396px] sm:max-w-[calc(100vw-2.5rem)]"
      aria-live="polite"
      aria-atomic="false"
    >
      {items.map((item) => {
        const meta = layoutMap.get(item.id) ?? { stackIndex: 0, expandedOffsetY: 0 };
        return (
          <NotificationCard
            key={item.id}
            item={item}
            stackIndex={meta.stackIndex}
            expanded={expanded}
            expandedOffsetY={meta.expandedOffsetY}
            onHeightChange={handleHeightChange}
            onDismiss={onDismiss}
          />
        );
      })}
    </div>
  );
}
