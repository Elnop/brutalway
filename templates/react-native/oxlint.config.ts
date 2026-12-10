import { i18nextConfig } from '@brutalway/oxlint-config-i18next';
import { reactNativeConfig } from '@brutalway/oxlint-config-react-native';
import { testingConfig } from '@brutalway/oxlint-config-testing';
import { typescriptConfig } from '@brutalway/oxlint-config-typescript';
import { defineConfig } from 'oxlint';

export default defineConfig({
  extends: [typescriptConfig(), reactNativeConfig, i18nextConfig, testingConfig],
  rules: {
    'no-restricted-imports': [
      'error',
      {
        patterns: [
          {
            regex: '^\\.\\.?/',
            message: 'No relative imports: use an alias (@/ or @test-support/).',
          },
        ],
      },
    ],
  },
  overrides: [
    { files: ['scripts/**'], env: { node: true } },
    { files: ['*.config.ts', 'scripts/**'], rules: { 'no-restricted-imports': 'off' } },
    {
      files: ['scripts/**'],
      rules: { 'no-console': 'off', 'fetch-placement/no-restricted-syntax': 'off' },
    },
  ],
});
