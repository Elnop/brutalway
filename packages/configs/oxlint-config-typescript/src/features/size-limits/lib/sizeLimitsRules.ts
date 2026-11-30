import { lineWidthRules } from '#src/features/size-limits/lib/lineWidthRules.ts';
import type { Limits } from '#src/features/levels/LevelsTypes.ts';
import { SIZE_RULES, SIZED_LIMITS } from '#src/features/size-limits/configs/SizeRulesConfig.ts';
import type { OptionKind } from '#src/features/size-limits/SizeLimitsTypes.ts';

function optionOf(kind: OptionKind, value: number): unknown {
  if (kind === 'counted') return { max: value, skipBlankLines: true, skipComments: true };
  if (kind === 'max') return { max: value };
  return value;
}

function countedRules(limits: Limits): Record<string, unknown> {
  return Object.fromEntries(
    SIZED_LIMITS.flatMap((key) => {
      const value = limits[key];
      if (value === undefined) return [];
      return [[SIZE_RULES[key].rule, ['error', optionOf(SIZE_RULES[key].kind, value)]]];
    }),
  );
}

export function sizeLimitsRules(limits: Limits): Record<string, unknown> {
  const width = limits.lineWidth === undefined ? {} : lineWidthRules(limits.lineWidth);
  return { ...countedRules(limits), ...width };
}
