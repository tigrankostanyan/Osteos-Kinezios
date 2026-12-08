import { useEffect, useState, type FormEvent } from 'react';
import '@/styles/admin.css';
import { useNavigate } from '@tanstack/react-router';
import {
  ArrowLeft,
  Clock,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { LogoMark } from '@/components/layout/LogoMark';
import { usePublicBrand } from '@/features/admin/auth/usePublicBrand';
import { useNotification } from '@/context/NotificationContext';
import { completeAdminPasswordReset, verifyAdminResetToken } from '@/lib/authApi';

interface AdminResetPasswordPageProps {
  token: string;
}

function formatRemaining(ms: number): string {
  const totalSec = Math.max(0, Math.ceil(ms / 1000));
  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  return `${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}

export function AdminResetPasswordPage({ token }: AdminResetPasswordPageProps) {
  const navigate = useNavigate();
  const notify = useNotification();
  const { logo, brandName } = usePublicBrand();

  const [status, setStatus] = useState<'loading' | 'valid' | 'invalid'>('loading');
  const [invalidMessage, setInvalidMessage] = useState(
    'Վերականգնման հղումն անվավեր է կամ 5 րոպե ժամանակը լրացել է։',
  );
  const [expiresAtMs, setExpiresAtMs] = useState<number | null>(null);
  const [remainingMs, setRemainingMs] = useState<number>(0);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [mfaRequired, setMfaRequired] = useState(false);
  const [totpCode, setTotpCode] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    setStatus('loading');

    verifyAdminResetToken(token).then((res) => {
      if (!active) return;
      if (!res.valid || !res.expiresAt) {
        setInvalidMessage(
          res.message || 'Վերականգնման հղումն անվավեր է կամ 5 րոպե ժամանակը լրացել է։',
        );
        setStatus('invalid');
        return;
      }

      const expMs = new Date(res.expiresAt).getTime();
      if (!Number.isFinite(expMs) || expMs <= Date.now()) {
        setInvalidMessage('Վերականգնման հղման 5 րոպե ժամանակը լրացել է։');
        setStatus('invalid');
        return;
      }

      setEmail(res.email || '');
      setMfaRequired(Boolean(res.mfaRequired));
      setExpiresAtMs(expMs);
      setRemainingMs(expMs - Date.now());
      setStatus('valid');
    });

    return () => {
      active = false;
    };
  }, [token]);

  useEffect(() => {
    if (status !== 'valid' || !expiresAtMs) return;
    const interval = window.setInterval(() => {
      const left = expiresAtMs - Date.now();
      if (left <= 0) {
        window.clearInterval(interval);
        setRemainingMs(0);
        setInvalidMessage('Վերականգնման 5 րոպե ժամանակը լրացավ։ Խնդրում ենք նոր հղում ուղարկել։');
        setStatus('invalid');
        notify.warning('Վերականգնման հղման 5 րոպե ժամանակը լրացավ');
      } else {
        setRemainingMs(left);
      }
    }, 1000);

    return () => window.clearInterval(interval);
  }, [status, expiresAtMs, notify]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail)) {
      notify.warning('Խնդրում ենք մուտքագրել վավեր էլ․ հասցե');
      return;
    }
    if (password.length < 10) {
      notify.warning('Նոր գաղտնաբառը պետք է ունենա առնվազն 10 նիշ');
      return;
    }
    if (mfaRequired && !/^\d{6}$/.test(totpCode.trim())) {
      notify.warning('Մուտքագրեք Google Authenticator-ի 6-նիշանոց կոդը');
      return;
    }
    if (password !== confirmPassword) {
      notify.warning('Գաղտնաբառերը չեն համընկնում');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await completeAdminPasswordReset({
        token,
        email: cleanEmail,
        password,
        confirmPassword,
        totpCode: mfaRequired ? totpCode : undefined,
      });

      if (res.status === 'ERROR') {
        notify.error(res.message, { forceHy: true });
        if (res.message.includes('ժամանակը լրացել') || res.message.includes('անվավեր')) {
          setInvalidMessage(res.message);
          setStatus('invalid');
        }
        return;
      }

      notify.success(res.message);
      await navigate({ to: '/admin' });
    } catch (err) {
      notify.error(err, {
        fallback: 'Չհաջողվեց թարմացնել մուտքի տվյալները։ Փորձեք կրկին։',
        forceHy: true,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#F5F8FA] flex flex-col justify-center items-center px-4 py-10 relative overflow-hidden">
      <div className="pointer-events-none absolute -top-28 -left-28 h-80 w-80 rounded-full bg-[#02B0AF]/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-28 -right-28 h-80 w-80 rounded-full bg-[#008587]/10 blur-3xl" />

      <div className="w-full max-w-[440px] relative z-10">
        <div className="mb-5 flex items-center justify-between">
          <button
            type="button"
            onClick={() => navigate({ to: '/admin' })}
            className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-[#02B0AF] transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Վերադառնալ մուտք</span>
          </button>

          {status === 'valid' ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-200/80 px-3 py-1 text-[11px] font-extrabold text-amber-700 tabular-nums">
              <Clock className="h-3.5 w-3.5 text-amber-600" />
              <span>Մնացել է {formatRemaining(remainingMs)}</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 border border-teal-200/70 px-3 py-1 text-[11px] font-bold text-[#008587]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#02B0AF]" />
              <span>Անվտանգ վերականգնում</span>
            </span>
          )}
        </div>

        <div className="rounded-[28px] bg-white p-6 xs:p-8 border border-slate-200/80 shadow-[0_18px_45px_-12px_rgba(12,35,44,0.08)]">
          <div className="flex flex-col items-center text-center mb-6">
            <div className="flex items-center gap-2.5 mb-3">
              {logo && <LogoMark src={logo} alt={brandName || 'Logo'} className="h-10 w-10 shrink-0" />}
              {brandName && (
                <span className="text-2xl font-black tracking-tight leading-none text-[#112327]">
                  {brandName}
                </span>
              )}
            </div>

            <h1 className="text-xl sm:text-[22px] font-black text-[#112327] tracking-tight">
              {status === 'invalid'
                ? 'Հղումը ժամկետանց է'
                : 'Նոր Լոգին և Գաղտնաբառ'}
            </h1>
            <p className="mt-1.5 text-xs sm:text-[13px] font-medium text-slate-500">
              {status === 'loading'
                ? 'Ստուգվում է վերականգնման հղումը...'
                : status === 'invalid'
                  ? invalidMessage
                  : 'Մուտքագրեք ադմինիստրատորի նոր էլ․ փոստը և նոր գաղտնաբառը'}
            </p>
          </div>

          {status === 'loading' && (
            <div className="flex flex-col items-center justify-center py-8 gap-3">
              <Loader2 className="h-7 w-7 animate-spin text-[#02B0AF]" />
              <span className="text-xs font-bold text-slate-500">
                Ստուգվում է անվտանգության կոդը...
              </span>
            </div>
          )}

          {status === 'invalid' && (
            <div className="space-y-4">
              <div className="flex flex-col items-center text-center rounded-2xl bg-rose-50/70 border border-rose-200/70 p-5">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-100 text-rose-600 mb-3">
                  <ShieldAlert className="h-6 w-6" />
                </div>
                <p className="text-xs font-semibold text-rose-800 leading-relaxed">
                  Այս էջը հասանելի է միայն վավեր վերականգնման հղումով՝ 5 րոպեի ընթացքում։
                </p>
              </div>

              <button
                type="button"
                onClick={() => navigate({ to: '/admin' })}
                className="w-full rounded-full bg-gradient-to-r from-[#019897] via-[#02B0AF] to-[#00c5c3] py-3.5 text-xs sm:text-sm font-extrabold text-white shadow-[0_6px_20px_rgba(2,176,175,0.32)] hover:brightness-105 transition-all cursor-pointer"
              >
                Վերադառնալ մուտքի էջ
              </button>
            </div>
          )}

          {status === 'valid' && (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-extrabold text-[#112327] mb-1.5">
                  Նոր էլ․ փոստ (Լոգին)
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@kinezo.am"
                    className="h-11 w-full rounded-xl border border-slate-200 bg-[#F8FAFC] pl-10 pr-4 text-xs sm:text-sm font-semibold text-[#112327] placeholder:text-slate-400 outline-none focus:bg-white focus:border-[#02B0AF] focus:ring-2 focus:ring-[#02B0AF]/15 transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-[#112327] mb-1.5">
                  Նոր գաղտնաբառ
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={10}
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Առնվազն 8 նիշ"
                    className="h-11 w-full rounded-xl border border-slate-200 bg-[#F8FAFC] pl-10 pr-10 text-xs sm:text-sm font-semibold text-[#112327] placeholder:text-slate-400 outline-none focus:bg-white focus:border-[#02B0AF] focus:ring-2 focus:ring-[#02B0AF]/15 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Թաքցնել գաղտնաբառը' : 'Ցուցադրել գաղտնաբառը'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-[#112327] mb-1.5">
                  Կրկնել նոր գաղտնաբառը
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    type={showConfirm ? 'text' : 'password'}
                    required
                    minLength={10}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className="h-11 w-full rounded-xl border border-slate-200 bg-[#F8FAFC] pl-10 pr-10 text-xs sm:text-sm font-semibold text-[#112327] placeholder:text-slate-400 outline-none focus:bg-white focus:border-[#02B0AF] focus:ring-2 focus:ring-[#02B0AF]/15 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm((prev) => !prev)}
                    aria-label={showConfirm ? 'Թաքցնել գաղտնաբառը' : 'Ցուցադրել գաղտնաբառը'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {mfaRequired && (
                <div>
                  <label className="block text-xs font-extrabold text-[#112327] mb-1.5">
                    Google Authenticator կոդ
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    pattern="\d{6}"
                    maxLength={6}
                    required
                    autoComplete="one-time-code"
                    value={totpCode}
                    onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, ''))}
                    placeholder="123456"
                    className="h-11 w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-4 text-center tracking-[0.4em] text-sm font-semibold text-[#112327] outline-none focus:bg-white focus:border-[#02B0AF] focus:ring-2 focus:ring-[#02B0AF]/15 transition-all"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full rounded-full bg-gradient-to-r from-[#019897] via-[#02B0AF] to-[#00c5c3] py-3.5 text-xs sm:text-sm font-extrabold text-white shadow-[0_6px_20px_rgba(2,176,175,0.32)] hover:brightness-105 disabled:opacity-60 transition-all cursor-pointer"
              >
                {isSubmitting ? 'Պահպանվում է...' : 'Պահպանել նոր տվյալները'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
