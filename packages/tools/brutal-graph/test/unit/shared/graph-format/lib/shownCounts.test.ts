import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { shownCounts } from '#src/shared/graph-format/lib/shownCounts.ts';
import { syntheticGraph } from '#test/support/lib/syntheticGraph.ts';

const GRAPH = syntheticGraph(
  ['a.ts', 'b.ts', 'a.test.ts'],
  [
    ['a.ts', 'b.ts'],
    ['a.test.ts', 'a.ts'],
  ],
);

describe('shownCounts', () => {
  it('leaves the tests and their imports out when they are hidden', () => {
    assert.deepEqual(shownCounts(GRAPH, true), { files: 2, imports: 1, hiddenTests: 1 });
  });

  it('counts everything and hides no test when the tests are shown', () => {
    assert.deepEqual(shownCounts(GRAPH, false), { files: 3, imports: 2, hiddenTests: 0 });
  });
});
