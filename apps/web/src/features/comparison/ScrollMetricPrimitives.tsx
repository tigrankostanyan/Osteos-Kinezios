import { useEffect, useState } from 'react';
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from 'framer-motion';

function clamp01(v: number) {
  return Math.max(0, Math.min(1, v));
}

export function ScrollNumberText({
  value,
  progress,
  startAt = 0.08,
  endAt = 0.96,
}: {
  value: string;
  progress: MotionValue<number>;
  startAt?: number;
  endAt?: number;
}) {
  const prefersReducedMotion = useReducedMotion();

  const match = value.match(/^([^\d]*)(\d[\d,\s]*)(.*)$/);
  const prefix = match?.[1] ?? '';
  const rawNum = match?.[2] ?? '';
  const suffix = match?.[3] ?? '';
  const target = rawNum ? Number(rawNum.replace(/[,\s]/g, '')) : NaN;
  const hasCommas = rawNum.includes(',');

  const computeValue = (p: number) => {
    if (!Number.isFinite(target)) return 0;
    if (prefersReducedMotion) return target;
    const normalized = clamp01((p - startAt) / (endAt - startAt));
    return Math.round(target * normalized);
  };

  const [display, setDisplay] = useState<number>(() => computeValue(progress.get()));

  useEffect(() => {
    setDisplay(computeValue(progress.get()));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target, prefersReducedMotion]);

  useMotionValueEvent(progress, 'change', (latest) => {
    if (!Number.isFinite(target)) return;
    setDisplay(computeValue(latest));
  });

  if (!match || !Number.isFinite(target)) {
    return <span>{value}</span>;
  }

  const formatted = hasCommas ? display.toLocaleString('en-US') : String(display);
  return (
    <span className="tabular-nums">
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}

export function ScrollProgressBar({
  targetPercent,
  progress,
  startAt = 0.14,
  endAt = 0.96,
  className,
}: {
  targetPercent: number;
  progress: MotionValue<number>;
  startAt?: number;
  endAt?: number;
  className: string;
}) {
  const prefersReducedMotion = useReducedMotion();
  const scaleX = useTransform(progress, [startAt, endAt], [0, 1]);

  return (
    <motion.div
      style={{
        width: `${targetPercent}%`,
        scaleX: prefersReducedMotion ? 1 : scaleX,
      }}
      className={`h-full origin-left rounded-full will-change-transform ${className}`}
    />
  );
}
