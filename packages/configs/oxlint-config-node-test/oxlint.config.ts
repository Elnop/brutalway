import { nodeConfig } from '@brutalway/oxlint-config-node';
import { typescriptConfig } from '@brutalway/oxlint-config-typescript';
import { defineConfig } from 'oxlint';
import { nodeTestPreset } from '#src/nodeTestPreset.ts';

export default defineConfig({ extends: [typescriptConfig(), nodeConfig, nodeTestPreset] });
