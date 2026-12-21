import { reactVitePreset } from '@brutalway/oxlint-config-react-vite';
import { typescriptPreset } from '@brutalway/oxlint-config-typescript';
import { defineConfig } from 'oxlint';

export default defineConfig({ extends: [typescriptPreset(), reactVitePreset] });
