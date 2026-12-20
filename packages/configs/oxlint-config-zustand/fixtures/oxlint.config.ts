import { typescriptConfig } from '@brutalway/oxlint-config-typescript';
import { zustandPreset } from '@brutalway/oxlint-config-zustand';
import { defineConfig } from 'oxlint';

export default defineConfig({ extends: [typescriptConfig(), zustandPreset] });
