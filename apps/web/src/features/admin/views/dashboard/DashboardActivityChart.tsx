import { useState } from 'react';
import { AdminSelect } from '@/features/admin/components/ui/AdminFormField';
import {
  MONTHLY_ACTIVITY_POINTS,
  WEEKLY_ACTIVITY_POINTS,
} from '@/features/admin/data/defaultSiteConfig';

export function DashboardActivityChart() {
  const [period, setPeriod] = useState<'monthly' | 'weekly'>('monthly');
  const points = period === 'monthly' ? MONTHLY_ACTIVITY_POINTS : WEEKLY_ACTIVITY_POINTS;
  const [activeIndex, setActiveIndex] = useState(6);

  const safeIndex = Math.min(activeIndex, points.length - 1);
  const width = 460;
  const height = 185;
  const padX = 34;
  const padTop = 16;
  const padBottom = 26;
  const plotW = width - padX - 14;
  const plotH = height - padTop - padBottom;
  const maxVal = 200;

  const coords = points.map((p, idx) => {
    const x = padX + (idx / (points.length - 1)) * plotW;
    const y = padTop + plotH - (p.value / maxVal) * plotH;
    return { x, y, ...p };
  });

  // Build smooth cubic bezier path
  const linePath = coords.reduce((acc, pt, i, arr) => {
    if (i === 0) return `M ${pt.x},${pt.y}`;
    const prev = arr[i - 1];
    const cpX1 = prev.x + (pt.x - prev.x) * 0.45;
    const cpX2 = prev.x + (pt.x - prev.x) * 0.55;
    return `${acc} C ${cpX1},${prev.y} ${cpX2},${pt.y} ${pt.x},${pt.y}`;
  }, '');

  const areaPath = `${linePath} L ${coords[coords.length - 1].x},${padTop + plotH} L ${coords[0].x},${padTop + plotH} Z`;
  const activePt = coords[safeIndex];

  return (
    <div className="rounded-[24px] bg-white p-4.5 xs:p-5 sm:p-6 shadow-[0_4px_20px_rgba(12,35,44,0.03)] border border-slate-200/75 h-full flex flex-col justify-between">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div>
          <h3 className="text-base sm:text-[17px] font-black text-[#112327] tracking-tight">
            Պացիենտների ակտիվություն
          </h3>
          <p className="text-[11px] font-medium text-slate-400 mt-0.5">
            Այցելությունների դինամիկան
          </p>
        </div>

        <AdminSelect
          variant="pill"
          value={period}
          onValueChange={(val) => setPeriod(val as 'monthly' | 'weekly')}
          options={[
            { value: 'monthly', label: 'Ամսական', dotColor: '#02B0AF' },
            { value: 'weekly', label: 'Շաբաթական', dotColor: '#0284c7' },
          ]}
        />
      </div>

      <div className="relative w-full overflow-hidden my-auto">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto overflow-visible select-none">
          <defs>
            <linearGradient id="kinezoAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#02B0AF" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#02B0AF" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {[0, 50, 100, 150, 200].map((val) => {
            const y = padTop + plotH - (val / maxVal) * plotH;
            return (
              <g key={val}>
                <text
                  x={4}
                  y={y + 3}
                  className="fill-slate-400 text-[10px] font-semibold"
                >
                  {val}
                </text>
                <line
                  x1={padX}
                  y1={y}
                  x2={width - 10}
                  y2={y}
                  stroke="#e2e8f0"
                  strokeDasharray="4 4"
                  strokeWidth="1"
                />
              </g>
            );
          })}

          <path d={areaPath} fill="url(#kinezoAreaGrad)" />
          <path
            d={linePath}
            fill="none"
            stroke="#02B0AF"
            strokeWidth="2.4"
            strokeLinecap="round"
          />

          {activePt && (
            <g>
              <line
                x1={activePt.x}
                y1={padTop}
                x2={activePt.x}
                y2={padTop + plotH}
                stroke="#64748b"
                strokeWidth="1.2"
              />
              <circle
                cx={activePt.x}
                cy={activePt.y}
                r="5"
                fill="#02B0AF"
                stroke="#ffffff"
                strokeWidth="2.5"
              />
              <g transform={`translate(${Math.min(activePt.x + 8, width - 54)}, ${activePt.y - 12})`}>
                <rect width="42" height="22" rx="11" fill="#475569" />
                <text
                  x="21"
                  y="14.5"
                  textAnchor="middle"
                  className="fill-white text-[10.5px] font-bold"
                >
                  {activePt.value}
                </text>
              </g>
            </g>
          )}

          {coords.map((pt, idx) => (
            <g
              key={pt.label}
              onMouseEnter={() => setActiveIndex(idx)}
              onClick={() => setActiveIndex(idx)}
              className="cursor-pointer"
            >
              <rect x={pt.x - 16} y={padTop} width="32" height={plotH} fill="transparent" />
              {idx % 2 === 0 && (
                <text
                  x={pt.x}
                  y={height - 4}
                  textAnchor="middle"
                  className="fill-slate-400 text-[10px] font-semibold"
                >
                  {pt.label}
                </text>
              )}
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
}
