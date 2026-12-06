import { nodeConfig } from '@brutalway/oxlint-config-node';
import { nodeTestConfig } from '@brutalway/oxlint-config-node-test';
import { reactConfig } from '@brutalway/oxlint-config-react';
import { typescriptConfig } from '@brutalway/oxlint-config-typescript';
import { defineConfig } from 'oxlint';

const REACT_ROOT = 'src/features/app';

function underReactRoot(pattern: string): string {
  return pattern.startsWith('**/') ? `${REACT_ROOT}/${pattern}` : pattern;
}

export default defineConfig({
  extends: [typescriptConfig(), nodeConfig, nodeTestConfig],
  ignorePatterns: ['test/support/fixtures/**'],
  overrides: [
    {
      files: [`${REACT_ROOT}/**`, 'src/ui-main.tsx'],
      plugins: reactConfig.plugins ?? [],
      jsPlugins: reactConfig.jsPlugins ?? [],
      env: reactConfig.env ?? {},
      rules: reactConfig.rules ?? {},
    },
    ...(reactConfig.overrides ?? []).map((override) => ({
      ...override,
      files: override.files.map(underReactRoot),
    })),
  ],
});
