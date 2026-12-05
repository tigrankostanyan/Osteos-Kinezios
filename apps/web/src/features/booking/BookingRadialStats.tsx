import { ShieldCheck } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Reveal } from '@/components/ui/Reveal';

interface RadialStatItemProps {
  dashArray: string;
  percent: string;
  title: string;
  description: string;
}

function RadialStatItem({ dashArray, percent, title, description }: RadialStatItemProps) {
  return (
    <div className="flex items-center xs:items-start gap-3.5 xs:gap-4 p-4 xs:p-5 rounded-2xl bg-[#f4faf9] border border-[#d8ece8]">
      <div className="relative flex h-16 w-16 xs:h-20 xs:w-20 shrink-0 items-center justify-center">
        <svg className="h-full w-full -rotate-90 transform" viewBox="0 0 36 36">
          <path
            className="text-gray-200"
            strokeWidth="3.2"
            stroke="currentColor"
            fill="none"
            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
          />
          <path
            className="text-[#02B0AF]"
            strokeDasharray={dashArray}
            strokeWidth="3.2"
            strokeLinecap="round"
            stroke="currentColor"
            fill="none"
            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
          />
        </svg>
        <span className="absolute text-base xs:text-lg font-black text-[#112327]">{percent}</span>
      </div>
      <div className="min-w-0">
        <h4 className="text-sm sm:text-base font-bold text-[#112327]">{title}</h4>
        <p className="mt-1 text-xs text-gray-500 font-medium leading-relaxed">{description}</p>
      </div>
    </div>
  );
}

export function BookingRadialStats() {
  const { t } = useTranslation();

  return (
    <div className="order-2 lg:order-1 lg:col-span-7 xl:col-span-7 pt-2 sm:pt-6 lg:pt-16">
      <Reveal delay={0.1}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-8">
          <RadialStatItem
            dashArray="95, 100"
            percent={t('appointment.stat1Percent')}
            title={t('appointment.stat1Title')}
            description={t('appointment.stat1Desc')}
          />
          <RadialStatItem
            dashArray="98, 100"
            percent={t('appointment.stat2Percent')}
            title={t('appointment.stat2Title')}
            description={t('appointment.stat2Desc')}
          />
        </div>

        <div className="mt-6 flex items-center gap-2.5 text-xs text-gray-500 font-medium">
          <ShieldCheck className="h-4.5 w-4.5 text-[#02B0AF]" />
          <span>{t('appointment.trustNote')}</span>
        </div>
      </Reveal>
    </div>
  );
}
