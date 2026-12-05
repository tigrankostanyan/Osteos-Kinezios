import { Users, Calendar, Trophy, MapPin } from 'lucide-react';
import type { StatItemConfig } from '@/types';

export const STATS_ITEMS: ReadonlyArray<StatItemConfig> = [
  {
    id: 'stat1',
    numericValue: 95,
    suffix: '%',
    labelKey: 'stats.stat1.label',
    icon: Users,
  },
  {
    id: 'stat2',
    numericValue: 500,
    suffix: '+',
    labelKey: 'stats.stat2.label',
    icon: Calendar,
  },
  {
    id: 'stat3',
    numericValue: 10,
    suffix: '+',
    labelKey: 'stats.stat3.label',
    icon: Trophy,
  },
  {
    id: 'stat4',
    valueKey: 'stats.stat4.value',
    labelKey: 'stats.stat4.label',
    icon: MapPin,
  },
];
