import { reactViteConfig } from '@brutalway/oxlint-config-react-vite';
import { typescriptConfig } from '@brutalway/oxlint-config-typescript';
import { defineConfig } from 'oxlint';

export default defineConfig({ extends: [typescriptConfig(), reactViteConfig] });
