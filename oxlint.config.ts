import { typescriptConfig } from '@brutalway/oxlint-config-typescript';
import { lineWidthConfig } from '@brutalway/oxlint-config-typescript/line-width';
import { defineConfig } from 'oxlint';

export default defineConfig({
  extends: [typescriptConfig, lineWidthConfig],
  plugins: ['typescript', 'import', 'oxc', 'unicorn', 'node'],
  env: { node: true, es2024: true },
  ignorePatterns: ['packages/**', 'templates/**', 'site/**', '**/dist/**'],
});
