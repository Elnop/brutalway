import { nodeConfig } from '@brutalway/oxlint-config-node';
import { lineWidthConfig } from '@brutalway/oxlint-config-typescript/line-width';
import { defineConfig } from 'oxlint';
import { nodeTestConfig } from '#src/NodeTestConfig.ts';

export default defineConfig({ extends: [nodeConfig, nodeTestConfig, lineWidthConfig] });
