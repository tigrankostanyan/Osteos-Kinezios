import { useEffect, useState } from 'react';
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
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [resolvedSrc]);

  if (failed) {
    const letter = (alt.trim()[0] || 'K').toUpperCase();
    return (
      <span
        role="img"
        aria-label={alt}
        className={`inline-flex items-center justify-center rounded-xl bg-gradient-to-br from-[#02B0AF] to-[#018786] text-white font-black text-base tracking-tight shadow-sm select-none ${className}`}
      >
        {letter}
      </span>
    );
  }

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
      data-no-global-fallback="1"
      onError={() => setFailed(true)}
      className={`object-contain select-none ${className}`}
      loading="eager"
      decoding="async"
    />
  );
}
