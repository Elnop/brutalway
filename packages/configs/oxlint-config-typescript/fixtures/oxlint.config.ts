import { typescriptPreset } from '@brutalway/oxlint-config-typescript';
import { defineConfig } from 'oxlint';

export default defineConfig({
  extends: [typescriptPreset()],
  ignorePatterns: ['levels/**', 'wide-imports/**', 'wide-mocks/**', 'tab-width/**'],
});
