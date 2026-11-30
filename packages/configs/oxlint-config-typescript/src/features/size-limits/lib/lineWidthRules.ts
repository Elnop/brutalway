import type { RuleMap } from '#src/features/size-limits/SizeLimitsTypes.ts';
import { SPLIT_SELECTORS } from '#src/features/size-limits/configs/SplitSelectorsConfig.ts';

export function lineWidthRules(max: number): RuleMap {
  return {
    'line-width/max-len': ['error', { code: max }],
    'line-width/no-restricted-syntax': ['error', ...SPLIT_SELECTORS],
    'no-multi-str': 'error',
    'no-useless-concat': 'error',
    'prefer-template': 'error',
  };
}
