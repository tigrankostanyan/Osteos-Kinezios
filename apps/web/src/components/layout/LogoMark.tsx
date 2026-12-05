import { DEFAULT_MEDIA_URLS, resolveMediaUrl } from '@/lib/apiClient';

const kinezoLogo = DEFAULT_MEDIA_URLS.logo;
const kinezoLogoSm = resolveMediaUrl('/images/site_settings/kinezo-logo-sm.webp');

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
  const isDefaultLogo = resolvedSrc === kinezoLogo;
  return (
    <img
      src={isDefaultLogo ? kinezoLogoSm : resolvedSrc}
      srcSet={
        isDefaultLogo
          ? `${kinezoLogoSm} 72w, ${kinezoLogo} 128w`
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
