import type { AdminSiteSettings } from '@/features/admin/types';

export type SectionTabId = 'hero' | 'diagnostic' | 'comparison' | 'about' | 'contacts';

export type UpdateFieldFn = <K extends keyof AdminSiteSettings>(
  key: K,
  value: AdminSiteSettings[K],
) => void;

export const INLINE_INPUT_CLASS =
  'w-full rounded-xl border border-dashed border-teal-300/90 bg-white/85 px-3 py-1.5 text-inherit font-inherit focus:border-solid focus:border-[#02B0AF] focus:bg-white focus:outline-none transition-colors';

export const DARK_INLINE_INPUT_CLASS =
  'w-full rounded-xl border border-dashed border-white/35 bg-white/10 px-3 py-1.5 text-white placeholder:text-white/50 focus:border-solid focus:border-white focus:bg-white/15 focus:outline-none transition-colors';
