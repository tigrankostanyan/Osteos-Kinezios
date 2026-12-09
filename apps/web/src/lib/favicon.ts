/**
 * Dynamically updates the browser tab favicon and Apple touch icon
 * whenever the site logo is loaded or updated from the Admin panel.
 */
export function syncFavicon(logoUrl: string | null | undefined): void {
  if (typeof document === 'undefined' || !logoUrl) return;
  const trimmed = logoUrl.trim();
  if (!trimmed || trimmed.startsWith('data:image/svg+xml')) return;

  const iconSelectors = [
    'link[rel="icon"]',
    'link[rel="shortcut icon"]',
    'link[rel="apple-touch-icon"]',
  ];

  let updatedAny = false;
  for (const selector of iconSelectors) {
    const links = document.querySelectorAll<HTMLLinkElement>(selector);
    links.forEach((link) => {
      if (link.getAttribute('href') !== trimmed) {
        link.href = trimmed;
        if (trimmed.endsWith('.webp')) {
          link.type = 'image/webp';
        } else if (trimmed.endsWith('.svg')) {
          link.type = 'image/svg+xml';
        } else if (trimmed.endsWith('.jpg') || trimmed.endsWith('.jpeg')) {
          link.type = 'image/jpeg';
        } else {
          link.type = 'image/png';
        }
      }
      updatedAny = true;
    });
  }

  if (!updatedAny && document.head) {
    const link = document.createElement('link');
    link.rel = 'icon';
    link.href = trimmed;
    document.head.appendChild(link);
  }
}
