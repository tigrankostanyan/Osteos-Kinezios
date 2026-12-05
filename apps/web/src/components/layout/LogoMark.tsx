import { DEFAULT_MEDIA_URLS } from '@/lib/apiClient';

const kinezoLogo = DEFAULT_MEDIA_URLS.logo;

interface LogoMarkProps {
  className?: string;
  alt?: string;
  src?: string;
}

export function LogoMark({
  className = 'h-9 w-9',
  alt = 'KINEZO Logo',
  src,
}: LogoMarkProps) {
  const resolvedSrc = src || kinezoLogo;
  const isDefaultLogo = resolvedSrc === '/images/site_settings/kinezo-logo.webp';
  return (
    <img
      src={isDefaultLogo ? '/images/site_settings/kinezo-logo-sm.webp' : resolvedSrc}
      srcSet={
        isDefaultLogo
          ? '/images/site_settings/kinezo-logo-sm.webp 72w, /images/site_settings/kinezo-logo.webp 128w'
          : undefined
      }
      sizes={isDefaultLogo ? '36px' : undefined}
      alt={alt}
      width={36}
      height={36}
      className={`object-contain select-none ${className}`}
      loading="eager"
      decoding="async"
    />
  );
}
