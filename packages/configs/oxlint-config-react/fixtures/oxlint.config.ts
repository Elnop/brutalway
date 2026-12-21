import { reactPreset } from '@brutalway/oxlint-config-react';
import { typescriptPreset } from '@brutalway/oxlint-config-typescript';
import { defineConfig } from 'oxlint';

export default defineConfig({ extends: [typescriptPreset(), reactPreset] });
