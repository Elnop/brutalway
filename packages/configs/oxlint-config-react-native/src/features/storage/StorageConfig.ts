import type { DummyRuleMap, OxlintOverride } from 'oxlint';
import messages from '#src/messages.json' with { type: 'json' };

export const storageRules: DummyRuleMap = {
  'storage-placement/no-restricted-syntax': [
    'error',
    {
      selector: "ImportDeclaration[source.value='@react-native-async-storage/async-storage']",
      message: messages.storage,
    },
  ],
};

export const storageOverrides: OxlintOverride[] = [
  {
    files: ['**/*Storage.ts', '**/*.test.ts', '**/*.test.tsx'],
    rules: { 'storage-placement/no-restricted-syntax': 'off' },
  },
];
