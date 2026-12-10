import { nodeConfig } from '@brutalway/oxlint-config-node';
import { nodeTestConfig } from '@brutalway/oxlint-config-node-test';
import { testingConfig } from '@brutalway/oxlint-config-testing';
import { typescriptConfig } from '@brutalway/oxlint-config-typescript';
import { defineConfig } from 'oxlint';

export default defineConfig({
  extends: [typescriptConfig(), nodeConfig, nodeTestConfig, testingConfig],
});
