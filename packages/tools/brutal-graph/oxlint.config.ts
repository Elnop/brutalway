import { nodeConfig } from '@brutalway/oxlint-config-node';
import { nodeTestConfig } from '@brutalway/oxlint-config-node-test';
import { reactConfig } from '@brutalway/oxlint-config-react';
import { typescriptConfig } from '@brutalway/oxlint-config-typescript';
import { defineConfig } from 'oxlint';

export default defineConfig({
  extends: [typescriptConfig(), nodeConfig, nodeTestConfig],
  ignorePatterns: ['test/support/fixtures/**'],
  overrides: [
    {
      files: ['src/features/app/components/**', 'src/features/app/use*.ts', 'src/ui-main.tsx'],
      plugins: reactConfig.plugins ?? [],
      jsPlugins: reactConfig.jsPlugins ?? [],
      env: reactConfig.env ?? {},
      rules: reactConfig.rules ?? {},
    },
  ],
});
