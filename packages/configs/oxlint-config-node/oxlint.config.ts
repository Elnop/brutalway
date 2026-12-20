import { nodeTestConfig } from '@brutalway/oxlint-config-node-test';
import { typescriptConfig } from '@brutalway/oxlint-config-typescript';
import { defineConfig } from 'oxlint';
import { nodePreset } from '#src/nodePreset.ts';

export default defineConfig({ extends: [typescriptConfig(), nodePreset, nodeTestConfig] });
