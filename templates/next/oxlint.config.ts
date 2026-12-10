import { i18nextConfig } from '@brutalway/oxlint-config-i18next';
import { nextConfig } from '@brutalway/oxlint-config-next';
import { testingConfig } from '@brutalway/oxlint-config-testing';
import { typescriptConfig } from '@brutalway/oxlint-config-typescript';
import { defineConfig } from 'oxlint';

export default defineConfig({
  extends: [typescriptConfig(), nextConfig, i18nextConfig, testingConfig],
  ignorePatterns: ['.next', 'next-env.d.ts'],
  rules: {
    'no-restricted-imports': [
      'error',
      {
        patterns: [
          {
            regex: '^\\.\\.?/',
            message: 'No relative imports: use an alias (@/, @test-support/ or @test-e2e/).',
          },
        ],
      },
    ],
  },
  overrides: [{ files: ['*.config.ts'], rules: { 'no-restricted-imports': 'off' } }],
});
