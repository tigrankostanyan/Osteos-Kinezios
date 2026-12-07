import { apiRequest } from '@/lib/apiClient';
import { getLocalizedErrorMessage } from '@/lib/errorMessages';

export type AdminRole = 'admin' | 'operator';

export interface PublicAdminUser {
  id: number;
  email: string;
  name?: string;
  role: AdminRole;
  isTwoFactorEnabled: boolean;
}

export interface SessionCheckResult {
  authenticated: boolean;
  user: PublicAdminUser | null;
}

export type LoginResult =
  | { status: 'SUCCESS'; user: PublicAdminUser }
  | { status: 'REQUIRES_2FA'; mfaToken: string; email: string; message: string }
  | { status: 'ERROR'; message: string };

export interface Setup2FAResult {
  status: 'SUCCESS' | 'ERROR';
  qrCodeDataUrl?: string;
  manualKey?: string;
  message?: string;
}

export interface Verify2FASetupResult {
  status: 'SUCCESS' | 'ERROR';
  message: string;
  user?: PublicAdminUser;
  recoveryCodes?: string[];
}

function mapServerUser(raw: Record<string, unknown> | null | undefined): PublicAdminUser | null {
  if (!raw || typeof raw !== 'object' || !raw.id || !raw.email) return null;
  return {
    id: Number(raw.id),
    email: String(raw.email),
    name: typeof raw.name === 'string' ? raw.name : undefined,
    role: raw.role === 'operator' ? 'operator' : 'admin',
    isTwoFactorEnabled: Boolean(raw.mfaEnabledAt || raw.isTwoFactorEnabled),
  };
}

export async function verifyAdminSession(): Promise<SessionCheckResult> {
  try {
    const res = await apiRequest<{ authenticated?: boolean; user?: Record<string, unknown> | null }>(
      '/api/v1/user/session',
      { method: 'GET' }
    );
    const user = mapServerUser(res.user);
    return {
      authenticated: Boolean(user),
      user,
    };
  } catch {
    return { authenticated: false, user: null };
  }
}

export async function loginAdmin(input: { email: string; password: string }): Promise<LoginResult> {
  try {
    const res = await apiRequest<{
      status?: string;
      mfaToken?: string;
      user?: Record<string, unknown>;
    }>('/api/v1/user/signIn', {
      method: 'POST',
      body: { email: input.email.trim().toLowerCase(), password: input.password },
    });

    if (res.status === 'mfa_required' && res.mfaToken) {
      return {
        status: 'REQUIRES_2FA',
        mfaToken: res.mfaToken,
        email: input.email.trim().toLowerCase(),
        message: 'Մուտքագրեք Google Authenticator հավելվածի 6-նիշանոց կոդը',
      };
    }

    const user = mapServerUser(res.user);
    if (user) {
      return { status: 'SUCCESS', user };
    }
    return { status: 'ERROR', message: 'Սխալ էլ․ փոստ կամ գաղտնաբառ' };
  } catch (err) {
    return {
      status: 'ERROR',
      message: getLocalizedErrorMessage(err, 'Մուտքի սխալ։ Փորձեք կրկին։', { forceHy: true }),
    };
  }
}

export async function verifyLogin2FA(input: {
  mfaToken: string;
  totpCode: string;
}): Promise<LoginResult> {
  try {
    const res = await apiRequest<{ user?: Record<string, unknown> }>('/api/v1/auth/mfa/challenge', {
      method: 'POST',
      body: { mfaToken: input.mfaToken, code: input.totpCode.trim() },
    });
    const user = mapServerUser(res.user);
    if (user) {
      return { status: 'SUCCESS', user };
    }
    return { status: 'ERROR', message: 'Սխալ 6-նիշանոց կոդ' };
  } catch (err) {
    return {
      status: 'ERROR',
      message: getLocalizedErrorMessage(err, '2FA հաստատման սխալ', { forceHy: true }),
    };
  }
}

export async function logoutAdmin(): Promise<{ success: boolean }> {
  try {
    await apiRequest('/api/v1/user/logout', { method: 'POST' });
  } catch {
    // ignore
  }
  return { success: true };
}

export async function initiate2FASetup(): Promise<Setup2FAResult> {
  try {
    const res = await apiRequest<{ qrCodeDataUrl?: string; secret?: string }>(
      '/api/v1/user/mfa/enroll',
      { method: 'POST' }
    );
    return {
      status: 'SUCCESS',
      qrCodeDataUrl: res.qrCodeDataUrl,
      manualKey: res.secret,
    };
  } catch (err) {
    return {
      status: 'ERROR',
      message: getLocalizedErrorMessage(err, '2FA կարգավորման սխալ', { forceHy: true }),
    };
  }
}

