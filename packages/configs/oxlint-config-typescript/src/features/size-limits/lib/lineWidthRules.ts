import type { RuleMap } from '#src/features/size-limits/SizeLimitsTypes.ts';
import { SPLIT_SELECTORS } from '#src/features/size-limits/configs/SplitSelectorsConfig.ts';

const QUOTED_PATH = String.raw`['"][^'"]+['"]`;
const DECLARATION_START = String.raw`(?:(?:import|export)\b[^=]*\s\}?|\})\s*`;
const IMPORT_ATTRIBUTES = String.raw`(?:\s+with\s*\{[^}]*\})?`;
const FROM_LINE = `${DECLARATION_START}from\\s+${QUOTED_PATH}${IMPORT_ATTRIBUTES}`;
const SIDE_EFFECT_LINE = `import\\s*${QUOTED_PATH}`;
const MODULE_PATH_LINE = `^\\s*(?:${FROM_LINE}|${SIDE_EFFECT_LINE});?\\s*$`;

export function lineWidthRules(max: number): RuleMap {
  return {
    'line-width/max-len': ['error', { code: max, ignorePattern: MODULE_PATH_LINE }],
    'line-width/no-restricted-syntax': ['error', ...SPLIT_SELECTORS],
    'no-multi-str': 'error',
    'no-useless-concat': 'error',
    'prefer-template': 'error',
  };
}
