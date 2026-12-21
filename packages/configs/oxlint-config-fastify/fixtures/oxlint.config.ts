import { fastifyPreset } from '@brutalway/oxlint-config-fastify';
import { typescriptPreset } from '@brutalway/oxlint-config-typescript';
import { defineConfig } from 'oxlint';

export default defineConfig({ extends: [typescriptPreset(), fastifyPreset] });
