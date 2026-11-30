import type { SizedLimit, SizeRule } from '#src/features/size-limits/SizeLimitsTypes.ts';

export const SIZE_RULES: Record<SizedLimit, SizeRule> = {
  functionLines: { rule: 'max-lines-per-function', kind: 'counted' },
  fileLines: { rule: 'max-lines', kind: 'counted' },
  functionsPerFile: { rule: 'function-size/max-functions', kind: 'max' },
  variablesPerFunction: { rule: 'function-size/max-variables', kind: 'max' },
  depth: { rule: 'max-depth', kind: 'number' },
  nestedCallbacks: { rule: 'max-nested-callbacks', kind: 'number' },
  cognitiveComplexity: { rule: 'sonarjs/cognitive-complexity', kind: 'number' },
  params: { rule: 'max-params', kind: 'number' },
};

export const SIZED_LIMITS: SizedLimit[] = [
  'functionLines',
  'fileLines',
  'functionsPerFile',
  'variablesPerFunction',
  'depth',
  'nestedCallbacks',
  'cognitiveComplexity',
  'params',
];

export const TEST_FILES = ['**/*.test.ts', '**/*.test.tsx', '**/*.spec.ts', 'test/e2e/**'];

export const TEST_EXEMPT_LIMITS: SizedLimit[] = [
  'functionLines',
  'variablesPerFunction',
  'fileLines',
];
