import { getTurnstileToken, isTurnstileProtected } from './turnstile';
export class ApiError extends Error {
  status: number;
  code?: string;
  constructor(status: number, message: string, code?: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export interface ApiRequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  timeoutMs?: number;
  credentials?: RequestCredentials;
  cache?: RequestCache;
  bypassCache?: boolean;
}

const API_BASE_URL = String(import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');

export function resolveApiUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) return path;
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${API_BASE_URL}${normalized}`;
}

export function resolveMediaUrl(path: string | null | undefined): string {
  if (!path) return '';
  if (/^(https?:|data:|blob:)/i.test(path)) return path;
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${API_BASE_URL}${normalized}`;
}

const DEFAULT_AVATAR_SVG =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='32' fill='%23E6F7F7'/%3E%3Ccircle cx='32' cy='25' r='11' fill='%2302B0AF'/%3E%3Cpath d='M14 54c2.8-9.5 10.1-15 18-15s15.2 5.5 18 15' fill='%2302B0AF'/%3E%3C/svg%3E";

export const DEFAULT_MEDIA_URLS = {
  logo: resolveMediaUrl('/images/site_settings/kinezo-logo.webp'),
  heroDoctor: resolveMediaUrl('/images/hero/hero-doctor.webp'),
  heroClinic: resolveMediaUrl('/images/hero/hero-clinic.webp'),
  diagnostic: resolveMediaUrl('/images/diagnostic/diagnostic.webp'),
  specialist: resolveMediaUrl('/images/hero/hero-doctor.webp'),
  aboutClinic: resolveMediaUrl('/images/about/about-clinic.webp'),
  aboutConsult: resolveMediaUrl('/images/about/about-consult.webp'),
  services: {
    kinesitherapy: resolveMediaUrl('/images/clinic_services/kinesitherapy.webp'),
    rehabilitation: resolveMediaUrl('/images/clinic_services/rehabilitation.webp'),
    massage: resolveMediaUrl('/images/clinic_services/therapeutic-massage.webp'),
    posture: resolveMediaUrl('/images/clinic_services/posture-correction.webp'),
  },
  consultations: {
    consult1: resolveMediaUrl('/images/consultations/consult-1.webp'),
    consult2: resolveMediaUrl('/images/consultations/consult-2.webp'),
    consult3: resolveMediaUrl('/images/consultations/consult-3.webp'),
    consult4: resolveMediaUrl('/images/consultations/consult-4.webp'),
    consult5: resolveMediaUrl('/images/consultations/consult-5.webp'),
    consult6: resolveMediaUrl('/images/consultations/consult-6.webp'),
  },
  testimonials: {
    patient1: DEFAULT_AVATAR_SVG,
    patient2: DEFAULT_AVATAR_SVG,
    patient3: DEFAULT_AVATAR_SVG,
  },
} as const;

let cachedCsrfToken: string | null = null;

function readCsrfCookie(): string | null {
  if (typeof document === 'undefined') return null;
  const match = document.cookie
    .split(';')
    .map((p) => p.trim())
    .find((p) => p.startsWith('_csrf='));
  if (!match) return null;
  try {
    return decodeURIComponent(match.slice('_csrf='.length));
  } catch {
    return match.slice('_csrf='.length);
  }
}

async function ensureCsrfToken(): Promise<string | null> {
  const fromCookie = readCsrfCookie();
  if (fromCookie) {
    cachedCsrfToken = fromCookie;
    return fromCookie;
  }
  if (cachedCsrfToken) return cachedCsrfToken;

  try {
    const res = await fetch(resolveApiUrl('/api/v1/user/csrf-token'), {
      method: 'GET',
      credentials: 'include',
      cache: 'no-store',
      headers: { Accept: 'application/json' },
    });
    const data = (await res.json().catch(() => null)) as { csrfToken?: string } | null;
    if (data?.csrfToken) {
      cachedCsrfToken = data.csrfToken;
      return data.csrfToken;
    }
  } catch {
    // ignore
  }
  return readCsrfCookie();
}

