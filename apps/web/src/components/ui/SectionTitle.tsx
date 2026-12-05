import { cn } from '@/lib/cn';

interface SectionTitleProps {
  text?: string;
  lead?: string;
  accent?: string;
  accentWords?: number;
  tone?: 'light' | 'dark';
  className?: string;
}

/**
 * Unified section heading across the entire site:
 * - Bold `font-black` (900) with generous Armenian-safe line-height (`leading-[1.4]`)
 *   so ascenders and descenders never collide across wrapped lines.
 * - Consistent two-tone hierarchy pairing dark ink (`#0c232c`) with the active
 *   brand teal (`#02B0AF`) — or white + soft gold on dark/teal surfaces.
 */
export function SectionTitle({
  text,
  lead,
  accent,
  accentWords = 1,
  tone = 'light',
  className,
}: SectionTitleProps) {
  let leadText = lead ?? '';
  let accentText = accent ?? '';

  if (text !== undefined && lead === undefined && accent === undefined) {
    const words = text.trim().split(/\s+/).filter(Boolean);
    if (words.length <= 1) {
      leadText = '';
      accentText = words[0] ?? '';
    } else {
      const splitCount = Math.min(Math.max(accentWords, 1), words.length - 1);
      leadText = words.slice(0, words.length - splitCount).join(' ');
      accentText = words.slice(words.length - splitCount).join(' ');
    }
  }

  const baseColor = tone === 'dark' ? 'text-white' : 'text-[#0c232c]';
  const accentColor = tone === 'dark' ? 'text-[#3ee0df]' : 'text-[#007675]';

  return (
    <h2
      className={cn(
        'text-[22px] xs:text-[28px] sm:text-4xl lg:text-[44px] font-black tracking-[-0.02em] leading-[1.36] sm:leading-[1.36] break-words',
        baseColor,
        className
      )}
    >
      {leadText && <span>{leadText}</span>}
      {leadText && accentText && ' '}
      {accentText && <span className={accentColor}>{accentText}</span>}
    </h2>
  );
}
