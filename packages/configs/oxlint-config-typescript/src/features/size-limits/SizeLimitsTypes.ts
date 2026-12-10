import type { OxlintConfig } from 'oxlint';
import type { Limits } from '#src/shared/features/levels/LevelsTypes.ts';

export type SizedLimit = Exclude<keyof Limits, 'lineWidth'>;

export type OptionKind = 'counted' | 'max' | 'number';

export type SizeRule = { rule: string; kind: OptionKind };

export type RuleMap = NonNullable<OxlintConfig['rules']>;

export type RuleOption = number | { max: number; skipBlankLines?: boolean; skipComments?: boolean };
