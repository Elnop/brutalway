import { nodePreset } from '@brutalway/oxlint-config-node';
import { typescriptPreset } from '@brutalway/oxlint-config-typescript';
import { defineConfig } from 'oxlint';
import { nodeTestPreset } from '#src/nodeTestPreset.ts';

export default defineConfig({ extends: [typescriptPreset(), nodePreset, nodeTestPreset] });
