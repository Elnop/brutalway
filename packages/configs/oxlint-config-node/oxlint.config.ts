import { nodeTestPreset } from '@brutalway/oxlint-config-node-test';
import { typescriptPreset } from '@brutalway/oxlint-config-typescript';
import { defineConfig } from 'oxlint';
import { nodePreset } from '#src/nodePreset.ts';

export default defineConfig({ extends: [typescriptPreset(), nodePreset, nodeTestPreset] });
