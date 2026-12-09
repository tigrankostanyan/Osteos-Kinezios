import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  NotificationViewport,
  type NotificationItem,
  type NotificationType,
} from '@/components/ui/NotificationToast';
import { getLocalizedErrorMessage } from '@/lib/errorMessages';

export interface ShowNotificationOptions {
  title?: string;
  durationMs?: number;
}

export interface NotificationApi {
  show: (type: NotificationType, message: string, options?: ShowNotificationOptions) => number;
  success: (message: string, options?: ShowNotificationOptions) => number;
  error: (
    errorOrMessage: unknown,
    options?: ShowNotificationOptions & { fallback?: string; forceHy?: boolean },
  ) => number;
  warning: (message: string, options?: ShowNotificationOptions) => number;
  info: (message: string, options?: ShowNotificationOptions) => number;
  dismiss: (id?: number) => void;
}

const DEFAULT_DURATION: Record<NotificationType, number> = {
  success: 4000,
  info: 4200,
  warning: 4600,
  error: 5000,
};

const MAX_ACTIVE = 3;
const EXIT_DURATION_MS = 340;

const NotificationContext = createContext<NotificationApi | null>(null);

interface TimerEntry {
  timerId: number;
  startedAt: number;
  remainingMs: number;
}

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<NotificationItem[]>([]);
  const timersRef = useRef<Map<number, TimerEntry>>(new Map());
  const exitTimersRef = useRef<Map<number, number>>(new Map());
  const nextIdRef = useRef(1);
  const pausedRef = useRef(false);

  const clearAutoTimer = useCallback((id: number) => {
    const entry = timersRef.current.get(id);
    if (entry) {
      window.clearTimeout(entry.timerId);
      timersRef.current.delete(id);
    }
  }, []);

  const clearExitTimer = useCallback((id: number) => {
    const timerId = exitTimersRef.current.get(id);
    if (timerId !== undefined) {
      window.clearTimeout(timerId);
      exitTimersRef.current.delete(id);
    }
  }, []);

  const beginClose = useCallback(
    (id: number) => {
      clearAutoTimer(id);
      if (exitTimersRef.current.has(id)) return;

      setItems((prev) =>
        prev.map((item) => (item.id === id ? { ...item, closing: true } : item)),
      );

      const exitId = window.setTimeout(() => {
        exitTimersRef.current.delete(id);
        setItems((prev) => prev.filter((item) => item.id !== id));
      }, EXIT_DURATION_MS);

      exitTimersRef.current.set(id, exitId);
    },
    [clearAutoTimer],
  );

  const dismiss = useCallback(
    (id?: number) => {
      if (id === undefined) {
        for (const entry of timersRef.current.values()) {
          window.clearTimeout(entry.timerId);
        }
        timersRef.current.clear();
        for (const exitId of exitTimersRef.current.values()) {
          window.clearTimeout(exitId);
        }
        exitTimersRef.current.clear();
        setItems([]);
        return;
      }
      beginClose(id);
    },
    [beginClose],
  );

  const scheduleTimer = useCallback(
    (id: number, durationMs: number) => {
      if (durationMs <= 0) return;
      clearAutoTimer(id);

      if (pausedRef.current) {
        timersRef.current.set(id, {
          timerId: -1,
          startedAt: Date.now(),
          remainingMs: durationMs,
        });
        return;
      }

      const timerId = window.setTimeout(() => {
        timersRef.current.delete(id);
        beginClose(id);
      }, durationMs);

      timersRef.current.set(id, {
        timerId,
        startedAt: Date.now(),
        remainingMs: durationMs,
      });
    },
    [beginClose, clearAutoTimer],
  );

  const pauseAll = useCallback(() => {
    pausedRef.current = true;
    const now = Date.now();
    for (const entry of timersRef.current.values()) {
      if (entry.timerId !== -1) {
        window.clearTimeout(entry.timerId);
        entry.timerId = -1;
        entry.remainingMs = Math.max(800, entry.remainingMs - (now - entry.startedAt));
      }
    }
  }, []);

  const resumeAll = useCallback(() => {
    pausedRef.current = false;
    const now = Date.now();
    for (const [id, entry] of timersRef.current.entries()) {
      if (entry.timerId === -1) {
        entry.startedAt = now;
        entry.timerId = window.setTimeout(() => {
          timersRef.current.delete(id);
          beginClose(id);
        }, entry.remainingMs);
      }
    }
  }, [beginClose]);

  const show = useCallback(
    (type: NotificationType, message: string, options?: ShowNotificationOptions): number => {
      const cleanMessage = message.trim();
      if (!cleanMessage) return -1;

      const durationMs = options?.durationMs ?? DEFAULT_DURATION[type];
      const id = nextIdRef.current++;

      setItems((prev) => {
        const next: NotificationItem[] = [
          {
            id,
            type,
            message: cleanMessage,
            title: options?.title,
            durationMs,
          },
          ...prev,
        ];

        let activeCount = 0;
        return next.map((item) => {
          if (item.closing) return item;
          activeCount += 1;
          if (activeCount > MAX_ACTIVE) {
            return { ...item, closing: true };
          }
          return item;
        });
      });

      scheduleTimer(id, durationMs);
      return id;
    },
    [scheduleTimer],
  );

  // Ensure every closing notification smoothly unmounts after EXIT_DURATION_MS
  useEffect(() => {
    for (const item of items) {
      if (!item.closing) continue;
      clearAutoTimer(item.id);
      if (!exitTimersRef.current.has(item.id)) {
        const exitId = window.setTimeout(() => {
          exitTimersRef.current.delete(item.id);
          setItems((prev) => prev.filter((x) => x.id !== item.id));
        }, EXIT_DURATION_MS);
        exitTimersRef.current.set(item.id, exitId);
      }
    }
  }, [items, clearAutoTimer]);

  const success = useCallback(
    (message: string, options?: ShowNotificationOptions) => show('success', message, options),
    [show],
  );

  const error = useCallback(
    (
      errorOrMessage: unknown,
      options?: ShowNotificationOptions & { fallback?: string; forceHy?: boolean },
    ) => {
      const localized = getLocalizedErrorMessage(errorOrMessage, options?.fallback, {
        forceHy: options?.forceHy,
      });
      return show('error', localized, options);
    },
    [show],
  );

  const warning = useCallback(
    (message: string, options?: ShowNotificationOptions) => show('warning', message, options),
    [show],
  );

  const info = useCallback(
    (message: string, options?: ShowNotificationOptions) => show('info', message, options),
    [show],
  );

  useEffect(() => {
    const timers = timersRef.current;
    const exitTimers = exitTimersRef.current;
    return () => {
      for (const entry of timers.values()) {
        if (entry.timerId !== -1) window.clearTimeout(entry.timerId);
      }
      timers.clear();
      for (const exitId of exitTimers.values()) {
        window.clearTimeout(exitId);
      }
      exitTimers.clear();
    };
  }, [clearExitTimer]);

  const api = useMemo<NotificationApi>(
    () => ({ show, success, error, warning, info, dismiss }),
    [show, success, error, warning, info, dismiss],
  );

  return (
    <NotificationContext.Provider value={api}>
      {children}
      <NotificationViewport
        items={items}
        onDismiss={(id) => dismiss(id)}
        onPauseAll={pauseAll}
        onResumeAll={resumeAll}
      />
    </NotificationContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useNotification(): NotificationApi {
  const ctx = useContext(NotificationContext);
  if (!ctx) {
    throw new Error('useNotification must be used within NotificationProvider');
  }
  return ctx;
}
