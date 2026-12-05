import type { BookingPayload } from '@/types';
import { apiRequest } from '@/lib/apiClient';
import { sanitizeText, validateBookingInput } from '@/lib/validation';

export { sanitizeText };

const SUBMIT_COOLDOWN_MS = 10_000;
let lastSubmissionTimestamp = 0;

export async function submitBooking(
  payload: BookingPayload
): Promise<{ ok: true }> {
  if (payload.honeypot && payload.honeypot.trim().length > 0) {
    await new Promise((resolve) => window.setTimeout(resolve, 600));
    return { ok: true };
  }

  const now = Date.now();
  if (now - lastSubmissionTimestamp < SUBMIT_COOLDOWN_MS) {
    throw new Error('Too many requests. Please wait before submitting again.');
  }

  const validated = validateBookingInput(payload as unknown as Record<string, unknown>, {
    requireConsent: true,
  });
  if (!validated.ok) {
    throw new Error(validated.error);
  }

  await apiRequest<{ ok: boolean }>('/api/v1/bookings', {
    method: 'POST',
    body: {
      ...payload,
      name: validated.value.name,
      email: validated.value.email,
      notes: validated.value.notes,
      phone: validated.value.phone,
    },
  });

  lastSubmissionTimestamp = Date.now();
  return { ok: true };
}
