import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { projectName } from '#src/features/app/lib/projectName.ts';
import { monorepoGraph } from '#test/support/lib/monorepoGraph.ts';

describe('projectName', () => {
  it('prefers the host title', () => {
    assert.equal(projectName('Demo', monorepoGraph()), 'Demo');
  });

  it('falls back to the repository label', () => {
    assert.equal(projectName(undefined, monorepoGraph()), 'synthetic');
  });
});
