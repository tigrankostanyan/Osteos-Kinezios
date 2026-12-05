import { useState, type FormEvent } from 'react';
import { QrCode, ShieldAlert, ShieldCheck, Smartphone } from 'lucide-react';
import { useAdminAuth } from '@/features/admin/auth/AdminAuthContext';
import { AdminBadge } from '@/features/admin/components/ui/AdminBadge';
import { useAdminStore } from '@/features/admin/context/AdminStoreContext';
import { confirm2FASetup, disable2FA, initiate2FASetup } from '@/lib/authApi';
import { TwoFactorDisableModal } from './TwoFactorDisableModal';
import { TwoFactorSetupModal } from './TwoFactorSetupModal';

export function TwoFactorSetupCard() {
  const { adminUser, setAdminUser } = useAdminAuth();
  const { showToast } = useAdminStore();

  const [setupModalOpen, setSetupModalOpen] = useState(false);
  const [disableModalOpen, setDisableModalOpen] = useState(false);

  const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string | null>(null);
  const [manualKey, setManualKey] = useState<string | null>(null);
  const [verificationCode, setVerificationCode] = useState('');
  const [disablePassword, setDisablePassword] = useState('');
  const [disableCode, setDisableCode] = useState('');

  const [isLoadingSetup, setIsLoadingSetup] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [copiedSecret, setCopiedSecret] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const isEnabled = Boolean(adminUser?.isTwoFactorEnabled);

  const handleStart2FASetup = async () => {
    setErrorMessage(null);
    setVerificationCode('');
    setIsLoadingSetup(true);

    try {
      const res = await initiate2FASetup();
      if (res.status === 'ERROR' || !res.qrCodeDataUrl) {
        showToast('error', res.message || 'Չհաջողվեց գեներացնել 2FA QR կոդը');
        return;
      }

      setQrCodeDataUrl(res.qrCodeDataUrl);
      setManualKey(res.manualKey || null);
      setSetupModalOpen(true);
    } catch (err) {
      showToast(
        'error',
        err instanceof Error ? err.message : 'Սերվերի սխալ՝ QR կոդի գեներացման ժամանակ',
      );
    } finally {
      setIsLoadingSetup(false);
    }
  };

  const handleConfirm2FA = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const cleanCode = verificationCode.replace(/\D/g, '');
    if (cleanCode.length !== 6) {
      setErrorMessage('Մուտքագրեք Google Authenticator-ի 6-նիշանոց կոդը');
      return;
    }

    setIsVerifying(true);
    try {
      const res = await confirm2FASetup({ totpCode: cleanCode });
      if (res.status === 'ERROR') {
        setErrorMessage(res.message);
        return;
      }

      if (res.user) {
        setAdminUser(res.user);
      }
      showToast('success', res.message);
      setSetupModalOpen(false);
      setQrCodeDataUrl(null);
      setManualKey(null);
      setVerificationCode('');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Սխալ՝ 2FA հաստատման ժամանակ');
    } finally {
      setIsVerifying(false);
    }
  };

  const handleDisable2FA = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!disablePassword) {
      setErrorMessage('Մուտքագրեք Ձեր ընթացիկ գաղտնաբառը');
      return;
    }

    const cleanCode = disableCode.replace(/\D/g, '');
    if (cleanCode.length !== 6) {
      setErrorMessage('Մուտքագրեք Google Authenticator-ի 6-նիշանոց կոդը');
      return;
    }

    setIsVerifying(true);
    try {
      const res = await disable2FA({ password: disablePassword, totpCode: cleanCode });
      if (res.status === 'ERROR') {
        setErrorMessage(res.message);
        return;
      }

      if (res.user) {
        setAdminUser(res.user);
      }
      showToast('success', res.message);
      setDisableModalOpen(false);
      setDisablePassword('');
      setDisableCode('');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Սխալ՝ 2FA անջատման ժամանակ');
    } finally {
      setIsVerifying(false);
    }
  };

  const handleCopySecret = async () => {
    if (!manualKey) return;
    try {
      await navigator.clipboard.writeText(manualKey);
      setCopiedSecret(true);
      setTimeout(() => setCopiedSecret(false), 2000);
    } catch {
      // Ignore clipboard error
    }
  };

  return (
    <>
      <div className="rounded-[24px] bg-white p-5 sm:p-6 border border-slate-200/75 shadow-[0_4px_20px_rgba(12,35,44,0.03)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3.5 min-w-0">
            <div
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl shadow-2xs ${
                isEnabled ? 'bg-emerald-50 text-emerald-600' : 'bg-teal-50/90 text-[#02B0AF]'
              }`}
            >
              {isEnabled ? (
                <ShieldCheck className="h-6 w-6 stroke-[2]" />
              ) : (
                <QrCode className="h-6 w-6 stroke-[2]" />
              )}
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-base sm:text-[17px] font-black text-[#112327] tracking-tight">
                  Երկփուլային անվտանգություն (Google Authenticator / 2FA)
                </h3>
                <AdminBadge
                  label={isEnabled ? '2FA Ակտիվ է' : '2FA Անջատված է'}
                  tone={isEnabled ? 'emerald' : 'amber'}
                />
              </div>
              <p className="mt-1 text-xs font-medium text-slate-500 leading-relaxed">
                Ադմին պրոֆիլ՝{' '}
                <span className="font-bold text-[#112327]">
                  {adminUser?.email || 'admin@kinezo.am'}
                </span>{' '}
                • Պաշտպանեք ադմին պանելը TOTP 6-նիշանոց մեկանգամյա կոդերով։
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {!isEnabled ? (
              <button
                type="button"
                onClick={handleStart2FASetup}
                disabled={isLoadingSetup}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#019897] via-[#02B0AF] to-[#00c5c3] px-5 py-2.5 text-xs sm:text-sm font-extrabold text-white shadow-[0_6px_18px_rgba(2,176,175,0.28)] hover:brightness-105 disabled:opacity-60 transition-all cursor-pointer"
              >
                <Smartphone className="h-4 w-4" />
                <span>{isLoadingSetup ? 'Գեներացվում է...' : 'Միացնել 2FA-ն'}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setErrorMessage(null);
                  setDisablePassword('');
                  setDisableCode('');
                  setDisableModalOpen(true);
                }}
                className="inline-flex items-center justify-center gap-1.5 rounded-full border border-rose-200 bg-rose-50/70 px-4 py-2.5 text-xs font-extrabold text-rose-600 hover:bg-rose-100/80 transition-colors cursor-pointer"
              >
                <ShieldAlert className="h-4 w-4" />
                <span>Անջատել 2FA-ն</span>
              </button>
            )}
          </div>
        </div>
      </div>

      <TwoFactorSetupModal
        open={setupModalOpen}
        qrCodeDataUrl={qrCodeDataUrl}
        manualKey={manualKey}
        verificationCode={verificationCode}
        copiedSecret={copiedSecret}
        isVerifying={isVerifying}
        errorMessage={errorMessage}
        onVerificationCodeChange={setVerificationCode}
        onCopySecret={handleCopySecret}
        onClose={() => {
          setSetupModalOpen(false);
          setErrorMessage(null);
        }}
        onSubmit={handleConfirm2FA}
      />

      <TwoFactorDisableModal
        open={disableModalOpen}
        password={disablePassword}
        code={disableCode}
        isVerifying={isVerifying}
        errorMessage={errorMessage}
        onPasswordChange={setDisablePassword}
        onCodeChange={setDisableCode}
        onClose={() => {
          setDisableModalOpen(false);
          setDisablePassword('');
          setErrorMessage(null);
        }}
        onSubmit={handleDisable2FA}
      />
    </>
  );
}
