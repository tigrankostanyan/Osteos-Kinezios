import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Plus } from 'lucide-react';
import { cn } from '@/lib/cn';
import { useReducedMotionSafe } from '@/hooks/useReducedMotionSafe';

export interface AccordionEntry {
  id: string;
  question: string;
  answer: string;
}

interface AccordionProps {
  items: ReadonlyArray<AccordionEntry>;
  defaultOpenId?: string;
}

export function Accordion({ items, defaultOpenId }: AccordionProps) {
  const [openId, setOpenId] = useState<string | null>(defaultOpenId ?? null);
  const prefersReduced = useReducedMotionSafe();

  const toggleItem = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <div className="space-y-3 sm:space-y-3.5">
      {items.map((item) => {
        const isOpen = openId === item.id;
        const contentId = `accordion-panel-${item.id}`;
        const triggerId = `accordion-trigger-${item.id}`;

        return (
          <div
            key={item.id}
            className={cn(
              'group overflow-hidden rounded-2xl border bg-white transition-all duration-300',
              isOpen
                ? 'border-[#02B0AF]/50 shadow-[0_8px_25px_rgba(2,176,175,0.08)] ring-1 ring-[#02B0AF]/25'
                : 'border-slate-200/80 shadow-2xs hover:border-[#02B0AF]/40 hover:shadow-xs'
            )}
          >
            <h3>
              <button
                id={triggerId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={contentId}
                onClick={() => toggleItem(item.id)}
                className="flex w-full items-center justify-between gap-4 px-5 sm:px-6 py-4 sm:py-4.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#02B0AF] cursor-pointer"
              >
                <span
                  className={cn(
                    'text-xs sm:text-[14px] font-bold leading-snug transition-colors',
                    isOpen ? 'text-[#02B0AF]' : 'text-[#112327] group-hover:text-[#02B0AF]'
                  )}
                >
                  {item.question}
                </span>

                {/* Circular Teal Plus Button */}
                <span
                  aria-hidden="true"
                  className={cn(
                    'flex h-7 w-7 sm:h-8 sm:w-8 shrink-0 items-center justify-center rounded-full text-white shadow-2xs transition-all duration-300',
                    isOpen
                      ? 'rotate-45 bg-[#008f8e] shadow-[0_2px_10px_rgba(2,176,175,0.35)]'
                      : 'bg-gradient-to-tr from-[#02B0AF] to-[#25c4c2] group-hover:scale-105 group-hover:shadow-[0_4px_12px_rgba(2,176,175,0.3)]'
                  )}
                >
                  <Plus className="h-4 w-4 stroke-[2.5]" />
                </span>
              </button>
            </h3>

            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  id={contentId}
                  role="region"
                  aria-labelledby={triggerId}
                  initial={
                    prefersReduced ? { opacity: 1 } : { height: 0, opacity: 0 }
                  }
                  animate={
                    prefersReduced
                      ? { opacity: 1 }
                      : { height: 'auto', opacity: 1 }
                  }
                  exit={
                    prefersReduced ? { opacity: 0 } : { height: 0, opacity: 0 }
                  }
                  transition={{ duration: 0.22, ease: 'easeInOut' }}
                  className="overflow-hidden"
                >
                  <div className="border-t border-slate-100/90 bg-[#fbfdfd]/60 px-5 sm:px-6 pb-4 sm:pb-5 pt-3.5 text-xs sm:text-[13.5px] leading-relaxed text-slate-600 font-normal">
                    {item.answer}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
