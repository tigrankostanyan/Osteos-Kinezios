export interface ConsultationItem {
  id: string;
  youtubeUrl: string;
  youtubeId: string;
  titleKey: string;
  patientNameKey: string;
  diagnosisKey: string;
  duration: string;
  thumbnail: string;
  heightClass: string;
}

export const DEFAULT_YOUTUBE_URL =
  'https://www.youtube.com/watch?v=vxpeNCfKgus&list=RDvxpeNCfKgus&start_radio=1';

/**
 * Extracts and strictly validates an 11-character YouTube video ID.
 */
export function extractYouTubeId(urlOrId: string): string {
  if (!urlOrId) return 'vxpeNCfKgus';
  const trimmed = urlOrId.trim();
  const match = trimmed.match(
    /(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})/
  );
  if (match && match[1]) {
    return match[1];
  }
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) {
    return trimmed;
  }
  return 'vxpeNCfKgus';
}

const ALLOWED_YOUTUBE_HOSTS = new Set([
  'youtube.com',
  'www.youtube.com',
  'm.youtube.com',
  'youtu.be',
  'www.youtube-nocookie.com',
]);

export function safeExternalUrl(rawUrl?: string, fallback = DEFAULT_YOUTUBE_URL): string {
  try {
    const parsed = new URL((rawUrl || '').trim());
    if (
      parsed.protocol === 'https:' &&
      ALLOWED_YOUTUBE_HOSTS.has(parsed.hostname.toLowerCase())
    ) {
      return parsed.toString();
    }
  } catch {
    // invalid URL
  }
  return fallback;
}

export function safeThumbnailUrl(rawUrl?: string, fallback = ''): string {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) return fallback;

  // Allow Vite-bundled local relative asset paths (never protocol-relative // or traversal ..)
  if (trimmed.startsWith('/') && !trimmed.startsWith('//') && !trimmed.includes('..')) {
    return trimmed;
  }

  // Allow safe raster data URIs (exclude SVG/HTML)
  if (/^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(trimmed)) {
    return trimmed;
  }

  // Allow HTTPS image URLs only
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' && !parsed.username && !parsed.password) {
      return parsed.toString();
    }
  } catch {
    // invalid URL
  }
  return fallback;
}
