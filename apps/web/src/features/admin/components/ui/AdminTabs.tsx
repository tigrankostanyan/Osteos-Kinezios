import { useId } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/cn';

export interface AdminTabOption<T extends string = string> {
  id: T;
  label: string;
  count?: number;
}

interface AdminTabsProps<T extends string = string> {
  tabs: ReadonlyArray<AdminTabOption<T>>;
  activeTab: T;
  onChange: (id: T) => void;
  variant?: 'underline' | 'pill';
}

export function AdminTabs<T extends string = string>({
  tabs,
  activeTab,
  onChange,
  variant = 'underline',
}: AdminTabsProps<T>) {
  const layoutGroupId = useId();

  if (variant === 'pill') {
    return (
      <div className="inline-flex flex-wrap items-center gap-1.5 rounded-2xl bg-white p-1.5 border border-slate-200/80 shadow-2xs max-w-full">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChange(tab.id)}
              className={cn(
                'relative inline-flex items-center gap-1.5 rounded-xl px-3 xs:px-3.5 py-1.5 text-xs font-bold transition-colors duration-200 cursor-pointer',
                isActive ? 'text-white' : 'text-slate-600 hover:text-[#112327] hover:bg-slate-50',
              )}
            >
              {isActive && (
                <motion.span
                  layoutId={`admin-tab-pill-${layoutGroupId}`}
                  transition={{ type: 'spring', stiffness: 360, damping: 30, mass: 0.75 }}
                  className="pointer-events-none absolute inset-0 rounded-xl bg-[#02B0AF] shadow-xs"
                />
              )}
              <span className="relative z-10 truncate">{tab.label}</span>
              {typeof tab.count === 'number' && (
                <span
                  className={cn(
                    'relative z-10 rounded-full px-1.5 py-0.2 text-[10px] font-extrabold shrink-0 transition-colors duration-200',
                    isActive ? 'bg-white/25 text-white' : 'bg-slate-100 text-slate-600',
                  )}
                >
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div className="flex items-center gap-4 xs:gap-6 sm:gap-7 border-b border-slate-100 overflow-x-auto [scrollbar-width:none] max-w-full">
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChange(tab.id)}
            className={cn(
              'relative pb-3 text-xs sm:text-[13px] font-bold whitespace-nowrap transition-colors duration-200 cursor-pointer',
              isActive ? 'text-[#02B0AF]' : 'text-slate-400 hover:text-slate-700',
            )}
          >
            <span>{tab.label}</span>
            {typeof tab.count === 'number' && (
              <span className="ml-1.5 text-[11px] opacity-80">({tab.count})</span>
            )}
            {isActive && (
              <motion.span
                layoutId={`admin-tab-underline-${layoutGroupId}`}
                transition={{ type: 'spring', stiffness: 360, damping: 30, mass: 0.75 }}
                className="absolute bottom-0 inset-x-0 h-[2.5px] rounded-full bg-[#02B0AF]"
              />
            )}
          </button>
        );
      })}
    </div>
  );
}
