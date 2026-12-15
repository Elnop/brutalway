import { lineWidthRules } from '#src/features/size-limits/lib/lineWidthRules.ts';
import type { Limits } from '#src/shared/features/levels/LevelsTypes.ts';
import { SIZE_RULES, SIZED_LIMITS } from '#src/features/size-limits/configs/SizeRulesConfig.ts';
import type { OptionKind, RuleMap, RuleOption } from '#src/features/size-limits/SizeLimitsTypes.ts';

function optionOf(kind: OptionKind, value: number): RuleOption {
  if (kind === 'counted') return { max: value, skipBlankLines: true, skipComments: true };
  if (kind === 'max') return { max: value };
  return value;
}

function countedRules(limits: Limits): RuleMap {
  return Object.fromEntries(
    SIZED_LIMITS.flatMap((key) => {
      const value = limits[key];
      if (value === undefined) return [];
      return [[SIZE_RULES[key].rule, ['error', optionOf(SIZE_RULES[key].kind, value)]]];
    }),
  );
}

export function sizeLimitsRules(limits: Limits, tabWidth?: number): RuleMap {
  const width = limits.lineWidth === undefined ? {} : lineWidthRules(limits.lineWidth, tabWidth);
  return { ...countedRules(limits), ...width };
}
