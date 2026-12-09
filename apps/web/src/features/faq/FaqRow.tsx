import { useRef } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'framer-motion';
import { cn } from '@/lib/cn';

export interface FaqRowProps {
  id: string;
  stepNumber: string;
  question: string;
  answer: string;
  isActive: boolean;
  reducedMotion: boolean;
  onEnter: () => void;
  onLeave: () => void;
}

export function FaqRow({
  stepNumber,
  question,
  answer,
  isActive,
  reducedMotion,
  onEnter,
  onLeave,
}: FaqRowProps) {
  const rowRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: rowRef,
    offset: ['start 97%', 'start 68%'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 125,
    damping: 26,
    restDelta: 0.001,
  });

  const rowY = useTransform(smoothProgress, [0, 1], [46, 0]);
  const rowOpacity = useTransform(smoothProgress, [0, 0.3, 1], [0.22, 0.88, 1]);
  const questionY = useTransform(smoothProgress, [0, 1], [24, 0]);
  const answerY = useTransform(smoothProgress, [0, 1], [36, 0]);

  return (
    <article
      ref={rowRef}
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
      className="group relative py-7 sm:py-9 lg:py-11 px-2 sm:px-4 transition-colors duration-500 overflow-hidden"
    >
      <div
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute inset-0 -z-10 transition-opacity duration-500 bg-[radial-gradient(ellipse_55%_90%_at_48%_50%,rgba(2,176,175,0.16),transparent_72%)]',
          isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
        )}
      />

      <motion.div
        style={reducedMotion ? undefined : { y: rowY, opacity: rowOpacity }}
        className="grid grid-cols-1 md:grid-cols-12 items-start md:items-center gap-y-3 md:gap-x-8 lg:gap-x-12 will-change-transform"
      >
        <div className="md:col-span-2 flex items-center relative z-10">
          <div className="py-1.5 px-1 bg-[#071113] rounded-md">
            <span className="block text-xl sm:text-2xl lg:text-[26px] font-bold tabular-nums tracking-[0.04em] text-[#3ee0df]/80 group-hover:text-[#3ee0df] transition-colors duration-300 select-none leading-none">
              {stepNumber}
            </span>
          </div>
        </div>

        <motion.div
          style={reducedMotion ? undefined : { y: questionY }}
          className="md:col-span-5 min-w-0 will-change-transform"
        >
          <h3 className="text-xl sm:text-2xl lg:text-[26px] xl:text-[30px] font-semibold tracking-[-0.02em] leading-[1.32] text-white/95 group-hover:text-white transition-colors duration-300">
            {question}
          </h3>
        </motion.div>

        <motion.div
          style={reducedMotion ? undefined : { y: answerY }}
          className="md:col-span-5 min-w-0 will-change-transform"
        >
          <p className="text-xs sm:text-sm lg:text-[15px] leading-[1.7] font-normal text-slate-300 group-hover:text-white transition-colors duration-300 max-w-xl md:ml-auto">
            {answer}
          </p>
        </motion.div>
      </motion.div>
    </article>
  );
}
