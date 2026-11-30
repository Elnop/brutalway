import { nodeTestConfig } from '@brutalway/oxlint-config-node-test';
import { typescriptConfig } from '@brutalway/oxlint-config-typescript';
import { defineConfig } from 'oxlint';
import { nodeConfig } from '#src/NodeConfig.ts';

export default defineConfig({ extends: [typescriptConfig(), nodeConfig, nodeTestConfig] });
