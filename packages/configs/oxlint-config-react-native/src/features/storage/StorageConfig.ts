import type { DummyRuleMap, OxlintOverride } from 'oxlint';

export const storageRules: DummyRuleMap = {
  'storage-placement/no-restricted-syntax': [
    'error',
    {
      selector: "ImportDeclaration[source.value='@react-native-async-storage/async-storage']",
      message: 'Only an xStorage.ts file uses AsyncStorage: move this import into that file.',
    },
  ],
};

export const storageOverrides: OxlintOverride[] = [
  {
    files: ['**/*Storage.ts', '**/*.test.ts', '**/*.test.tsx'],
    rules: { 'storage-placement/no-restricted-syntax': 'off' },
  },
];
