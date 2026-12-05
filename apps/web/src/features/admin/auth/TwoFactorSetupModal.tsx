import type { FormEvent } from 'react';
import { AlertCircle, Check, Copy, KeyRound } from 'lucide-react';
import { AdminModal } from '@/features/admin/components/ui/AdminModal';

interface TwoFactorSetupModalProps {
  open: boolean;
  qrCodeDataUrl: string | null;
  manualKey: string | null;
  verificationCode: string;
  copiedSecret: boolean;
  isVerifying: boolean;
  errorMessage: string | null;
  onVerificationCodeChange: (value: string) => void;
  onCopySecret: () => void;
  onClose: () => void;
  onSubmit: (e: FormEvent) => void;
}

export function TwoFactorSetupModal({
  open,
  qrCodeDataUrl,
  manualKey,
  verificationCode,
  copiedSecret,
  isVerifying,
  errorMessage,
  onVerificationCodeChange,
  onCopySecret,
  onClose,
  onSubmit,
}: TwoFactorSetupModalProps) {
  return (
    <AdminModal
      open={open}
      title="Միացնել Google Authenticator (2FA)"
      subtitle="Սկանավորեք QR կոդը Google Authenticator հավելվածով և մուտքագրեք 6-նիշանոց կոդը"
      onClose={onClose}
    >
      <form onSubmit={onSubmit} className="space-y-4">
        {errorMessage && (
          <div className="flex items-start gap-2 rounded-2xl bg-rose-50 border border-rose-200 p-3 text-xs font-semibold text-rose-700">
            <AlertCircle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}

        <div className="flex flex-col items-center justify-center rounded-2xl bg-[#F8FAFC] border border-slate-200/80 p-4">
          {qrCodeDataUrl ? (
            <div className="rounded-2xl bg-white p-3 shadow-xs border border-slate-100">
              <img
                src={qrCodeDataUrl}
                alt="Google Authenticator QR Code"
                className="h-48 w-48 object-contain"
              />
            </div>
          ) : null}

          {manualKey && (
            <div className="mt-3 w-full">
              <div className="text-[11px] font-bold text-slate-400 text-center mb-1">
                Կամ մուտքագրեք գաղտնի բանալին ձեռքով․
              </div>
              <div className="flex items-center justify-between gap-2 rounded-xl bg-white border border-slate-200/80 px-3 py-2">
                <code className="text-xs font-extrabold tracking-wider text-[#112327] break-all">
                  {manualKey}
                </code>
                <button
                  type="button"
                  onClick={onCopySecret}
                  className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:bg-[#02B0AF] hover:text-white transition-colors cursor-pointer shrink-0"
                >
                  {copiedSecret ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      <span>Պատճենվեց</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Պատճենել</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>

        <div>
          <label className="block text-xs font-extrabold text-[#112327] mb-1.5">
            Հեռախոսի 6-նիշանոց հաստատման կոդ
          </label>
          <div className="relative">
            <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              required
              value={verificationCode}
              onChange={(e) =>
                onVerificationCodeChange(e.target.value.replace(/\D/g, '').slice(0, 6))
              }
              placeholder="000000"
              className="h-11 w-full rounded-xl border border-slate-200 bg-[#F8FAFC] pl-10 pr-4 text-center text-base font-black tracking-[0.3em] text-[#112327] outline-none focus:bg-white focus:border-[#02B0AF] focus:ring-2 focus:ring-[#02B0AF]/15"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={isVerifying || verificationCode.length !== 6}
          className="w-full rounded-full bg-gradient-to-r from-[#019897] via-[#02B0AF] to-[#00c5c3] py-3 text-xs sm:text-sm font-extrabold text-white shadow-[0_6px_18px_rgba(2,176,175,0.3)] hover:brightness-105 disabled:opacity-60 cursor-pointer"
        >
          {isVerifying ? 'Ստուգվում և պահպանվում է...' : 'Հաստատել և միացնել 2FA-ն'}
        </button>
      </form>
    </AdminModal>
  );
}
