import { fileURLToPath } from 'node:url';
import { defineConfig } from 'oxlint';
import type { OxlintConfig } from 'oxlint';

export const testingConfig: OxlintConfig = defineConfig({
  jsPlugins: [
    { name: 'testing', specifier: fileURLToPath(new URL('./plugin.js', import.meta.url)) },
  ],
  overrides: [
    {
      files: ['test/**', 'jest.setup.ts', 'vitest.setup.ts'],
      rules: {
        'testing/mocked-source-uses-double': 'error',
        'testing/no-partial-mock': 'error',
      },
    },
    {
      files: ['test/support/mocks/**'],
      rules: { 'testing/double-types-its-source': 'error' },
    },
  ],
});
