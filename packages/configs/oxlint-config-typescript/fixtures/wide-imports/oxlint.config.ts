import { typescriptConfig } from '@brutalway/oxlint-config-typescript';
import { defineConfig } from 'oxlint';

const LEVEL_NAMES = ['permissive', 'rigorous', 'brutal'] as const;
const level = LEVEL_NAMES.find((name) => name === process.env['RIGOR_LEVEL']);

export default defineConfig({ extends: [typescriptConfig(level)] });
