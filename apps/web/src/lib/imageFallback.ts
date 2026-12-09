const GENERIC_IMAGE_PLACEHOLDER =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 300' preserveAspectRatio='xMidYMid slice'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0%25' stop-color='%23EDF8F8'/%3E%3Cstop offset='100%25' stop-color='%23DDF1F1'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='400' height='300' fill='url(%23g)'/%3E%3Cg transform='translate(172 122)' fill='none' stroke='%2302B0AF' stroke-opacity='0.45' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'%3E%3Crect x='2' y='6' width='52' height='44' rx='8'/%3E%3Ccircle cx='18' cy='21' r='5'/%3E%3Cpath d='M54 36L40 22 14 48'/%3E%3C/g%3E%3C/svg%3E";

function makeAvatarPlaceholder(altText: string): string {
  const words = altText
    .replace(/[^a-zA-Z\u0531-\u0587\u0400-\u04FF0-9\s]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  const initials =
    words.length >= 2
      ? `${words[0][0]}${words[1][0]}`.toUpperCase()
      : words.length === 1
        ? words[0].slice(0, 2).toUpperCase()
        : '';

  if (initials) {
    const encoded = encodeURIComponent(initials);
    return `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Cdefs%3E%3ClinearGradient id='a' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0%25' stop-color='%2302B0AF'/%3E%3Cstop offset='100%25' stop-color='%23018786'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='64' height='64' rx='32' fill='url(%23a)'/%3E%3Ctext x='50%25' y='53%25' dominant-baseline='middle' text-anchor='middle' fill='%23FFFFFF' font-family='system-ui,-apple-system,sans-serif' font-size='22' font-weight='800'%3E${encoded}%3C/text%3E%3C/svg%3E`;
  }

  return "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='32' fill='%23E6F7F7'/%3E%3Ccircle cx='32' cy='25' r='11' fill='%2302B0AF'/%3E%3Cpath d='M14 54c2.8-9.5 10.1-15 18-15s15.2 5.5 18 15' fill='%2302B0AF'/%3E%3C/svg%3E";
}

let installed = false;

/**
 * Installs a single capture-phase `error` listener so any broken <img> across
 * the public site or Admin panel gracefully swaps to a clean SVG placeholder
 * (initials badge for rounded avatars, subtle themed card for photos) instead
 * of displaying the browser's broken-image icon and truncated alt text.
 */
export function installGlobalImageFallback(): void {
  if (installed || typeof window === 'undefined') return;
  installed = true;

  window.addEventListener(
    'error',
    (event) => {
      const target = event.target;
      if (!(target instanceof HTMLImageElement)) return;
      if (target.dataset.noGlobalFallback === '1') return;

      const currentSrc = target.getAttribute('src') || '';
      if (!currentSrc || currentSrc.startsWith('data:image/svg+xml')) return;
      if (target.dataset.fallbackForSrc === currentSrc) return;

      target.dataset.fallbackForSrc = currentSrc;
      target.removeAttribute('srcset');

      const cls = target.className || '';
      const isAvatar =
        cls.includes('rounded-full') ||
        (target.width > 0 && target.width <= 64 && target.height > 0 && target.height <= 64);

      target.src = isAvatar
        ? makeAvatarPlaceholder(target.alt || '')
        : GENERIC_IMAGE_PLACEHOLDER;
    },
    true
  );
}
