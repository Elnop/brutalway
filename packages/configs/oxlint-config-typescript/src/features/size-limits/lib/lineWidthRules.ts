import type { RuleMap } from '#src/features/size-limits/SizeLimitsTypes.ts';
import { SPLIT_SELECTORS } from '#src/features/size-limits/configs/SplitSelectorsConfig.ts';

const DECLARATION_START = String.raw`(?:(?:import|export)\b[^=]*\s)?\}?\s*`;
const MODULE_SPECIFIER = String.raw`from\s+['"][^'"]+['"]`;
const IMPORT_ATTRIBUTES = String.raw`(?:\s+with\s*\{[^}]*\})?`;
const MODULE_PATH_LINE = `^\\s*${DECLARATION_START}${MODULE_SPECIFIER}${IMPORT_ATTRIBUTES};?\\s*$`;

export function lineWidthRules(max: number): RuleMap {
  return {
    'line-width/max-len': ['error', { code: max, ignorePattern: MODULE_PATH_LINE }],
    'line-width/no-restricted-syntax': ['error', ...SPLIT_SELECTORS],
    'no-multi-str': 'error',
    'no-useless-concat': 'error',
    'prefer-template': 'error',
  };
}
