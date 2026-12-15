import { typescriptConfig } from '@brutalway/oxlint-config-typescript';
import { defineConfig } from 'oxlint';

export default defineConfig({
  extends: [typescriptConfig()],
  ignorePatterns: ['levels/**', 'wide-imports/**', 'wide-mocks/**', 'tab-width/**'],
});
