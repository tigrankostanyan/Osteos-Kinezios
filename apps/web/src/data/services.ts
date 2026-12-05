import {
  Activity,
  HeartPulse,
  Sparkles,
  UserCheck,
  Bone,
  Brain,
  Dumbbell,
  Stethoscope,
} from 'lucide-react';
import type { ServiceItemConfig } from '@/types';

export const SERVICES_ITEMS: ReadonlyArray<ServiceItemConfig> = [
  {
    id: 'kinesitherapy',
    icon: Activity,
    titleKey: 'services.items.kinesitherapy.title',
    descKey: 'services.items.kinesitherapy.desc',
    badgeKey: 'services.items.kinesitherapy.badge',
  },
  {
    id: 'rehabilitation',
    icon: HeartPulse,
    titleKey: 'services.items.rehabilitation.title',
    descKey: 'services.items.rehabilitation.desc',
    badgeKey: 'services.items.rehabilitation.badge',
  },
  {
    id: 'massage',
    icon: Sparkles,
    titleKey: 'services.items.massage.title',
    descKey: 'services.items.massage.desc',
    badgeKey: 'services.items.massage.badge',
  },
  {
    id: 'posture',
    icon: UserCheck,
    titleKey: 'services.items.posture.title',
    descKey: 'services.items.posture.desc',
    badgeKey: 'services.items.posture.badge',
  },
  {
    id: 'spine',
    icon: Bone,
    titleKey: 'services.items.spine.title',
    descKey: 'services.items.spine.desc',
    badgeKey: 'services.items.spine.badge',
  },
  {
    id: 'neurology',
    icon: Brain,
    titleKey: 'services.items.neurology.title',
    descKey: 'services.items.neurology.desc',
    badgeKey: 'services.items.neurology.badge',
  },
  {
    id: 'sports',
    icon: Dumbbell,
    titleKey: 'services.items.sports.title',
    descKey: 'services.items.sports.desc',
    badgeKey: 'services.items.sports.badge',
  },
  {
    id: 'diagnostics',
    icon: Stethoscope,
    titleKey: 'services.items.diagnostics.title',
    descKey: 'services.items.diagnostics.desc',
    badgeKey: 'services.items.diagnostics.badge',
  },
];
