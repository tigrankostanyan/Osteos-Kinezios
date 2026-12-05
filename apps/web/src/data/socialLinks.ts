import { Instagram, Facebook, Youtube, Linkedin } from 'lucide-react';
import type { SocialLinkConfig } from '@/types';

export const SOCIAL_LINKS: ReadonlyArray<SocialLinkConfig> = [
  {
    id: 'facebook',
    label: 'Facebook',
    href: 'https://facebook.com',
    icon: Facebook,
  },
  {
    id: 'instagram',
    label: 'Instagram',
    href: 'https://instagram.com',
    icon: Instagram,
  },
  {
    id: 'youtube',
    label: 'YouTube',
    href: 'https://youtube.com',
    icon: Youtube,
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    href: 'https://linkedin.com',
    icon: Linkedin,
  },
];
