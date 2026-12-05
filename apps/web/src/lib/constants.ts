import type { SupportedLocale } from '@/types';

export const STORAGE_LOCALE_KEY = 'kinezo_locale';
export const DEFAULT_LOCALE: SupportedLocale = 'hy';

export const SUPPORTED_LOCALES: ReadonlyArray<{
  code: SupportedLocale;
  shortLabel: string;
  nativeLabel: string;
}> = [
    { code: 'hy', shortLabel: 'ՀԱՅ', nativeLabel: 'Հայերեն' },
    { code: 'ru', shortLabel: 'РУС', nativeLabel: 'Русский' },
    { code: 'en', shortLabel: 'ENG', nativeLabel: 'English' },
  ];

export const CLINIC_CONTACT = {
  phoneDisplay: '+374 55 123 456',
  phoneHref: 'tel:+37455123456',
  whatsappUrl: 'https://wa.me/37455123456',
  telegramUrl: 'https://t.me/+37455123456',
  email: 'info@kinezo.am',
  emailHref: 'mailto:info@kinezo.am',
  address: 'Երևան, Աբովյան 12',
  mapUrl: 'https://maps.google.com/?q=Abovyan+12,Yerevan,Armenia',
} as const;

export const HEADER_OFFSET_PX = 72;
