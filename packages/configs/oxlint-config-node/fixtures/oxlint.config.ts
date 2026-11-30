import { nodeConfig } from '@brutalway/oxlint-config-node';
import { typescriptConfig } from '@brutalway/oxlint-config-typescript';
import { defineConfig } from 'oxlint';

export default defineConfig({
  extends: [typescriptConfig(), nodeConfig],
});
