import { typescriptConfig } from '@brutalway/oxlint-config-typescript';
import { zustandConfig } from '@brutalway/oxlint-config-zustand';
import { defineConfig } from 'oxlint';

export default defineConfig({ extends: [typescriptConfig(), zustandConfig] });
