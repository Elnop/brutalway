import { nextPreset } from '@brutalway/oxlint-config-next';
import { noServerFunctionsPreset } from '@brutalway/oxlint-config-next/no-server-functions';
import { typescriptConfig } from '@brutalway/oxlint-config-typescript';
import { defineConfig } from 'oxlint';

export default defineConfig({ extends: [typescriptConfig(), nextPreset, noServerFunctionsPreset] });
