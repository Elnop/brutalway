import { typescriptConfig } from '@brutalway/oxlint-config-typescript';
import { defineConfig } from 'oxlint';

const tabWidth = Number(process.env['TAB_WIDTH'] ?? 2);

export default defineConfig({ extends: [typescriptConfig('brutal', { tabWidth })] });
