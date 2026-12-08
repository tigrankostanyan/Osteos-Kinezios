import { useEffect, useState } from 'react';
import { apiRequest, resolveMediaUrl } from '@/lib/apiClient';

interface PublicBrandState {
  logo: string;
  brandName: string;
}

let cachedBrand: PublicBrandState | null = null;

export function usePublicBrand(): PublicBrandState {
  const [brand, setBrand] = useState<PublicBrandState>(
    () => cachedBrand ?? { logo: '', brandName: '' },
  );

  useEffect(() => {
    let cancelled = false;
    apiRequest<{
      settings?: { brandName?: string };
      media?: { logo?: string };
    }>('/api/v1/site-settings')
      .then((data) => {
        if (cancelled) return;
        const next: PublicBrandState = {
          logo: data.media?.logo ? resolveMediaUrl(data.media.logo) : '',
          brandName: typeof data.settings?.brandName === 'string' ? data.settings.brandName : '',
        };
        cachedBrand = next;
        setBrand(next);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, []);

  return brand;
}
