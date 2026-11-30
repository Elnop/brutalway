import type { Limits } from '#src/features/levels/LevelsTypes.ts';

export type SizedLimit = Exclude<keyof Limits, 'lineWidth'>;

export type OptionKind = 'counted' | 'max' | 'number';

export type SizeRule = { rule: string; kind: OptionKind };
