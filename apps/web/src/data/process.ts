import { ClipboardList, SlidersHorizontal, Activity, ShieldCheck } from 'lucide-react';
import type { ProcessStepConfig } from '@/types';

export const PROCESS_STEPS: ReadonlyArray<ProcessStepConfig> = [
  {
    id: 'consultation',
    stepNumber: '1',
    icon: ClipboardList,
    titleKey: 'process.steps.consultation.title',
    descKey: 'process.steps.consultation.desc',
    pointKeys: [
      'process.steps.consultation.p1',
      'process.steps.consultation.p2',
      'process.steps.consultation.p3',
      'process.steps.consultation.p4',
    ],
    actionTitleKey: 'process.steps.consultation.actionTitle',
    actionDescKey: 'process.steps.consultation.actionDesc',
    pillKey: 'process.steps.consultation.pill',
  },
  {
    id: 'program',
    stepNumber: '2',
    icon: SlidersHorizontal,
    titleKey: 'process.steps.program.title',
    descKey: 'process.steps.program.desc',
    pointKeys: [
      'process.steps.program.p1',
      'process.steps.program.p2',
      'process.steps.program.p3',
      'process.steps.program.p4',
    ],
    actionTitleKey: 'process.steps.program.actionTitle',
    actionDescKey: 'process.steps.program.actionDesc',
    pillKey: 'process.steps.program.pill',
  },
  {
    id: 'treatment',
    stepNumber: '3',
    icon: Activity,
    titleKey: 'process.steps.treatment.title',
    descKey: 'process.steps.treatment.desc',
    pointKeys: [
      'process.steps.treatment.p1',
      'process.steps.treatment.p2',
      'process.steps.treatment.p3',
      'process.steps.treatment.p4',
    ],
    actionTitleKey: 'process.steps.treatment.actionTitle',
    actionDescKey: 'process.steps.treatment.actionDesc',
    pillKey: 'process.steps.treatment.pill',
  },
  {
    id: 'prevention',
    stepNumber: '4',
    icon: ShieldCheck,
    titleKey: 'process.steps.prevention.title',
    descKey: 'process.steps.prevention.desc',
    pointKeys: [
      'process.steps.prevention.p1',
      'process.steps.prevention.p2',
      'process.steps.prevention.p3',
      'process.steps.prevention.p4',
    ],
    actionTitleKey: 'process.steps.prevention.actionTitle',
    actionDescKey: 'process.steps.prevention.actionDesc',
    pillKey: 'process.steps.prevention.pill',
  },
];
