// Cloudflare Turnstile (invisible). Active only when VITE_TURNSTILE_SITE_KEY is
// set; otherwise forms keep working with honeypot + rate limits only.
const SITE_KEY = String(import.meta.env.VITE_TURNSTILE_SITE_KEY || '').trim();
const SCRIPT_SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';

interface TurnstileApi {
  render: (el: HTMLElement, opts: Record<string, unknown>) => string;
  execute: (id: string) => void;
  reset: (id: string) => void;
  remove: (id: string) => void;
}
declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

let scriptPromise: Promise<TurnstileApi> | null = null;

function loadScript(): Promise<TurnstileApi> {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  if (!scriptPromise) {
    scriptPromise = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = SCRIPT_SRC;
      s.async = true;
      s.onload = () =>
        window.turnstile ? resolve(window.turnstile) : reject(new Error('turnstile_unavailable'));
      s.onerror = () => {
        scriptPromise = null;
        reject(new Error('turnstile_load_failed'));
      };
      document.head.appendChild(s);
    });
  }
  return scriptPromise;
}

export const isTurnstileEnabled = SITE_KEY !== '';

/** Resolves a one-time token ('' when Turnstile is not configured). */
export async function getTurnstileToken(timeoutMs = 15_000): Promise<string> {
  if (!SITE_KEY) return '';
  const api = await loadScript();
  return new Promise<string>((resolve, reject) => {
    const host = document.createElement('div');
    host.style.cssText = 'position:fixed;bottom:16px;right:16px;z-index:2147483647';
    document.body.appendChild(host);
    let widgetId = '';
    const cleanup = () => {
      window.clearTimeout(timer);
      try {
        if (widgetId) api.remove(widgetId);
      } catch {
        /* widget already gone */
      }
      host.remove();
    };
    const timer = window.setTimeout(() => {
      cleanup();
      reject(new Error('turnstile_timeout'));
    }, timeoutMs);
    widgetId = api.render(host, {
      sitekey: SITE_KEY,
      execution: 'execute',
      appearance: 'interaction-only',
      callback: (token: string) => {
        cleanup();
        resolve(token);
      },
      'error-callback': () => {
        cleanup();
        reject(new Error('turnstile_error'));
      },
    });
    api.execute(widgetId);
  });
}

const PROTECTED_PATHS = ['/api/v1/bookings', '/api/v1/inquiries', '/api/v1/testimonials/submit'];

export function isTurnstileProtected(url: string, method: string): boolean {
  if (method !== 'POST' || !SITE_KEY) return false;
  const path = url.split('?')[0].replace(/\/+$/, '');
  return PROTECTED_PATHS.includes(path);
}
