import { ApiError } from '@/lib/apiClient';
import i18n from '@/lib/i18n';

const ARMENIAN_REGEX = /[\u0530-\u058F]/;
const CYRILLIC_REGEX = /[\u0400-\u04FF]/;

const TECHNICAL_ERROR_PATTERNS: Array<{ pattern: RegExp; hy: string; ru: string; en: string }> = [
  {
    pattern:
      /access denied for user|sequelize|econnrefused|protocol_connection_lost|database|db_unavailable|mysql|er_access_denied|cannot connect to/i,
    hy: 'Տվյալների բազայի հետ կապը ժամանակավորապես անհասանելի է։ Փորձեք մի փոքր ուշ։',
    ru: 'База данных временно недоступна. Пожалуйста, попробуйте чуть позже.',
    en: 'The service is temporarily unavailable. Please try again later.',
  },
  {
    pattern: /failed to fetch|networkerror|load failed|err_network|fetch failed/i,
    hy: 'Չհաջողվեց կապ հաստատել սերվերի հետ։ Ստուգեք ինտերնետ կապը և փորձեք կրկին։',
    ru: 'Не удалось подключиться к серверу. Проверьте интернет-соединение и попробуйте снова.',
    en: 'Could not connect to the server. Please check your internet connection and try again.',
  },
  {
    pattern: /timed out|timeout|aborted|aborterror|etimedout/i,
    hy: 'Սերվերի պատասխանի ժամանակը սպառվեց։ Խնդրում ենք փորձել կրկին։',
    ru: 'Время ожидания ответа сервера истекло. Пожалуйста, попробуйте снова.',
    en: 'The request timed out. Please try again.',
  },
  {
    pattern: /too many requests|rate limit/i,
    hy: 'Չափազանց շատ փորձեր։ Խնդրում ենք սպասել մի փոքր և փորձել կրկին։',
    ru: 'Слишком много попыток. Пожалуйста, подождите немного и попробуйте снова.',
    en: 'Too many attempts. Please wait a moment and try again.',
  },
  {
    pattern: /invalid token|token has expired|jwt|unauthorized/i,
    hy: 'Մուտքի սեսիան ավարտվել է։ Խնդրում ենք կրկին մուտք գործել։',
    ru: 'Сессия истекла. Пожалуйста, войдите снова.',
    en: 'Your session has expired. Please sign in again.',
  },
  {
    pattern: /csrf/i,
    hy: 'Անվտանգության ստուգումը չանցավ։ Թարմացրեք էջը և փորձեք կրկին։',
    ru: 'Проверка безопасности не пройдена. Обновите страницу и попробуйте снова.',
    en: 'Security check failed. Please refresh the page and try again.',
  },
  {
    pattern: /invalid name/i,
    hy: 'Խնդրում ենք մուտքագրել Ձեր անունը։',
    ru: 'Пожалуйста, введите ваше имя.',
    en: 'Please enter a valid name.',
  },
  {
    pattern: /invalid phone/i,
    hy: 'Խնդրում ենք մուտքագրել վավեր հեռախոսահամար։',
    ru: 'Пожалуйста, введите корректный номер телефона.',
    en: 'Please enter a valid phone number.',
  },
  {
    pattern: /invalid email/i,
    hy: 'Խնդրում ենք մուտքագրել վավեր էլ․ հասցե։',
    ru: 'Пожалуйста, введите корректный email.',
    en: 'Please enter a valid email address.',
  },
  {
    pattern: /consent is required/i,
    hy: 'Խնդրում ենք հաստատել տվյալների մշակման համաձայնությունը։',
    ru: 'Пожалуйста, подтвердите согласие на обработку данных.',
    en: 'Consent is required.',
  },
  {
    pattern: /something went wrong|internal server error|http\s*5\d\d|unexpected token|syntaxerror|typeerror/i,
    hy: 'Տեղի ունեցավ սերվերի սխալ։ Խնդրում ենք փորձել մի փոքր ուշ։',
    ru: 'Произошла ошибка сервера. Пожалуйста, попробуйте чуть позже.',
    en: 'Something went wrong on the server. Please try again later.',
  },
];

