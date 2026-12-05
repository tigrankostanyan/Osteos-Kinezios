import { useCallback, useEffect, useState } from 'react';

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: 'accepted' | 'dismissed';
    platform: string;
  }>;
  prompt(): Promise<void>;
}

type PromptListener = (event: BeforeInstallPromptEvent | null) => void;

let deferredInstallPrompt: BeforeInstallPromptEvent | null = null;
const promptListeners = new Set<PromptListener>();

function notifyListeners() {
  promptListeners.forEach((listener) => listener(deferredInstallPrompt));
}

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredInstallPrompt = event as BeforeInstallPromptEvent;
    notifyListeners();
  });

  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    notifyListeners();
  });
}

function detectStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  const nav = window.navigator as Navigator & { standalone?: boolean };
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    nav.standalone === true
  );
}

function detectIos(): boolean {
  if (typeof window === 'undefined') return false;
  const ua = window.navigator.userAgent;
  return (
    /iPad|iPhone|iPod/.test(ua) ||
    (window.navigator.platform === 'MacIntel' && window.navigator.maxTouchPoints > 1)
  );
}

export function usePwaInstall() {
  const [promptEvent, setPromptEvent] = useState<BeforeInstallPromptEvent | null>(
    () => deferredInstallPrompt
  );
  const [isInstalled, setIsInstalled] = useState<boolean>(() => detectStandalone());
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const isIos = detectIos();

  useEffect(() => {
    const handlePromptChange: PromptListener = (next) => {
      setPromptEvent(next);
    };
    promptListeners.add(handlePromptChange);

    const handleInstalled = () => {
      setIsInstalled(true);
      setIsGuideOpen(false);
    };

    const mediaQuery = window.matchMedia('(display-mode: standalone)');
    const handleDisplayMode = (e: MediaQueryListEvent) => {
      if (e.matches) setIsInstalled(true);
    };

    window.addEventListener('appinstalled', handleInstalled);
    mediaQuery.addEventListener('change', handleDisplayMode);

    return () => {
      promptListeners.delete(handlePromptChange);
      window.removeEventListener('appinstalled', handleInstalled);
      mediaQuery.removeEventListener('change', handleDisplayMode);
    };
  }, []);

  const triggerInstall = useCallback(async () => {
    if (isInstalled) return;

    const activePrompt = promptEvent ?? deferredInstallPrompt;
    if (activePrompt) {
      try {
        await activePrompt.prompt();
        const choice = await activePrompt.userChoice;
        if (choice.outcome === 'accepted') {
          deferredInstallPrompt = null;
          notifyListeners();
        }
        return;
      } catch {
        // Fallback to manual browser instructions modal if prompt fails
      }
    }

    setIsGuideOpen(true);
  }, [isInstalled, promptEvent]);

  const closeGuide = useCallback(() => {
    setIsGuideOpen(false);
  }, []);

  return {
    canNativePrompt: Boolean(promptEvent),
    isInstalled,
    isIos,
    isGuideOpen,
    triggerInstall,
    closeGuide,
  };
}
