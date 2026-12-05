export interface BookingPrefillPayload {
  service?: string;
  notes?: string;
}

const EVENT_NAME = 'kinezo:booking-prefill';
let pendingPrefill: BookingPrefillPayload | null = null;

/**
 * Broadcasts a prefill request to the BookingCta form and caches it in memory
 * so cross-page navigation to /contact still receives the selected service or notes.
 */
export function dispatchBookingPrefill(payload: BookingPrefillPayload): void {
  if (typeof window === 'undefined') return;
  pendingPrefill = payload;
  window.dispatchEvent(new CustomEvent<BookingPrefillPayload>(EVENT_NAME, { detail: payload }));
}

export function subscribeBookingPrefill(
  handler: (payload: BookingPrefillPayload) => void
): () => void {
  if (typeof window === 'undefined') return () => {};
  if (pendingPrefill) {
    const queued = pendingPrefill;
    pendingPrefill = null;
    handler(queued);
  }
  const listener = (event: Event) => {
    const custom = event as CustomEvent<BookingPrefillPayload>;
    if (custom.detail) {
      pendingPrefill = null;
      handler(custom.detail);
    }
  };
  window.addEventListener(EVENT_NAME, listener);
  return () => window.removeEventListener(EVENT_NAME, listener);
}
