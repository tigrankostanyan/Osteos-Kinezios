export const BOOKING_SERVICE_TITLES: Readonly<Record<string, string>> = {
  kinesitherapy: 'Կինեզիոթերապիա և վերականգնում',
  spine: 'Ողնաշարի և հոդերի բուժում',
  massage: 'Բուժական և վերականգնողական մերսում',
  posture: 'Կեցվածքի շտկում և սկոլիոզ',
  initial: 'Առաջնային ախտորոշիչ խորհրդատվություն',
};

export const ALLOWED_BOOKING_SERVICES = new Set(Object.keys(BOOKING_SERVICE_TITLES));

export const ALLOWED_VISIT_TYPES = new Set(['clinic', 'online']);

export const MAX_CHAT_MESSAGE_LENGTH = 2000;
export const MAX_INQUIRY_QUESTION_LENGTH = 500;

export function isValidIsoDate(raw: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(raw)) return false;
  const [year, month, day] = raw.split('-').map(Number);
  if (year < 2024 || year > 2100 || month < 1 || month > 12 || day < 1 || day > 31) {
    return false;
  }
  const parsed = new Date(Date.UTC(year, month - 1, day));
  return (
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === day
  );
}

export function isValidTime24h(raw: string): boolean {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(raw);
}

/**
 * Strips ASCII control characters and angle brackets, collapses whitespace, and enforces max length.
 */
export function sanitizeText(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[\p{Cc}<>]/gu, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

export function isValidArmenianPhone(raw: unknown): boolean {
  if (typeof raw !== 'string') return false;
  const digits = raw.replace(/\D/g, '');
  return (
    (digits.length === 11 && digits.startsWith('374')) ||
    (digits.length === 9 && digits.startsWith('0'))
  );
}

export interface ValidatedBooking {
  name: string;
  phone: string;
  email?: string;
  serviceId: string;
  serviceTitle: string;
  visitType: 'clinic' | 'online';
  date: string;
  time: string;
  notes?: string;
}

export function validateBookingInput(
  raw: Record<string, unknown>,
  options: { requireConsent?: boolean } = {}
): { ok: true; value: ValidatedBooking } | { ok: false; error: string } {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ok: false, error: 'Invalid booking payload' };
  }

  const name = sanitizeText(raw.name, 80);
  const email = raw.email ? sanitizeText(raw.email, 120) : undefined;
  const notes = raw.notes ? sanitizeText(raw.notes, 300) : undefined;
  const phone = sanitizeText(raw.phone, 24);
  const rawService =
    typeof raw.service === 'string'
      ? raw.service
      : typeof raw.serviceId === 'string'
        ? raw.serviceId
        : '';
  const serviceId = ALLOWED_BOOKING_SERVICES.has(rawService) ? rawService : '';
  const visitType: 'clinic' | 'online' =
    typeof raw.visitType === 'string' && ALLOWED_VISIT_TYPES.has(raw.visitType)
      ? (raw.visitType as 'clinic' | 'online')
      : 'clinic';

  if (name.length < 2) {
    return { ok: false, error: 'Invalid name' };
  }
  if (email && !isValidEmail(email)) {
    return { ok: false, error: 'Invalid email' };
  }
  if (!isValidArmenianPhone(phone)) {
    return { ok: false, error: 'Invalid phone number' };
  }
  if (!serviceId) {
    return { ok: false, error: 'Invalid service selection' };
  }
  if (options.requireConsent && raw.consent !== true) {
    return { ok: false, error: 'Consent is required' };
  }

  let date = 'Առաջիկա օր';
  if (raw.date !== undefined && raw.date !== null && raw.date !== '') {
    if (typeof raw.date !== 'string') {
      return { ok: false, error: 'Invalid date format' };
    }
    const trimmedDate = raw.date.trim();
    if (trimmedDate.length > 0) {
      if (!isValidIsoDate(trimmedDate)) {
        return { ok: false, error: 'Invalid date (expected valid YYYY-MM-DD)' };
      }
      date = trimmedDate;
    }
  }

  let time = 'Համաձայնեցմամբ';
  if (raw.time !== undefined && raw.time !== null && raw.time !== '') {
    if (typeof raw.time !== 'string') {
      return { ok: false, error: 'Invalid time format' };
    }
    const trimmedTime = raw.time.trim();
    if (trimmedTime.length > 0) {
      if (!isValidTime24h(trimmedTime)) {
        return { ok: false, error: 'Invalid time (expected 24-hour HH:MM)' };
      }
      time = trimmedTime;
    }
  }

  // Always derive serviceTitle authoritatively on the server from serviceId
  const serviceTitle = BOOKING_SERVICE_TITLES[serviceId] || serviceId;

  return {
    ok: true,
    value: {
      name,
      phone,
      email,
      serviceId,
      serviceTitle,
      visitType,
      date,
      time,
      notes,
    },
  };
}

export function validateInquiryInput(raw: Record<string, unknown>):
  | { ok: true; value: { phone: string; question: string } }
  | { ok: false; error: string } {
  const question = sanitizeText(raw.question, MAX_INQUIRY_QUESTION_LENGTH);
  const phone = sanitizeText(raw.phone, 24);
  const hasPhone = phone !== '' && phone !== '+374';

  if (question.length < 3) {
    return { ok: false, error: 'Question is too short' };
  }
  if (hasPhone && !isValidArmenianPhone(phone)) {
    return { ok: false, error: 'Invalid phone number' };
  }

  return {
    ok: true,
    value: { phone: hasPhone ? phone : '', question },
  };
}

export function validateChatOnboarding(raw: { name: string; phone?: string }):
  | { ok: true; value: { name: string; phone?: string } }
  | { ok: false; error: string } {
  const name = sanitizeText(raw.name, 80);
  const phone = raw.phone ? sanitizeText(raw.phone, 24) : '';

  if (name.length < 2) {
    return { ok: false, error: 'Invalid name' };
  }
  if (phone && !isValidArmenianPhone(phone)) {
    return { ok: false, error: 'Invalid phone number' };
  }

  return {
    ok: true,
    value: { name, phone: phone || undefined },
  };
}