function getActiveLocale(forceHy?: boolean): 'hy' | 'ru' | 'en' {
  if (forceHy) return 'hy';
  const lang = (i18n.language || 'hy').slice(0, 2);
  if (lang === 'ru') return 'ru';
  if (lang === 'en') return 'en';
  return 'hy';
}

function defaultFallback(locale: 'hy' | 'ru' | 'en'): string {
  if (locale === 'ru') return 'Произошла ошибка. Пожалуйста, попробуйте снова.';
  if (locale === 'en') return 'Something went wrong. Please try again.';
  return 'Տեղի ունեցավ սխալ։ Խնդրում ենք փորձել կրկին։';
}

function statusFallback(status: number, locale: 'hy' | 'ru' | 'en'): string {
  if (status === 401) {
    if (locale === 'ru') return 'Неверные данные или сессия истекла.';
    if (locale === 'en') return 'Invalid credentials or expired session.';
    return 'Սխալ տվյալներ կամ մուտքի սեսիան ավարտվել է։';
  }
  if (status === 403) {
    if (locale === 'ru') return 'Доступ запрещён.';
    if (locale === 'en') return 'Access denied.';
    return 'Մուտքը սահմանափակված է։';
  }
  if (status === 404) {
    if (locale === 'ru') return 'Запрашиваемые данные не найдены.';
    if (locale === 'en') return 'The requested resource was not found.';
    return 'Պահանջվող տվյալը չի գտնվել։';
  }
  if (status === 429) {
    if (locale === 'ru') return 'Слишком много запросов. Подождите немного и попробуйте снова.';
    if (locale === 'en') return 'Too many requests. Please wait a moment and try again.';
    return 'Չափազանց շատ փորձեր։ Խնդրում ենք սպասել և փորձել կրկին։';
  }
  if (status >= 500) {
    if (locale === 'ru') return 'Сервер временно недоступен. Попробуйте чуть позже.';
    if (locale === 'en') return 'The server is temporarily unavailable. Please try again later.';
    return 'Սերվերը ժամանակավորապես անհասանելի է։ Փորձեք մի փոքր ուշ։';
  }
  return defaultFallback(locale);
}

/**
 * Normalizes any error (ApiError, Error, or raw string) into a clean,
 * user-friendly localized message — never exposing raw SQL/DB/technical English errors.
 */
export function getLocalizedErrorMessage(
  error: unknown,
  fallback?: string,
  options?: { forceHy?: boolean },
): string {
  const locale = getActiveLocale(options?.forceHy);
  const safeFallback = fallback || defaultFallback(locale);

  let rawMessage = '';
  let status: number | undefined;
  let code: string | undefined;

  if (typeof error === 'string') {
    rawMessage = error.trim();
  } else if (error instanceof ApiError) {
    rawMessage = (error.message || '').trim();
    status = error.status;
    code = error.code;
  } else if (error instanceof Error) {
    rawMessage = (error.message || '').trim();
  }

  if (code === 'DB_UNAVAILABLE') {
    return TECHNICAL_ERROR_PATTERNS[0][locale];
  }
  if (code === 'REQUEST_TIMEOUT') {
    return TECHNICAL_ERROR_PATTERNS[2][locale];
  }

  if (rawMessage) {
    for (const rule of TECHNICAL_ERROR_PATTERNS) {
      if (rule.pattern.test(rawMessage)) {
        return rule[locale];
      }
    }

    // Reject raw HTTP status strings like "HTTP 500" or "HTTP 400"
    if (/^HTTP\s*\d{3}$/i.test(rawMessage)) {
      return status ? statusFallback(status, locale) : safeFallback;
    }

    // If the UI is Armenian (e.g. admin panel or Armenian site), never leak
    // untranslated raw English error strings.
    if (locale === 'hy') {
      if (ARMENIAN_REGEX.test(rawMessage)) {
        return rawMessage;
      }
      if (status) {
        return statusFallback(status, locale);
      }
      return safeFallback;
    }

    if (locale === 'ru') {
      if (CYRILLIC_REGEX.test(rawMessage) || ARMENIAN_REGEX.test(rawMessage)) {
        return rawMessage;
      }
      if (status) {
        return statusFallback(status, locale);
      }
      return safeFallback;
    }

    return rawMessage;
  }

  if (status) {
    return statusFallback(status, locale);
  }

  return safeFallback;
}
