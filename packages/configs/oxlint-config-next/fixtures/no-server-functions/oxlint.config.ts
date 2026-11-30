import { nextConfig } from '@brutalway/oxlint-config-next';
import { noServerFunctionsConfig } from '@brutalway/oxlint-config-next/no-server-functions';
import { typescriptConfig } from '@brutalway/oxlint-config-typescript';
import { defineConfig } from 'oxlint';

export default defineConfig({ extends: [typescriptConfig(), nextConfig, noServerFunctionsConfig] });
