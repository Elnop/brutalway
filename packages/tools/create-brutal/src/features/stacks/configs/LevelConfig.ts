import type { StackOption } from '#src/shared/features/stack/StackTypes.ts';

export const LEVEL_OPTION: StackOption = {
  id: 'level',
  message: 'How strict should the lint be?',
  default: 'brutal',
  values: [
    { id: 'permissive', label: 'Permissive: architecture, dead code and bug rules, no size limit' },
    { id: 'rigorous', label: 'Rigorous: 50 lines per function, 300 per file, 120 columns' },
    { id: 'brutal', label: 'Brutal: 25 lines per function, 5 functions per file, 100 columns' },
  ],
  independent: true,
};
