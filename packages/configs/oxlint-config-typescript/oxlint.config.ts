import { nodeTestConfig } from '@brutalway/oxlint-config-node-test';
import { defineConfig } from 'oxlint';
import { lineWidthConfig } from '#src/LineWidthConfig.ts';
import { typescriptConfig } from '#src/TypescriptConfig.ts';

export default defineConfig({
  extends: [typescriptConfig, nodeTestConfig, lineWidthConfig],
  plugins: ['typescript', 'import', 'oxc', 'unicorn', 'node'],
  env: { node: true, es2024: true },
  rules: {
    'no-restricted-imports': [
      'error',
      {
        patterns: [
          {
            regex: '^\\.\\.?/',
            message: 'No relative import: use the #src/ alias declared in package.json "imports".',
          },
        ],
      },
    ],
  },
});
