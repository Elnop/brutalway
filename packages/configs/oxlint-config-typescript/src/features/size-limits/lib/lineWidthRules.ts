import { DEFAULT_TAB_WIDTH } from '#src/shared/features/levels/LevelsConfig.ts';
import type { RuleMap } from '#src/features/size-limits/SizeLimitsTypes.ts';
import { SPLIT_SELECTORS } from '#src/features/size-limits/configs/SplitSelectorsConfig.ts';

const QUOTED_PATH = String.raw`['"][^'"]+['"]`;
const DECLARATION_START = String.raw`(?:(?:import|export)\b[^=]*\s\}?|\})\s*`;
const IMPORT_ATTRIBUTES = String.raw`(?:\s+with\s*\{[^}]*\})?`;
const FROM_LINE = `${DECLARATION_START}from\\s+${QUOTED_PATH}${IMPORT_ATTRIBUTES}`;
const SIDE_EFFECT_LINE = `import\\s*${QUOTED_PATH}`;
const MODULE_STRING = String.raw`['"][^'"\s]+['"]`;
const MODULE_PATH_STRING = String.raw`['"](?:[@#~.]|[\w-]+/)[^'"\s:]*/[^'"\s:]*['"]`;
const LOAD_CALL = String.raw`(?:await\s+)?(?:require|import)\(\s*${MODULE_STRING}\s*\)`;
const MOCK_FACTORY = String.raw`(?:async\s*)?\(\)\s*=>\s*${LOAD_CALL}`;
const MOCK_CALL = String.raw`(?:jest|vi)\.mock\(\s*${MODULE_STRING}\s*,\s*${MOCK_FACTORY}\s*\)`;
const MOCK_PIECES = `${MOCK_CALL}|${MODULE_PATH_STRING},|${LOAD_CALL},?`;
const MODULE_PATH_LINE = `^\\s*(?:${FROM_LINE}|${SIDE_EFFECT_LINE}|${MOCK_PIECES});?\\s*$`;

export function lineWidthRules(max: number, tabWidth = DEFAULT_TAB_WIDTH): RuleMap {
  return {
    'line-width/max-len': ['error', { code: max, tabWidth, ignorePattern: MODULE_PATH_LINE }],
    'line-width/no-restricted-syntax': ['error', ...SPLIT_SELECTORS],
    'no-multi-str': 'error',
    'no-useless-concat': 'error',
    'prefer-template': 'error',
  };
}
