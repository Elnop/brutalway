import type { Limits } from '#src/shared/features/levels/LevelsTypes.ts';
import {
  SIZE_RULES,
  TEST_EXEMPT_LIMITS,
  TEST_FILES,
} from '#src/features/size-limits/configs/SizeRulesConfig.ts';

type FileOverride = { files: string[]; rules: Record<string, 'off'> };

export function testFileOverride(limits: Limits): FileOverride[] {
  const rules = TEST_EXEMPT_LIMITS.filter((key) => limits[key] !== undefined).map(
    (key) => [SIZE_RULES[key].rule, 'off'] as const,
  );
  if (rules.length === 0) return [];
  return [{ files: TEST_FILES, rules: Object.fromEntries(rules) }];
}
