import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import {
  Activity,
  Bone,
  Brain,
  ChevronRight,
  Dumbbell,
  HeartPulse,
  UserCheck,
  type LucideIcon,
} from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { Reveal } from '@/components/ui/Reveal';
import { SectionTitle } from '@/components/ui/SectionTitle';
import { useReducedMotionSafe } from '@/hooks/useReducedMotionSafe';
import { useScrollToSection } from '@/hooks/useScrollToSection';
import { dispatchBookingPrefill } from '@/lib/bookingPrefill';
import { cn } from '@/lib/cn';
import { SymptomDetailPanel } from './SymptomDetailPanel';

type SymptomKey = 'lowerBack' | 'neck' | 'joints' | 'posture' | 'postOp' | 'sports';

interface AmbientTheme {
  primaryColor: string;
  secondaryColor: string;
  primaryPos: { left: string; top: string };
  secondaryPos: { left: string; top: string };
  arcStroke: string;
}

interface SymptomItemMeta {
  key: SymptomKey;
  number: string;
  icon: LucideIcon;
  serviceId: string;
  ambient: AmbientTheme;
}

const SYMPTOM_ITEMS: ReadonlyArray<SymptomItemMeta> = [
  {
    key: 'lowerBack',
    number: '01',
    icon: Bone,
    serviceId: 'spine',
    ambient: {
      primaryColor: 'rgba(2, 176, 175, 0.14)',
      secondaryColor: 'rgba(56, 189, 248, 0.09)',
      primaryPos: { left: '72%', top: '48%' },
      secondaryPos: { left: '26%', top: '62%' },
      arcStroke: '#02B0AF',
    },
  },
  {
    key: 'neck',
    number: '02',
    icon: Brain,
    serviceId: 'kinesitherapy',
    ambient: {
      primaryColor: 'rgba(56, 189, 248, 0.14)',
      secondaryColor: 'rgba(94, 234, 212, 0.10)',
      primaryPos: { left: '64%', top: '34%' },
      secondaryPos: { left: '22%', top: '54%' },
      arcStroke: '#0ea5e9',
    },
  },
  {
    key: 'joints',
    number: '03',
    icon: Activity,
    serviceId: 'spine',
    ambient: {
      primaryColor: 'rgba(16, 185, 129, 0.13)',
      secondaryColor: 'rgba(45, 212, 191, 0.10)',
      primaryPos: { left: '76%', top: '58%' },
      secondaryPos: { left: '30%', top: '38%' },
      arcStroke: '#10b981',
    },
  },
  {
    key: 'posture',
    number: '04',
    icon: UserCheck,
    serviceId: 'posture',
    ambient: {
      primaryColor: 'rgba(129, 140, 248, 0.12)',
      secondaryColor: 'rgba(2, 176, 175, 0.10)',
      primaryPos: { left: '68%', top: '42%' },
      secondaryPos: { left: '24%', top: '64%' },
      arcStroke: '#6366f1',
    },
  },
  {
    key: 'postOp',
    number: '05',
    icon: HeartPulse,
    serviceId: 'kinesitherapy',
    ambient: {
      primaryColor: 'rgba(251, 146, 120, 0.12)',
      secondaryColor: 'rgba(2, 176, 175, 0.09)',
      primaryPos: { left: '60%', top: '52%' },
      secondaryPos: { left: '78%', top: '34%' },
      arcStroke: '#02B0AF',
    },
  },
  {
    key: 'sports',
    number: '06',
    icon: Dumbbell,
    serviceId: 'massage',
    ambient: {
      primaryColor: 'rgba(251, 191, 36, 0.11)',
      secondaryColor: 'rgba(6, 182, 212, 0.11)',
      primaryPos: { left: '74%', top: '48%' },
      secondaryPos: { left: '28%', top: '42%' },
      arcStroke: '#06b6d4',
    },
  },
];

