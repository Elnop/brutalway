import { nextPreset } from '@brutalway/oxlint-config-next';
import { noServerFunctionsPreset } from '@brutalway/oxlint-config-next/no-server-functions';
import { typescriptPreset } from '@brutalway/oxlint-config-typescript';
import { defineConfig } from 'oxlint';

export default defineConfig({ extends: [typescriptPreset(), nextPreset, noServerFunctionsPreset] });