export async function confirm2FASetup(input: { totpCode: string }): Promise<Verify2FASetupResult> {
  try {
    const res = await apiRequest<{ enabled?: boolean; recoveryCodes?: string[] }>(
      '/api/v1/user/mfa/verify',
      {
        method: 'POST',
        body: { code: input.totpCode.trim() },
      }
    );
    const session = await verifyAdminSession();
    return {
      status: 'SUCCESS',
      message: 'Երկփուլային անվտանգությունը (Google 2FA) հաջողությամբ ակտիվացվեց։',
      user: session.user ?? undefined,
      recoveryCodes: res.recoveryCodes,
    };
  } catch (err) {
    return {
      status: 'ERROR',
      message: getLocalizedErrorMessage(err, 'Մուտքագրված 6-նիշանոց կոդը սխալ է', { forceHy: true }),
    };
  }
}

export async function disable2FA(input: {
  password: string;
  totpCode: string;
}): Promise<Verify2FASetupResult> {
  try {
    await apiRequest('/api/v1/user/mfa/disable', {
      method: 'POST',
      body: { password: input.password, code: input.totpCode.trim() },
    });
    const session = await verifyAdminSession();
    return {
      status: 'SUCCESS',
      message: 'Երկփուլային անվտանգությունը (2FA) անջատվեց։',
      user: session.user ?? undefined,
    };
  } catch (err) {
    return {
      status: 'ERROR',
      message: getLocalizedErrorMessage(err, 'Չհաջողվեց անջատել 2FA-ն', { forceHy: true }),
    };
  }
}

export interface RequestResetResult {
  status: 'SUCCESS' | 'ERROR';
  message: string;
  expiresAt?: string;
}

export interface VerifyResetTokenResult {
  valid: boolean;
  email?: string;
  expiresAt?: string;
  mfaRequired?: boolean;
  message?: string;
}

export async function requestAdminPasswordReset(email: string): Promise<RequestResetResult> {
  try {
    const res = await apiRequest<{
      message?: string;
      expiresAt?: string;
    }>('/api/v1/user/forgot-password', {
      method: 'POST',
      body: { email: email.trim().toLowerCase() },
    });
    return {
      status: 'SUCCESS',
      message:
        res.message || 'Վերականգնման հղումն ուղարկվել է Ձեր էլ․ փոստին։ Հղումը վավեր է 5 րոպե։',
      expiresAt: res.expiresAt,
    };
  } catch (err) {
    return {
      status: 'ERROR',
      message: getLocalizedErrorMessage(
        err,
        'Չհաջողվեց ուղարկել վերականգնման հղումը։ Փորձեք կրկին։',
        { forceHy: true },
      ),
    };
  }
}

export async function verifyAdminResetToken(token: string): Promise<VerifyResetTokenResult> {
  try {
    const res = await apiRequest<{
      valid?: boolean;
      email?: string;
      expiresAt?: string;
      mfaRequired?: boolean;
    }>(`/api/v1/user/reset-password/${encodeURIComponent(token)}`, {
      method: 'GET',
      bypassCache: true,
    });
    return {
      valid: Boolean(res.valid),
      email: res.email,
      expiresAt: res.expiresAt,
      mfaRequired: Boolean(res.mfaRequired),
    };
  } catch (err) {
    return {
      valid: false,
      message: getLocalizedErrorMessage(
        err,
        'Վերականգնման հղումն անվավեր է կամ 5 րոպե ժամանակը լրացել է։',
        { forceHy: true },
      ),
    };
  }
}

export async function completeAdminPasswordReset(input: {
  token: string;
  email: string;
  password: string;
  confirmPassword: string;
  totpCode?: string;
}): Promise<{ status: 'SUCCESS' | 'ERROR'; message: string }> {
  try {
    const res = await apiRequest<{ message?: string }>(
      `/api/v1/user/reset-password/${encodeURIComponent(input.token)}`,
      {
        method: 'POST',
        body: {
          email: input.email.trim().toLowerCase(),
          password: input.password,
          confirmPassword: input.confirmPassword,
          ...(input.totpCode ? { totpCode: input.totpCode.trim() } : {}),
        },
      },
    );
    return {
      status: 'SUCCESS',
      message:
        res.message ||
        'Նոր լոգինն ու գաղտնաբառը հաջողությամբ պահպանվեցին։ Կարող եք մուտք գործել։',
    };
  } catch (err) {
    return {
      status: 'ERROR',
      message: getLocalizedErrorMessage(
        err,
        'Չհաջողվեց թարմացնել մուտքի տվյալները։ Փորձեք կրկին։',
        { forceHy: true },
      ),
    };
  }
}
