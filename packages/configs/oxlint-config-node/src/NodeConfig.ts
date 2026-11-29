import { typescriptConfig } from '@brutalway/oxlint-config-typescript';
import { defineConfig } from 'oxlint';
import type { OxlintConfig } from 'oxlint';
import messages from '#src/messages.json' with { type: 'json' };

export const nodeConfig: OxlintConfig = defineConfig({
  extends: [typescriptConfig],
  plugins: ['typescript', 'import', 'oxc', 'unicorn', 'node'],
  env: { node: true, es2024: true },
  rules: {
    'no-restricted-globals': [
      'error',
      {
        name: 'fetch',
        message: messages.fetchOutsideClient,
      },
    ],
    'no-restricted-imports': [
      'error',
      {
        patterns: [
          {
            regex: '^\\.\\.?/',
            message: messages.relativeImport,
          },
        ],
      },
    ],
  },
  overrides: [
    { files: ['**/*Client.ts', '**/*.test.ts'], rules: { 'no-restricted-globals': 'off' } },
    {
      files: ['**/*Client.ts'],
      rules: { 'file-named-after-export/file-named-after-export': 'off' },
    },
  ],
});
