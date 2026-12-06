import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { headerStats } from '#src/features/app/lib/headerStats.ts';
import { syntheticGraph } from '#test/support/lib/syntheticGraph.ts';

const GRAPH = syntheticGraph(
  ['a.ts', 'b.ts', 'a.test.ts'],
  [
    ['a.ts', 'b.ts'],
    ['a.test.ts', 'a.ts'],
  ],
);

describe('headerStats', () => {
  it('counts the files and imports that are shown', () => {
    assert.equal(headerStats(GRAPH, true), '2 fichiers · 1 imports');
    assert.equal(headerStats(GRAPH, false), '3 fichiers · 2 imports');
  });
});
