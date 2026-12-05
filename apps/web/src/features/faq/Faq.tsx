import { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import {
  ArrowUpRight,
  CalendarCheck,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { FAQ_ITEMS } from '@/data/faq';
import { Container } from '@/components/ui/Container';
import { SectionTitle } from '@/components/ui/SectionTitle';
import { usePublicSite } from '@/context/PublicSiteContext';
import { useReducedMotionSafe } from '@/hooks/useReducedMotionSafe';
import { useScrollToSection } from '@/hooks/useScrollToSection';
import { cn } from '@/lib/cn';

const ITEMS_PER_PAGE = 5;

interface FaqRowProps {
  id: string;
  stepNumber: string;
  question: string;
  answer: string;
  isActive: boolean;
  reducedMotion: boolean;
  onEnter: () => void;
  onLeave: () => void;
}

function FaqRow({
  stepNumber,
  question,
  answer,
  isActive,
  reducedMotion,
  onEnter,
  onLeave,
}: FaqRowProps) {
  const rowRef = useRef<HTMLElement>(null);

  // Scroll-driven upward rise for the entire row (number, question, answer)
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
      {/* Row-level Soft Radial Highlight Glow */}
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
        {/* Left Column: Enlarged Index Number connected by vertical line */}
        <div className="md:col-span-2 flex items-center relative z-10">
          <div className="py-1.5 px-1 bg-[#071113] rounded-md">
            <span className="block text-xl sm:text-2xl lg:text-[26px] font-bold tabular-nums tracking-[0.04em] text-[#3ee0df]/80 group-hover:text-[#3ee0df] transition-colors duration-300 select-none leading-none">
              {stepNumber}
            </span>
          </div>
        </div>

        {/* Middle Column: Question rising smoothly with scroll */}
        <motion.div
          style={reducedMotion ? undefined : { y: questionY }}
          className="md:col-span-5 min-w-0 will-change-transform"
        >
          <h3 className="text-xl sm:text-2xl lg:text-[26px] xl:text-[30px] font-semibold tracking-[-0.02em] leading-[1.32] text-white/95 group-hover:text-white transition-colors duration-300">
            {question}
          </h3>
        </motion.div>

        {/* Right Column: Answer rising smoothly with scroll */}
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

export function Faq() {
  const { t, i18n } = useTranslation();
  const isHy = i18n.language === 'hy';
  const scrollToSection = useScrollToSection();
  const { faqs, ensureFaqs } = usePublicSite();

  useEffect(() => {
    ensureFaqs();
  }, [ensureFaqs]);
  const reducedMotion = useReducedMotionSafe();

  const [currentPage, setCurrentPage] = useState(0);
  const [slideDirection, setSlideDirection] = useState<1 | -1>(1);
  const [activeRowId, setActiveRowId] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: listRef,
    offset: ['start 75%', 'end 68%'],
  });
  const smoothLineProgress = useSpring(scrollYProgress, {
    stiffness: 95,
    damping: 26,
    restDelta: 0.001,
  });

  const faqKeyMap = new Map(FAQ_ITEMS.map((item) => [item.id, item]));
  const existingIds = new Set(faqs.map((item) => item.id));

  const mergedList = [
    ...faqs,
    ...FAQ_ITEMS.filter((item) => !existingIds.has(item.id)).map((item) => ({
      id: item.id,
      question: t(item.questionKey),
      answer: t(item.answerKey),
    })),
  ];

  const sourceList = mergedList.map((item) => {
    const def = faqKeyMap.get(item.id);
    if (!isHy && def) {
      return {
        id: item.id,
        question: t(def.questionKey),
        answer: t(def.answerKey),
      };
    }
    return item;
  });

  const totalPages = Math.max(1, Math.ceil(sourceList.length / ITEMS_PER_PAGE));

  const currentItems = sourceList.slice(
    currentPage * ITEMS_PER_PAGE,
    (currentPage + 1) * ITEMS_PER_PAGE
  );

  const handlePrevPage = () => {
    setSlideDirection(-1);
    setCurrentPage((prev) => (prev > 0 ? prev - 1 : totalPages - 1));
  };

  const handleNextPage = () => {
    setSlideDirection(1);
    setCurrentPage((prev) => (prev < totalPages - 1 ? prev + 1 : 0));
  };

  const handleGoToPage = (pageIdx: number) => {
    if (pageIdx === currentPage) return;
    setSlideDirection(pageIdx > currentPage ? 1 : -1);
    setCurrentPage(pageIdx);
  };

  return (
    <section
      id="faq"
      className="relative bg-[#071113] py-16 sm:py-24 lg:py-28 overflow-hidden border-t border-white/[0.08]"
    >
      {/* Subtle Atmospheric Center Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-[540px] w-[720px] max-w-[90vw] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(2,176,175,0.16)_0%,rgba(2,176,175,0.06)_42%,transparent_72%)] blur-3xl"
      />

      <Container>
        {/* Header */}
        <div className="relative z-10 text-center max-w-2xl mx-auto mb-12 sm:mb-16 lg:mb-20">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#02B0AF]/15 border border-[#02B0AF]/25 px-3.5 py-1 text-xs font-bold text-[#3ee0df] mb-3.5">
            <HelpCircle className="h-3.5 w-3.5" />
            <span>{t('faq.tag')}</span>
          </div>

          <SectionTitle text={t('faq.title')} tone="dark" />

          <p className="mt-3.5 text-xs sm:text-[14.5px] font-medium text-slate-400 leading-relaxed">
            {t('faq.subtitle')}{' '}
            <button
              type="button"
              onClick={() => scrollToSection('contact')}
              className="font-bold text-[#2dd4d3] hover:text-[#67e8e7] hover:underline cursor-pointer focus-visible:outline-none transition-colors"
            >
              {t('faq.contactUsLink')}
            </button>
          </p>
        </div>

        {/* Minimalist 3-Column Horizontal Editorial Rows */}
        <div ref={listRef} className="relative z-10 w-full">
          <div className="overflow-hidden">
            <AnimatePresence mode="wait" initial={false} custom={slideDirection}>
              <motion.div
                key={currentPage}
                custom={slideDirection}
                initial={
                  reducedMotion ? undefined : { opacity: 0, x: slideDirection > 0 ? 40 : -40 }
                }
                animate={{ opacity: 1, x: 0 }}
                exit={
                  reducedMotion ? undefined : { opacity: 0, x: slideDirection > 0 ? -40 : 40 }
                }
                transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                className="relative divide-y divide-white/[0.1] border-y border-white/[0.1]"
              >
                {/* Continuous Vertical Connector Line linking 01 -> 02 -> 03... (desktop md+) */}
                {currentItems.length > 1 && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none hidden md:block absolute left-[34px] lg:left-[38px] top-12 bottom-12 w-[1.5px] bg-white/[0.12] overflow-hidden z-0"
                  >
                    <motion.div
                      style={{
                        scaleY: reducedMotion ? 1 : smoothLineProgress,
                        transformOrigin: 'top',
                      }}
                      className="h-full w-full will-change-transform bg-gradient-to-b from-[#02B0AF] via-[#3ee0df] to-[#02B0AF]"
                    />
                  </div>
                )}

                {currentItems.map((item, idx) => {
                  const globalIndex = currentPage * ITEMS_PER_PAGE + idx;
                  const stepNumber = String(globalIndex + 1).padStart(2, '0');

                  return (
                    <FaqRow
                      key={item.id}
                      id={item.id}
                      stepNumber={stepNumber}
                      question={item.question}
                      answer={item.answer}
                      isActive={activeRowId === item.id}
                      reducedMotion={reducedMotion}
                      onEnter={() => setActiveRowId(item.id)}
                      onLeave={() =>
                        setActiveRowId((prev) => (prev === item.id ? null : prev))
                      }
                    />
                  );
                })}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Bottom Controls: Pagination + Direct Booking CTA */}
          <div className="mt-8 sm:mt-10 flex flex-col sm:flex-row items-center justify-between gap-4">
            {totalPages > 1 ? (
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={handlePrevPage}
                  aria-label={t('faq.prevPage')}
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-white/[0.04] border border-white/[0.12] text-slate-300 hover:bg-[#02B0AF] hover:text-white hover:border-[#02B0AF] active:scale-95 transition-all duration-200 cursor-pointer"
                >
                  <ChevronLeft className="h-4.5 w-4.5 stroke-[2.2]" />
                </button>

                <div className="flex items-center gap-1.5">
                  {Array.from({ length: totalPages }).map((_, pageIdx) => {
                    const active = pageIdx === currentPage;
                    return (
                      <button
                        key={pageIdx}
                        type="button"
                        onClick={() => handleGoToPage(pageIdx)}
                        className={cn(
                          'h-9 min-w-[36px] px-3.5 rounded-full text-xs font-extrabold tabular-nums transition-all cursor-pointer',
                          active
                            ? 'bg-[#02B0AF] text-white shadow-[0_4px_14px_rgba(2,176,175,0.35)]'
                            : 'bg-white/[0.05] text-slate-400 hover:bg-white/[0.1] hover:text-white'
                        )}
                      >
                        {String(pageIdx * ITEMS_PER_PAGE + 1).padStart(2, '0')}–
                        {String(
                          Math.min(sourceList.length, (pageIdx + 1) * ITEMS_PER_PAGE)
                        ).padStart(2, '0')}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={handleNextPage}
                  aria-label={t('faq.nextPage')}
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-white/[0.04] border border-white/[0.12] text-slate-300 hover:bg-[#02B0AF] hover:text-white hover:border-[#02B0AF] active:scale-95 transition-all duration-200 cursor-pointer"
                >
                  <ChevronRight className="h-4.5 w-4.5 stroke-[2.2]" />
                </button>
              </div>
            ) : (
              <div />
            )}

            <button
              type="button"
              onClick={() => scrollToSection('booking')}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#019897] via-[#02B0AF] to-[#00c5c3] hover:brightness-110 px-6 py-2.5 text-xs sm:text-[13.5px] font-bold text-white shadow-[0_6px_20px_rgba(2,176,175,0.32)] transition-all cursor-pointer"
            >
              <CalendarCheck className="h-4 w-4 stroke-[2.2]" />
              <span>{t('faq.bookVisitLink')}</span>
              <ArrowUpRight className="h-4 w-4 stroke-[2.3]" />
            </button>
          </div>
        </div>
      </Container>
    </section>
  );
}
