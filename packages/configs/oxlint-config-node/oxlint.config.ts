import { nodeTestConfig } from '@brutalway/oxlint-config-node-test';
import { lineWidthConfig } from '@brutalway/oxlint-config-typescript/line-width';
import { defineConfig } from 'oxlint';
import { nodeConfig } from '#src/NodeConfig.ts';

export default defineConfig({ extends: [nodeConfig, nodeTestConfig, lineWidthConfig] });
