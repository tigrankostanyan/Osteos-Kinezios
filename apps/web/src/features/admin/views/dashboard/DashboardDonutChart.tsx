import { useState } from 'react';
import { AdminSelect } from '@/features/admin/components/ui/AdminFormField';
import { DONUT_SEGMENTS } from '@/features/admin/data/defaultSiteConfig';

export function DashboardDonutChart() {
  const [period, setPeriod] = useState<'month' | 'year'>('month');
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  let cumulativePercent = 0;

  return (
    <div className="rounded-[24px] bg-white p-4.5 xs:p-5 sm:p-6 shadow-[0_4px_20px_rgba(12,35,44,0.03)] border border-slate-200/75 h-full flex flex-col justify-between">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <h3 className="text-base sm:text-[17px] font-black text-[#112327] tracking-tight">
          Ընդհանուր արդյունավետություն
        </h3>

        <AdminSelect
          variant="pill"
          value={period}
          onValueChange={(val) => setPeriod(val as 'month' | 'year')}
          options={[
            { value: 'month', label: 'Այս ամիս', dotColor: '#02B0AF' },
            { value: 'year', label: 'Այս տարի', dotColor: '#8b5cf6' },
          ]}
        />
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-around gap-5 sm:gap-6 my-auto py-2">
        <div className="relative h-32 w-32 xs:h-36 xs:w-36 shrink-0 flex items-center justify-center">
          <svg viewBox="0 0 140 140" className="h-full w-full -rotate-90 transform">
            {DONUT_SEGMENTS.map((seg) => {
              const gap = 3.5;
              const segLength = Math.max(0, (seg.percent / 100) * circumference - gap);
              const dashArray = `${segLength} ${circumference - segLength}`;
              const dashOffset = -(cumulativePercent / 100) * circumference;
              cumulativePercent += seg.percent;

              return (
                <circle
                  key={seg.label}
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="transparent"
                  stroke={seg.color}
                  strokeWidth="20"
                  strokeDasharray={dashArray}
                  strokeDashoffset={dashOffset}
                  className="transition-opacity duration-300 hover:opacity-85"
                />
              );
            })}
          </svg>
        </div>

        <div className="w-full sm:w-auto space-y-2.5 min-w-0 sm:min-w-[165px]">
          {DONUT_SEGMENTS.map((seg) => (
            <div key={seg.label} className="flex items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className="h-2.5 w-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: seg.color }}
                />
                <span className="font-semibold text-slate-500 truncate">{seg.label}</span>
              </div>
              <span className="font-extrabold text-slate-700 shrink-0">{seg.percent}%</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
