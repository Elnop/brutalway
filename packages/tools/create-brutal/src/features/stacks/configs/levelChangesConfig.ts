import { readText } from '#src/features/stacks/lib/readText.ts';
import type { StackChange } from '#src/shared/features/stack/StackTypes.ts';

const BRUTAL_LIMITS = readText('levels/limits-brutal.txt');
const RIGOROUS_LIMITS = readText('levels/limits-rigorous.txt');
const VERIFICATIONS = 'docs/reference/verifications.md';

export const LEVEL_CHANGES: StackChange[] = [
  {
    when: { level: 'rigorous' },
    edits: [
      {
        file: 'oxlint.config.ts',
        replace: 'typescriptConfig()',
        with: "typescriptConfig('rigorous')",
      },
      { file: VERIFICATIONS, replace: BRUTAL_LIMITS, with: RIGOROUS_LIMITS },
    ],
  },
  {
    when: { level: 'permissive' },
    edits: [
      {
        file: 'oxlint.config.ts',
        replace: 'typescriptConfig()',
        with: "typescriptConfig('permissive')",
      },
      { file: VERIFICATIONS, replace: BRUTAL_LIMITS, with: '' },
    ],
  },
];
