import { useState, type FormEvent } from 'react';
import '@/styles/admin.css';
import { useNavigate } from '@tanstack/react-router';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import { LogoMark } from '@/components/layout/LogoMark';
import { useNotification } from '@/context/NotificationContext';
import { loginAdmin, verifyLogin2FA, type PublicAdminUser } from '@/lib/authApi';

interface AdminLoginPageProps {
  onAuthenticated?: (user: PublicAdminUser) => void;
}

export function AdminLoginPage({ onAuthenticated }: AdminLoginPageProps) {
  const navigate = useNavigate();
  const notify = useNotification();

  const [step, setStep] = useState<'credentials' | '2fa'>('credentials');
  const [mfaToken, setMfaToken] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [totpCode, setTotpCode] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleCredentialsSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const result = await loginAdmin({ email, password });

      if (result.status === 'ERROR') {
        notify.error(result.message, {
          fallback: 'Սխալ էլ․ փոստ կամ գաղտնաբառ',
          forceHy: true,
        });
      } else if (result.status === 'REQUIRES_2FA') {
        setMfaToken(result.mfaToken);
        setTotpCode('');
        setStep('2fa');
        notify.info(result.message);
      } else if (result.status === 'SUCCESS') {
        notify.success('Մուտքը հաջողությամբ կատարվեց');
        if (onAuthenticated) {
          onAuthenticated(result.user);
        } else {
          await navigate({ to: '/admin' });
        }
      }
    } catch (err) {
      notify.error(err, {
        fallback: 'Սերվերի սխալ։ Փորձեք մի փոքր ուշ։',
        forceHy: true,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handle2FASubmit = async (e: FormEvent) => {
    e.preventDefault();

    const cleanCode = totpCode.replace(/\D/g, '');
    if (cleanCode.length !== 6) {
      notify.warning('Խնդրում ենք մուտքագրել Google Authenticator-ի 6-նիշանոց կոդը');
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await verifyLogin2FA({ mfaToken, totpCode: cleanCode });

      if (result.status === 'ERROR') {
        notify.error(result.message, {
          fallback: 'Սխալ 6-նիշանոց կոդ',
          forceHy: true,
        });
      } else if (result.status === 'SUCCESS') {
        notify.success('Մուտքը հաջողությամբ հաստատվեց');
        if (onAuthenticated) {
          onAuthenticated(result.user);
        } else {
          await navigate({ to: '/admin' });
        }
      }
    } catch (err) {
      notify.error(err, {
        fallback: '2FA ստուգման սխալ։ Փորձեք կրկին։',
        forceHy: true,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#F5F8FA] flex flex-col justify-center items-center px-4 py-10 relative overflow-hidden">
      {/* Background decorative blurs */}
      <div className="pointer-events-none absolute -top-28 -left-28 h-80 w-80 rounded-full bg-[#02B0AF]/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-28 -right-28 h-80 w-80 rounded-full bg-[#008587]/10 blur-3xl" />

      <div className="w-full max-w-[440px] relative z-10">
        {/* Back to public website button */}
        <div className="mb-5 flex items-center justify-between">
          <button
            type="button"
            onClick={() => navigate({ to: '/' })}
            className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-[#02B0AF] transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Վերադառնալ կայք</span>
          </button>

          <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 border border-teal-200/70 px-3 py-1 text-[11px] font-bold text-[#008587]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#02B0AF]" />
            <span>HTTP-Only JWT & TOTP 2FA</span>
          </span>
        </div>

        <div className="rounded-[28px] bg-white p-6 xs:p-8 border border-slate-200/80 shadow-[0_18px_45px_-12px_rgba(12,35,44,0.08)]">
          {/* Header / Brand */}
          <div className="flex flex-col items-center text-center mb-6">
            <div className="flex items-center gap-2.5 mb-3">
              <LogoMark className="h-10 w-10 shrink-0" />
              <span className="text-2xl font-black tracking-tight leading-none">
                <span className="text-[#112327]">kine</span>
                <span className="text-[#02B0AF]">zo</span>
              </span>
            </div>

            <h1 className="text-xl sm:text-[22px] font-black text-[#112327] tracking-tight">
              {step === 'credentials'
                ? 'Մուտք Ադմին Պանել'
                : 'Երկփուլային Վավերացում (2FA)'}
            </h1>
            <p className="mt-1.5 text-xs sm:text-[13px] font-medium text-slate-500">
              {step === 'credentials'
                ? 'Մուտքագրեք ադմինիստրատորի էլ․ փոստը և գաղտնաբառը'
                : 'Բացեք Google Authenticator հավելվածը և մուտքագրեք 6-նիշանոց կոդը'}
            </p>
          </div>

          <AnimatePresence mode="wait">
            {step === 'credentials' ? (
              <motion.form
                key="step-credentials"
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                transition={{ duration: 0.2 }}
                onSubmit={handleCredentialsSubmit}
                className="space-y-4"
              >
                <div>
                  <label className="block text-xs font-extrabold text-[#112327] mb-1.5">
                    Էլ․ փոստ (Email)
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
                    Գաղտնաբառ
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="h-11 w-full rounded-xl border border-slate-200 bg-[#F8FAFC] pl-10 pr-10 text-xs sm:text-sm font-semibold text-[#112327] placeholder:text-slate-400 outline-none focus:bg-white focus:border-[#02B0AF] focus:ring-2 focus:ring-[#02B0AF]/15 transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Թաքցնել գաղտնաբառը' : 'Ցուցադրել գաղտնաբառը'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full rounded-full bg-gradient-to-r from-[#019897] via-[#02B0AF] to-[#00c5c3] py-3.5 text-xs sm:text-sm font-extrabold text-white shadow-[0_6px_20px_rgba(2,176,175,0.32)] hover:brightness-105 disabled:opacity-60 transition-all cursor-pointer"
                >
                  {isSubmitting ? 'Ստուգվում է...' : 'Մուտք գործել'}
                </button>
              </motion.form>
            ) : (
              <motion.form
                key="step-2fa"
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 12 }}
                transition={{ duration: 0.2 }}
                onSubmit={handle2FASubmit}
                className="space-y-4"
              >
                <div className="rounded-2xl bg-teal-50/70 border border-teal-200/70 p-3.5 flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#02B0AF] text-white">
                    <KeyRound className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-extrabold text-[#112327] truncate">
                      {email}
                    </div>
                    <div className="text-[11px] font-medium text-slate-500">
                      Պաշտպանված է Google Authenticator-ով
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-[#112327] mb-1.5">
                    6-նիշանոց Google Authenticator կոդ
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    required
                    autoFocus
                    value={totpCode}
                    onChange={(e) =>
                      setTotpCode(e.target.value.replace(/\D/g, '').slice(0, 6))
                    }
                    placeholder="000000"
                    className="h-12 w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-4 text-center text-lg sm:text-xl font-black tracking-[0.35em] text-[#112327] placeholder:text-slate-300 outline-none focus:bg-white focus:border-[#02B0AF] focus:ring-2 focus:ring-[#02B0AF]/15 transition-all"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting || totpCode.length !== 6}
                  className="w-full rounded-full bg-gradient-to-r from-[#019897] via-[#02B0AF] to-[#00c5c3] py-3.5 text-xs sm:text-sm font-extrabold text-white shadow-[0_6px_20px_rgba(2,176,175,0.32)] hover:brightness-105 disabled:opacity-60 transition-all cursor-pointer"
                >
                  {isSubmitting ? 'Հաստատվում է...' : 'Հաստատել 2FA կոդը'}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setStep('credentials');
                    setTotpCode('');
                  }}
                  className="w-full py-2 text-xs font-bold text-slate-500 hover:text-[#112327] transition-colors cursor-pointer"
                >
                  ← Վերադառնալ գաղտնաբառի մուտքագրմանը
                </button>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

