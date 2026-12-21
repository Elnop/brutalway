import { nodePreset } from '@brutalway/oxlint-config-node';
import { typescriptPreset } from '@brutalway/oxlint-config-typescript';
import { defineConfig } from 'oxlint';

export default defineConfig({
  extends: [typescriptPreset(), nodePreset],
});
