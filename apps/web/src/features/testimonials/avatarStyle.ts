const AVATAR_BG_PALETTE = [
  '#38C6C5', // soft teal
  '#60A5FA', // soft sky
  '#A78BFA', // soft lavender
  '#F472B6', // soft pink
  '#34D399', // soft mint
  '#FBB040', // soft amber
  '#818CF8', // soft periwinkle
  '#FB7185', // soft coral
  '#38BDF8', // soft cyan
  '#5CC6A4', // soft seafoam
  '#C084FC', // soft lilac
  '#F59E6C', // soft peach
] as const;

export function getInitialAvatarStyle(seed: string): {
  initial: string;
  backgroundColor: string;
} {
  const trimmed = seed.trim();
  const initial = trimmed ? Array.from(trimmed)[0].toUpperCase() : '?';
  let hash = 0;
  for (let i = 0; i < trimmed.length; i += 1) {
    hash = (hash * 31 + trimmed.charCodeAt(i)) >>> 0;
  }
  const backgroundColor = AVATAR_BG_PALETTE[hash % AVATAR_BG_PALETTE.length];
  return { initial, backgroundColor };
}
