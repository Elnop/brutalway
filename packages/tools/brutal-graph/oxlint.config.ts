import { matchesGlob } from 'node:path';
import { nodeConfig } from '@brutalway/oxlint-config-node';
import { nodeTestConfig } from '@brutalway/oxlint-config-node-test';
import { reactConfig } from '@brutalway/oxlint-config-react';
import { typescriptConfig } from '@brutalway/oxlint-config-typescript';
import { defineConfig } from 'oxlint';

const REACT_ROOT = 'src/features/app';
const REACT_ENTRIES = ['uiMain.tsx'];

function inReactScope(pattern: string): string[] {
  if (!pattern.startsWith('**/')) {
    return [pattern];
  }
  const name = pattern.slice('**/'.length);
  const entries = REACT_ENTRIES.filter((entry) => matchesGlob(entry, name));
  return [`${REACT_ROOT}/${pattern}`, ...entries.map((entry) => `src/${entry}`)];
}

export default defineConfig({
  extends: [typescriptConfig(), nodeConfig, nodeTestConfig],
  ignorePatterns: ['test/support/fixtures/**'],
  overrides: [
    {
      files: inReactScope('**/*'),
      plugins: reactConfig.plugins ?? [],
      jsPlugins: reactConfig.jsPlugins ?? [],
      env: reactConfig.env ?? {},
      rules: {
        ...reactConfig.rules,
        'import/no-unassigned-import': ['error', { allow: ['**/*.css'] }],
      },
    },
    ...(reactConfig.overrides ?? []).map((override) => ({
      ...override,
      files: override.files.flatMap(inReactScope),
    })),
  ],
});
