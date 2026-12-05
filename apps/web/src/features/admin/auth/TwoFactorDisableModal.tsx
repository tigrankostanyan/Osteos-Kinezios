import type { FormEvent } from 'react';
import { AlertCircle } from 'lucide-react';
import { AdminModal } from '@/features/admin/components/ui/AdminModal';

interface TwoFactorDisableModalProps {
  open: boolean;
  password: string;
  code: string;
  isVerifying: boolean;
  errorMessage: string | null;
  onPasswordChange: (value: string) => void;
  onCodeChange: (value: string) => void;
  onClose: () => void;
  onSubmit: (e: FormEvent) => void;
}

export function TwoFactorDisableModal({
  open,
  password,
  code,
  isVerifying,
  errorMessage,
  onPasswordChange,
  onCodeChange,
  onClose,
  onSubmit,
}: TwoFactorDisableModalProps) {
  return (
    <AdminModal
      open={open}
      title="Անջատել երկփուլային անվտանգությունը (2FA)"
      subtitle="Անվտանգության նկատառումներով մուտքագրեք Ձեր գաղտնաբառը և Google Authenticator-ի 6-նիշանոց կոդը"
      onClose={onClose}
    >
      <form onSubmit={onSubmit} className="space-y-4">
        {errorMessage && (
          <div className="flex items-start gap-2 rounded-2xl bg-rose-50 border border-rose-200 p-3 text-xs font-semibold text-rose-700">
            <AlertCircle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}

        <div>
          <label className="block text-xs font-extrabold text-[#112327] mb-1.5">
            Ընթացիկ գաղտնաբառ
          </label>
          <input
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => onPasswordChange(e.target.value)}
            placeholder="••••••••"
            className="h-11 w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-4 text-xs sm:text-sm font-semibold text-[#112327] outline-none focus:bg-white focus:border-rose-400"
          />
        </div>

        <div>
          <label className="block text-xs font-extrabold text-[#112327] mb-1.5">
            6-նիշանոց TOTP կոդ
          </label>
          <input
            type="text"
            inputMode="numeric"
            maxLength={6}
            required
            value={code}
            onChange={(e) => onCodeChange(e.target.value.replace(/\D/g, '').slice(0, 6))}
            placeholder="000000"
            className="h-11 w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-4 text-center text-base font-black tracking-[0.3em] text-[#112327] outline-none focus:bg-white focus:border-rose-400"
          />
        </div>

        <button
          type="submit"
          disabled={isVerifying || !password || code.length !== 6}
          className="w-full rounded-full bg-rose-600 py-3 text-xs sm:text-sm font-extrabold text-white hover:bg-rose-700 disabled:opacity-60 cursor-pointer"
        >
          {isVerifying ? 'Անջատվում է...' : 'Հաստատել և անջատել 2FA-ն'}
        </button>
      </form>
    </AdminModal>
  );
}
