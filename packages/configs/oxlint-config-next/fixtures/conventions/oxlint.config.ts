import { nextConfig } from '@brutalway/oxlint-config-next';
import { typescriptConfig } from '@brutalway/oxlint-config-typescript';
import { defineConfig } from 'oxlint';

export default defineConfig({ extends: [typescriptConfig(), nextConfig] });
