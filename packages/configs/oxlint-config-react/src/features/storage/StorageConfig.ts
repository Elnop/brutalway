import type { DummyRuleMap, OxlintOverride } from 'oxlint';
import messages from '#src/messages.json' with { type: 'json' };

const STORAGE_MESSAGE = messages.storage;

export const storageRules: DummyRuleMap = {
  'no-restricted-globals': [
    'error',
    { name: 'localStorage', message: STORAGE_MESSAGE },
    { name: 'sessionStorage', message: STORAGE_MESSAGE },
  ],
};

export const storageOverrides: OxlintOverride[] = [
  { files: ['**/*Storage.ts'], rules: { 'no-restricted-globals': 'off' } },
];
