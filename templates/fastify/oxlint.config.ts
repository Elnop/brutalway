import { fastifyPreset } from '@brutalway/oxlint-config-fastify';
import { nodeTestPreset } from '@brutalway/oxlint-config-node-test';
import { testingPreset } from '@brutalway/oxlint-config-testing';
import { typescriptPreset } from '@brutalway/oxlint-config-typescript';
import { defineConfig } from 'oxlint';

export default defineConfig({
	extends: [typescriptPreset(), fastifyPreset, nodeTestPreset, testingPreset],
});
