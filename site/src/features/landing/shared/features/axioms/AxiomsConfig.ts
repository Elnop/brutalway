import boundedDetail from '@/features/landing/shared/features/axioms/bounded.md?raw';
import reproducibleDetail from '@/features/landing/shared/features/axioms/reproducible.md?raw';
import unifiedDetail from '@/features/landing/shared/features/axioms/unified.md?raw';
import teachingDetail from '@/features/landing/shared/features/axioms/teaching.md?raw';
import atomicDetail from '@/features/landing/shared/features/axioms/atomic.md?raw';
import legibleDetail from '@/features/landing/shared/features/axioms/legible.md?raw';
import type { Axiom } from '@/features/landing/shared/features/axioms/AxiomsTypes.ts';

export const AXIOMS: Axiom[] = [
  {
    letter: 'B',
    name: 'Bounded',
    motto: 'Siblings never know each other.',
    detail: boundedDetail.trim(),
    tone: 'yellow',
  },
  {
    letter: 'R',
    name: 'Reproducible',
    motto: 'A convention that no program checks does not exist.',
    detail: reproducibleDetail.trim(),
    tone: 'pink',
  },
  {
    letter: 'U',
    name: 'Unified',
    motto: 'One way to write each thing.',
    detail: unifiedDetail.trim(),
    tone: 'blue',
  },
  {
    letter: 'T',
    name: 'Teaching',
    motto: 'The error says what to change.',
    detail: teachingDetail.trim(),
    tone: 'paper',
  },
  {
    letter: 'A',
    name: 'Atomic',
    motto: 'One unit, one thing.',
    detail: atomicDetail.trim(),
    tone: 'pink',
  },
  {
    letter: 'L',
    name: 'Legible',
    motto: 'The name gives the path, the path gives the content.',
    detail: legibleDetail.trim(),
    tone: 'yellow',
  },
];
