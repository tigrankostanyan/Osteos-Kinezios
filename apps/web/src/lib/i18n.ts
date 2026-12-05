import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import hy from '@/locales/hy.json';
import { DEFAULT_LOCALE, STORAGE_LOCALE_KEY, SUPPORTED_LOCALES } from '@/lib/constants';
import type { SupportedLocale } from '@/types';

const LOCALE_LOADERS: Record<Exclude<SupportedLocale, 'hy'>, () => Promise<{ default: Record<string, unknown> }>> = {
  ru: () => import('@/locales/ru.json'),
  en: () => import('@/locales/en.json'),
};

function getInitialLocale(): SupportedLocale {
  if (typeof window === 'undefined') return DEFAULT_LOCALE;
  try {
    const saved = window.localStorage.getItem(STORAGE_LOCALE_KEY);
    if (saved && SUPPORTED_LOCALES.some((item) => item.code === saved)) {
      return saved as SupportedLocale;
    }
  } catch {
    return DEFAULT_LOCALE;
  }
  return DEFAULT_LOCALE;
}

export async function ensureLocaleLoaded(lng: SupportedLocale): Promise<void> {
  if (lng === 'hy' || i18n.hasResourceBundle(lng, 'translation')) return;
  const loader = LOCALE_LOADERS[lng];
  if (!loader) return;
  const mod = await loader();
  i18n.addResourceBundle(lng, 'translation', mod.default, true, true);
}

export async function switchLocale(lng: SupportedLocale): Promise<void> {
  await ensureLocaleLoaded(lng);
  await i18n.changeLanguage(lng);
}

const initialLocale = getInitialLocale();

void i18n.use(initReactI18next).init({
  resources: {
    hy: { translation: hy },
  },
  lng: DEFAULT_LOCALE,
  fallbackLng: DEFAULT_LOCALE,
  interpolation: {
    escapeValue: false,
  },
});

// Sync html lang and document meta on language change
function syncDocumentLang(lng: string): void {
  if (typeof document === 'undefined') return;
  document.documentElement.lang = lng;
  document.title = i18n.t('meta.title');
  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) {
    metaDesc.setAttribute('content', i18n.t('meta.description'));
  }
}

syncDocumentLang(DEFAULT_LOCALE);

if (initialLocale !== DEFAULT_LOCALE) {
  void switchLocale(initialLocale);
}

i18n.on('languageChanged', (lng) => {
  syncDocumentLang(lng);
  try {
    window.localStorage.setItem(STORAGE_LOCALE_KEY, lng);
  } catch {
    // Ignore storage quota errors
  }
});

export default i18n;

