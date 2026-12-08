import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { cycleLabel } from '#src/features/app/lib/cycleLabel.ts';
import { syntheticGraph } from '#test/support/lib/syntheticGraph.ts';

describe('cycleLabel', () => {
  it('names two files by their last segments', () => {
    const graph = syntheticGraph(['src/a/x.ts', 'src/a/y.ts'], []);
    assert.equal(cycleLabel(graph, [0, 1]), 'x.ts ↔ y.ts');
  });

  it('names a larger cycle by its longest common folder', () => {
    const graph = syntheticGraph(['src/a/x.ts', 'src/a/y.ts', 'src/a/b/z.ts'], []);
    assert.equal(cycleLabel(graph, [0, 1, 2]), 'src/a');
  });

  it('falls back to racine without a common folder', () => {
    const graph = syntheticGraph(['a/x.ts', 'b/y.ts', 'c/z.ts'], []);
    assert.equal(cycleLabel(graph, [0, 1, 2]), 'racine');
  });

  it('falls back to racine for an empty list', () => {
    assert.equal(cycleLabel(syntheticGraph([], []), []), 'racine');
  });
});
