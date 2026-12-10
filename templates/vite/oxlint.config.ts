import { i18nextConfig } from '@brutalway/oxlint-config-i18next';
import { reactViteConfig } from '@brutalway/oxlint-config-react-vite';
import { testingConfig } from '@brutalway/oxlint-config-testing';
import { typescriptConfig } from '@brutalway/oxlint-config-typescript';
import { defineConfig } from 'oxlint';

export default defineConfig({
  extends: [typescriptConfig(), reactViteConfig, i18nextConfig, testingConfig],
  ignorePatterns: ['dist'],
  overrides: [{ files: ['*.config.ts'], rules: { 'no-restricted-imports': 'off' } }],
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
});