const ITEM_COUNT = SYMPTOM_ITEMS.length;
const ARC_RADIUS = 460;
const STEP_ANGLE = 0.275; // radians between adjacent pills along the arc (~125px vertical spacing)
const AUTO_SPEED = 0.19; // calm marquee glide (~5.2s per item)
const DRAG_PIXELS_PER_ITEM = 128;
const CLICK_MOVE_THRESHOLD_PX = 7;

function normalizePos(pos: number): number {
  return ((pos % ITEM_COUNT) + ITEM_COUNT) % ITEM_COUNT;
}

function shortestDelta(from: number, to: number): number {
  let diff = normalizePos(to - from);
  if (diff > ITEM_COUNT / 2) diff -= ITEM_COUNT;
  return diff;
}

export function SymptomNavigator() {
  const { t } = useTranslation();
  const scrollToSection = useScrollToSection();
  const prefersReducedMotion = useReducedMotionSafe();

  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [isDraggingUI, setIsDraggingUI] = useState<boolean>(false);

  // Refs for 60fps orbital physics without unnecessary React re-renders
  const pillRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const posRef = useRef<number>(0);
  const velocityRef = useRef<number>(0);
  const targetPosRef = useRef<number | null>(null);
  const isHoveredRef = useRef<boolean>(false);
  const isReadingPausedRef = useRef<boolean>(false);
  const isDraggingRef = useRef<boolean>(false);
  const activeIndexRef = useRef<number>(0);
  const prefersReducedMotionRef = useRef<boolean>(prefersReducedMotion);

  // Pointer drag tracking
  const dragStartYRef = useRef<number>(0);
  const dragStartXRef = useRef<number>(0);
  const lastPointerYRef = useRef<number>(0);
  const lastPointerTimeRef = useRef<number>(0);
  const dragMovedRef = useRef<boolean>(false);
  const clickedIndexRef = useRef<number | null>(null);

  useEffect(() => {
    prefersReducedMotionRef.current = prefersReducedMotion;
  }, [prefersReducedMotion]);

  const applyPillTransforms = useCallback((pos: number) => {
    for (let i = 0; i < ITEM_COUNT; i += 1) {
      const el = pillRefs.current[i];
      if (!el) continue;

      let d = i - pos;
      while (d > ITEM_COUNT / 2) d -= ITEM_COUNT;
      while (d < -ITEM_COUNT / 2) d += ITEM_COUNT;

      const absD = Math.abs(d);
      const theta = d * STEP_ANGLE;
      const dx = ARC_RADIUS * (1 - Math.cos(theta));
      const dy = ARC_RADIUS * Math.sin(theta);

      const scale = 0.87 + 0.15 * Math.max(0, 1 - absD / 2.2);

      let opacity = 0;
      if (absD <= 1.55) {
        opacity = 1 - absD * 0.27;
      } else if (absD < 2.45) {
        opacity = 0.58 * (1 - (absD - 1.55) / 0.9);
      }

      const zIndex = Math.round(30 - absD * 10);

      el.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0) scale(${scale.toFixed(3)})`;
      el.style.opacity = opacity.toFixed(3);
      el.style.zIndex = String(zIndex);
      el.style.pointerEvents = opacity > 0.15 ? 'auto' : 'none';
    }
  }, []);

  // Continuous smooth rAF loop for gentle auto-rotation, drag inertia, and click-to-center easing
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    applyPillTransforms(posRef.current);

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      if (!isDraggingRef.current) {
        if (targetPosRef.current !== null) {
          const diff = shortestDelta(posRef.current, targetPosRef.current);
          if (Math.abs(diff) < 0.0025) {
            posRef.current = normalizePos(targetPosRef.current);
            targetPosRef.current = null;
            velocityRef.current = 0;
          } else {
            posRef.current = normalizePos(posRef.current + diff * Math.min(1, dt * 8.5));
          }
        } else if (Math.abs(velocityRef.current) > 0.025) {
          posRef.current = normalizePos(posRef.current + velocityRef.current * dt);
          velocityRef.current *= Math.pow(0.06, dt);
          if (Math.abs(velocityRef.current) <= 0.025) {
            velocityRef.current = 0;
          }
        } else if (
          !isHoveredRef.current &&
          !isReadingPausedRef.current &&
          !prefersReducedMotionRef.current
        ) {
          posRef.current = normalizePos(posRef.current + AUTO_SPEED * dt);
        }
      }

      applyPillTransforms(posRef.current);

      const nearest = ((Math.round(posRef.current) % ITEM_COUNT) + ITEM_COUNT) % ITEM_COUNT;
      if (nearest !== activeIndexRef.current) {
        activeIndexRef.current = nearest;
        setActiveIndex(nearest);
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [applyPillTransforms]);

  const selectAndCenter = useCallback((index: number) => {
    const normalized = ((index % ITEM_COUNT) + ITEM_COUNT) % ITEM_COUNT;
    velocityRef.current = 0;
    targetPosRef.current = normalized;
    activeIndexRef.current = normalized;
    setActiveIndex(normalized);
  }, []);

  const stepCarousel = useCallback(
    (delta: number) => {
      const base = targetPosRef.current !== null ? targetPosRef.current : Math.round(posRef.current);
      const next = ((base + delta) % ITEM_COUNT + ITEM_COUNT) % ITEM_COUNT;
      selectAndCenter(next);
    },
    [selectAndCenter]
  );

  const handleStagePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    isDraggingRef.current = true;
    setIsDraggingUI(true);
    targetPosRef.current = null;
    velocityRef.current = 0;
    dragStartYRef.current = e.clientY;
    dragStartXRef.current = e.clientX;
    lastPointerYRef.current = e.clientY;
    lastPointerTimeRef.current = performance.now();
    dragMovedRef.current = false;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleStagePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;

    const totalDy = e.clientY - dragStartYRef.current;
    const totalDx = e.clientX - dragStartXRef.current;
    if (
      !dragMovedRef.current &&
      Math.hypot(totalDx, totalDy) > CLICK_MOVE_THRESHOLD_PX
    ) {
      dragMovedRef.current = true;
    }

    const now = performance.now();
    const dy = e.clientY - lastPointerYRef.current;
    const dt = Math.max(0.004, (now - lastPointerTimeRef.current) / 1000);

    const deltaItems = -dy / DRAG_PIXELS_PER_ITEM;
    posRef.current = normalizePos(posRef.current + deltaItems);

    const instantVel = deltaItems / dt;
    velocityRef.current = velocityRef.current * 0.55 + Math.max(-7, Math.min(7, instantVel)) * 0.45;

    lastPointerYRef.current = e.clientY;
    lastPointerTimeRef.current = now;
  };

  const handleStagePointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    setIsDraggingUI(false);

    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    const wasClick = !dragMovedRef.current;
    const clickedIdx = clickedIndexRef.current;
    clickedIndexRef.current = null;

    if (wasClick && clickedIdx !== null) {
      selectAndCenter(clickedIdx);
    }
  };

  const handleBookWithSymptom = (item: SymptomItemMeta) => {
    dispatchBookingPrefill({
      service: item.serviceId,
      notes: t(`symptoms.items.${item.key}.prefillNote`),
    });
    scrollToSection('booking');
  };

  const activeItem = SYMPTOM_ITEMS[activeIndex] ?? SYMPTOM_ITEMS[0];
  const ActiveIcon = activeItem.icon;
  const activeBaseKey = `symptoms.items.${activeItem.key}`;
  const { ambient } = activeItem;

  return (
    <section
      id="symptoms"
      className="relative bg-[#071113] py-14 sm:py-18 lg:py-22 border-b border-white/[0.08] scroll-mt-16 overflow-hidden"
    >
      {/* Dynamic Soft Shifting Ambient Light Layer */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <motion.div
          animate={
            prefersReducedMotion
              ? undefined
              : {
                  left: ambient.primaryPos.left,
                  top: ambient.primaryPos.top,
                  background: `radial-gradient(circle at center, ${ambient.primaryColor} 0%, transparent 70%)`,
                }
          }
          transition={{ duration: 1.15, ease: [0.22, 1, 0.36, 1] }}
          style={{
            left: ambient.primaryPos.left,
            top: ambient.primaryPos.top,
            background: `radial-gradient(circle at center, ${ambient.primaryColor} 0%, transparent 70%)`,
          }}
          className="absolute -translate-x-1/2 -translate-y-1/2 h-[540px] w-[660px] sm:h-[660px] sm:w-[820px] rounded-full will-change-[left,top]"
        />
        <motion.div
          animate={
            prefersReducedMotion
              ? undefined
              : {
                  left: ambient.secondaryPos.left,
                  top: ambient.secondaryPos.top,
                  background: `radial-gradient(circle at center, ${ambient.secondaryColor} 0%, transparent 72%)`,
                }
          }
          transition={{ duration: 1.35, ease: [0.22, 1, 0.36, 1] }}
          style={{
            left: ambient.secondaryPos.left,
            top: ambient.secondaryPos.top,
            background: `radial-gradient(circle at center, ${ambient.secondaryColor} 0%, transparent 72%)`,
          }}
          className="absolute -translate-x-1/2 -translate-y-1/2 h-[440px] w-[540px] sm:h-[540px] sm:w-[660px] rounded-full will-change-[left,top]"
        />
      </div>

      <Container className="relative z-10">
        {/* Centered Editorial Header */}
        <Reveal yOffset={40} className="max-w-2xl mx-auto text-center mb-8 sm:mb-10 lg:mb-12">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#02B0AF]/15 border border-[#02B0AF]/25 px-3.5 py-1.5 text-[10.5px] xs:text-[11px] font-extrabold uppercase tracking-[0.14em] text-white">
            <span className="text-white/80 tabular-nums">01–06</span>
            <span className="h-1.5 w-1.5 rounded-full bg-[#3ee0df] shadow-[0_0_8px_rgba(62,224,223,0.8)]" />
            <span className="text-[#3ee0df]">{t('symptoms.tag')}</span>
          </div>

          <SectionTitle text={t('symptoms.title')} tone="dark" className="mt-3.5" />

          <p className="mt-3 text-xs sm:text-[14.5px] text-slate-400 font-medium leading-relaxed max-w-xl mx-auto">
            {t('symptoms.subtitle')}
          </p>
        </Reveal>

        {/* ==================== DESKTOP FULL-WIDTH ORBITAL STAGE ==================== */}
        <div className="hidden lg:grid lg:grid-cols-12 items-center gap-8 xl:gap-10 min-h-[560px] xl:min-h-[590px] relative">
          {/* LEFT (7 cols): Live Full Clinical Info Card aligned edge-to-edge with Container */}
          <div
            id="symptom-panel"
            onMouseEnter={() => {
              isReadingPausedRef.current = true;
            }}
            onMouseLeave={() => {
              isReadingPausedRef.current = false;
            }}
            className="lg:col-span-7 flex items-center"
          >
            <Reveal yOffset={50} delay={0.08} className="w-full">
              <AnimatePresence mode="wait">
                <SymptomDetailPanel
                  key={`detail-${activeItem.key}`}
                  selectedKey={activeItem.key}
                  baseKey={activeBaseKey}
                  number={activeItem.number}
                  icon={ActiveIcon}
                  onAskDoctor={() => scrollToSection('faq')}
                  onBookWithSymptom={() => handleBookWithSymptom(activeItem)}
                />
              </AnimatePresence>
            </Reveal>
          </div>

          {/* RIGHT (5 cols): Curved Orbital Vertical Carousel */}
          <Reveal yOffset={50} delay={0.16} className="lg:col-span-5">
          <div
            role="region"
            aria-label={t('symptoms.title')}
            onMouseEnter={() => {
              isHoveredRef.current = true;
            }}
            onMouseLeave={() => {
              isHoveredRef.current = false;
            }}
            onPointerDown={handleStagePointerDown}
            onPointerMove={handleStagePointerMove}
            onPointerUp={handleStagePointerUp}
            onPointerCancel={handleStagePointerUp}
            className={cn(
              'relative h-[560px] xl:h-[590px] select-none touch-none overflow-hidden',
              isDraggingUI ? 'cursor-grabbing' : 'cursor-grab'
            )}
          >
            {/* Curved Dashed Orbital Track SVG (mathematically aligned to ARC_RADIUS = 460) */}
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
              viewBox="0 0 540 590"
              preserveAspectRatio="xMinYMid slice"
            >
              <defs>
                <linearGradient id="kinezoArcFade" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={ambient.arcStroke} stopOpacity="0" />
                  <stop offset="18%" stopColor={ambient.arcStroke} stopOpacity="0.22" />
                  <stop offset="50%" stopColor={ambient.arcStroke} stopOpacity="0.45" />
                  <stop offset="82%" stopColor={ambient.arcStroke} stopOpacity="0.22" />
                  <stop offset="100%" stopColor={ambient.arcStroke} stopOpacity="0" />
                </linearGradient>
                <linearGradient id="kinezoOuterArcFade" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={ambient.arcStroke} stopOpacity="0" />
                  <stop offset="50%" stopColor={ambient.arcStroke} stopOpacity="0.14" />
                  <stop offset="100%" stopColor={ambient.arcStroke} stopOpacity="0" />
                </linearGradient>
              </defs>
              {/* Subtle outer decorative echo arc */}
              <circle
                cx={52 + ARC_RADIUS}
                cy={295}
                r={ARC_RADIUS + 24}
                fill="none"
                stroke="url(#kinezoOuterArcFade)"
                strokeWidth="1"
              />
              {/* Main dashed orbital track passing dead-center through pill icons */}
              <circle
                cx={52 + ARC_RADIUS}
                cy={295}
                r={ARC_RADIUS}
                fill="none"
                stroke="url(#kinezoArcFade)"
                strokeWidth="1.6"
                strokeDasharray="6 8"
              />
            </svg>

            {/* Orbiting Symptom Pills */}
            {SYMPTOM_ITEMS.map((item, idx) => {
              const Icon = item.icon;
              const isActive = idx === activeIndex;
              const baseKey = `symptoms.items.${item.key}`;

              return (
                <button
                  key={item.key}
                  ref={(el) => {
                    pillRefs.current[idx] = el;
                  }}
                  id={`symptom-trigger-${item.key}`}
                  type="button"
                  aria-pressed={isActive}
                  aria-controls="symptom-panel"
                  onPointerDown={() => {
                    clickedIndexRef.current = idx;
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      selectAndCenter(idx);
                    } else if (e.key === 'ArrowDown') {
                      e.preventDefault();
                      stepCarousel(1);
                    } else if (e.key === 'ArrowUp') {
                      e.preventDefault();
                      stepCarousel(-1);
                    }
                  }}
                  className={cn(
                    'group absolute left-[16px] top-1/2 -mt-[41px] h-[82px] w-[calc(100%-28px)] max-w-[440px] rounded-full px-3.5 pr-5 flex items-center gap-3.5 text-left transition-[background-color,border-color,box-shadow,color] duration-300 will-change-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3ee0df]',
                    isDraggingUI ? 'cursor-grabbing' : 'cursor-pointer',
                    isActive
                      ? 'bg-[#0c2024]/95 border border-[#02B0AF]/55 shadow-[0_0_36px_rgba(2,176,175,0.24),0_14px_32px_rgba(0,0,0,0.45)]'
                      : 'bg-white/[0.04] hover:bg-white/[0.08] backdrop-blur-md border border-white/[0.1] hover:border-[#02B0AF]/35 shadow-[0_8px_24px_rgba(0,0,0,0.28)]'
                  )}
                >
                  {/* Circular Icon Badge (aligned dead-center on the dashed arc) */}
                  <div
                    className={cn(
                      'relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full transition-all duration-300',
                      isActive
                        ? 'bg-gradient-to-br from-[#02B0AF] via-[#019897] to-[#007e80] text-white shadow-[0_8px_20px_rgba(2,176,175,0.38)]'
                        : 'bg-white/[0.07] text-slate-300 group-hover:bg-[#02B0AF]/18 group-hover:text-[#3ee0df]'
                    )}
                  >
                    <Icon className="h-5 w-5 stroke-[2]" aria-hidden="true" />
                  </div>

                  {/* Pill Text */}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span
                        className={cn(
                          'text-[14.5px] xl:text-[15.5px] font-black tracking-tight leading-tight truncate transition-colors',
                          isActive ? 'text-white' : 'text-slate-300 group-hover:text-white'
                        )}
                      >
                        {t(`${baseKey}.shortTitle`)}
                      </span>
                    </div>
                    <p
                      className={cn(
                        'mt-0.5 text-[11.5px] font-semibold truncate transition-colors',
                        isActive ? 'text-[#3ee0df]' : 'text-slate-500 group-hover:text-slate-300'
                      )}
                    >
                      {t(`${baseKey}.badge`)}
                    </p>
                  </div>

                  {/* Right Number / Active Indicator */}
                  <span
                    className={cn(
                      'flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-extrabold tabular-nums transition-all duration-300',
                      isActive
                        ? 'bg-[#02B0AF]/20 text-[#3ee0df]'
                        : 'text-white/35 group-hover:text-[#3ee0df]'
                    )}
                  >
                    {isActive ? <ChevronRight className="h-4 w-4 stroke-[2.5]" /> : item.number}
                  </span>
                </button>
              );
            })}
          </div>
          </Reveal>
        </div>

        {/* ==================== MOBILE & TABLET LAYOUT ==================== */}
        <Reveal yOffset={42} delay={0.08} className="lg:hidden relative space-y-4">
          {/* Horizontal Swipeable Symptom Pills */}
          <div className="flex items-center gap-2.5 overflow-x-auto pb-2 snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {SYMPTOM_ITEMS.map((item, idx) => {
              const Icon = item.icon;
              const isActive = idx === activeIndex;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => selectAndCenter(idx)}
                  className={cn(
                    'snap-center shrink-0 inline-flex items-center gap-2.5 rounded-full px-3.5 py-2.5 text-left transition-all duration-200 cursor-pointer',
                    isActive
                      ? 'bg-[#0c2024] border border-[#02B0AF]/50 text-white shadow-[0_8px_24px_rgba(2,176,175,0.22)]'
                      : 'bg-white/[0.04] border border-white/[0.1] text-slate-300 hover:bg-white/[0.08]'
                  )}
                >
                  <span
                    className={cn(
                      'flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors',
                      isActive
                        ? 'bg-gradient-to-br from-[#02B0AF] to-[#008587] text-white'
                        : 'bg-white/[0.07] text-slate-300'
                    )}
                  >
                    <Icon className="h-4 w-4 stroke-[2]" aria-hidden="true" />
                  </span>
                  <div className="pr-1">
                    <div className="text-xs xs:text-[13px] font-black leading-tight whitespace-nowrap">
                      {t(`symptoms.items.${item.key}.shortTitle`)}
                    </div>
                    <div className="text-[10px] font-bold text-[#3ee0df] whitespace-nowrap">
                      {item.number}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active Detail Card on Mobile */}
          <AnimatePresence mode="wait">
            <SymptomDetailPanel
              key={`mobile-${activeItem.key}`}
              selectedKey={activeItem.key}
              baseKey={activeBaseKey}
              number={activeItem.number}
              icon={ActiveIcon}
              onAskDoctor={() => scrollToSection('faq')}
              onBookWithSymptom={() => handleBookWithSymptom(activeItem)}
            />
          </AnimatePresence>
        </Reveal>
      </Container>
    </section>
  );
}
