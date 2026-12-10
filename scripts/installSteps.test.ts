import assert from 'node:assert/strict';
import { test } from 'node:test';
import { installSteps } from './checkSteps.ts';

test('installs each folder from its lockfile without running scripts', () => {
  assert.deepEqual(installSteps(['packages/tools/create-brutal', 'templates/vite']), [
    {
      label: 'packages/tools/create-brutal install',
      command: 'npm',
      args: ['ci', '--ignore-scripts'],
      cwd: 'packages/tools/create-brutal',
    },
    {
      label: 'templates/vite install',
      command: 'npm',
      args: ['ci', '--ignore-scripts'],
      cwd: 'templates/vite',
    },
  ]);
});
