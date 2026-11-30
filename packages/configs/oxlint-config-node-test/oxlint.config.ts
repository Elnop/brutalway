import { nodeConfig } from '@brutalway/oxlint-config-node';
import { typescriptConfig } from '@brutalway/oxlint-config-typescript';
import { defineConfig } from 'oxlint';
import { nodeTestConfig } from '#src/NodeTestConfig.ts';

export default defineConfig({ extends: [typescriptConfig(), nodeConfig, nodeTestConfig] });
