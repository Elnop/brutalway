import { reactViteConfig } from '@brutalway/oxlint-config-react-vite';
import { tanstackQueryConfig } from '@brutalway/oxlint-config-tanstack-query';
import { typescriptConfig } from '@brutalway/oxlint-config-typescript';
import { defineConfig } from 'oxlint';

export default defineConfig({
  extends: [typescriptConfig(), reactViteConfig, tanstackQueryConfig],
  ignorePatterns: ['dist', 'dist-server'],
  overrides: [{ files: ['*.config.ts'], rules: { 'no-restricted-imports': 'off' } }],
  rules: {
    'no-restricted-imports': [
      'error',
      {
        patterns: [
          {
            regex: '^\\.\\.?/',
            message: 'Relative imports are not allowed: import through the @/ alias.',
          },
        ],
      },
    ],
  },
});