const MUTATING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);
const GET_CACHE_TTL_MS = 10_000;
const NON_CACHEABLE_PREFIXES = ['/api/v1/user/session', '/api/v1/user/csrf-token'];

const inFlightGets = new Map<string, Promise<unknown>>();
const getResponseCache = new Map<string, { data: unknown; expiresAt: number }>();

export function invalidateApiCache(prefix?: string): void {
  if (!prefix) {
    getResponseCache.clear();
    return;
  }
  for (const key of getResponseCache.keys()) {
    if (key.includes(prefix)) {
      getResponseCache.delete(key);
    }
  }
}

function isCacheableGet(url: string, method: string, bypassCache: boolean): boolean {
  if (method !== 'GET' || bypassCache) return false;
  return !NON_CACHEABLE_PREFIXES.some((prefix) => url.startsWith(prefix));
}

export async function apiRequest<T>(
  url: string,
  options: ApiRequestOptions = {},
  _retriedCsrf = false
): Promise<T> {
  const {
    method = 'GET',
    body: rawBody,
    timeoutMs = 12_000,
    credentials = 'include',
    cache = 'no-store',
    bypassCache = false,
  } = options;

  if (MUTATING_METHODS.has(method)) {
    invalidateApiCache();
  }

  // Public forms carry a one-time Turnstile token when it is configured.
  const body =
    isTurnstileProtected(url, method) && rawBody && typeof rawBody === 'object'
      ? { ...(rawBody as Record<string, unknown>), turnstileToken: await getTurnstileToken() }
      : rawBody;

  const resolvedUrl = resolveApiUrl(url);
  const canCoalesce = isCacheableGet(url, method, bypassCache);

  if (canCoalesce) {
    const cached = getResponseCache.get(resolvedUrl);
    if (cached && cached.expiresAt > Date.now()) {
      return cached.data as T;
    }
    const existing = inFlightGets.get(resolvedUrl);
    if (existing) {
      return existing as Promise<T>;
    }
  }

  const execute = async (): Promise<T> => {
    const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;
    const headers: Record<string, string> = {
      Accept: 'application/json',
    };
    if (body !== undefined && !isFormData) {
      headers['Content-Type'] = 'application/json';
    }
    if (MUTATING_METHODS.has(method)) {
      const csrf = await ensureCsrfToken();
      if (csrf) {
        headers['X-CSRF-Token'] = csrf;
      }
    }

    const res = await fetch(resolvedUrl, {
      method,
      credentials,
      cache,
      headers,
      body: body === undefined ? undefined : isFormData ? body : JSON.stringify(body),
      signal: AbortSignal.timeout(timeoutMs),
    });

    const data = (await res.json().catch(() => null)) as Record<string, unknown> | null;

    if (
      res.status === 403 &&
      !_retriedCsrf &&
      MUTATING_METHODS.has(method) &&
      typeof data?.code === 'string' &&
      data.code.startsWith('CSRF')
    ) {
      cachedCsrfToken = typeof data.csrfToken === 'string' ? data.csrfToken : null;
      return apiRequest<T>(url, options, true);
    }

    if (!res.ok) {
      const msg =
        (data && typeof data.message === 'string' && data.message) ||
        (data && typeof data.error === 'string' && data.error) ||
        `HTTP ${res.status}`;
      const code = data && typeof data.code === 'string' ? data.code : undefined;
      throw new ApiError(res.status, msg, code);
    }

    const result = (data ?? {}) as T;
    if (canCoalesce) {
      getResponseCache.set(resolvedUrl, {
        data: result,
        expiresAt: Date.now() + GET_CACHE_TTL_MS,
      });
    }
    return result;
  };

  if (!canCoalesce) {
    return execute();
  }

  const promise = execute().finally(() => {
    if (inFlightGets.get(resolvedUrl) === promise) {
      inFlightGets.delete(resolvedUrl);
    }
  });
  inFlightGets.set(resolvedUrl, promise);
  return promise;
}
