import { nextPreset } from '@brutalway/oxlint-config-next';
import { typescriptPreset } from '@brutalway/oxlint-config-typescript';
import { defineConfig } from 'oxlint';

export default defineConfig({ extends: [typescriptPreset(), nextPreset] });
