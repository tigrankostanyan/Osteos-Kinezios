import { CheckCircle2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface BookingSuccessViewProps {
  onReset: () => void;
}

export function BookingSuccessView({ onReset }: BookingSuccessViewProps) {
  const { t } = useTranslation();

  return (
    <div className="py-10 text-center space-y-3">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#e8f7f5] text-[#02B0AF]">
        <CheckCircle2 className="h-8 w-8" />
      </div>
      <h3 className="text-xl font-bold text-[#112327]">{t('appointment.form.successTitle')}</h3>
      <p className="text-xs sm:text-sm text-gray-500 max-w-sm mx-auto leading-relaxed">
        {t('appointment.form.successMessage')}
      </p>
      <button
        type="button"
        onClick={onReset}
        className="mt-4 inline-flex items-center rounded-full bg-gradient-to-r from-[#019897] via-[#02B0AF] to-[#00c5c3] px-6 py-2.5 text-xs sm:text-sm font-bold text-white hover:brightness-105 transition-all shadow-[0_4px_16px_rgba(2,176,175,0.35)] cursor-pointer border border-teal-300/30"
      >
        {t('appointment.form.sendAnother')}
      </button>
    </div>
  );
}
