import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { cycleFilter } from '#src/features/app/lib/cycleFilter.ts';
import { cyclicGraph } from '#test/support/lib/cyclicGraph.ts';
import { layerContextOf } from '#test/support/lib/layerContextOf.ts';

const GRAPH = cyclicGraph(
  ['a.ts', 'b.ts', 'c.ts'],
  [
    ['a.ts', 'b.ts'],
    ['b.ts', 'a.ts'],
    ['c.ts', 'a.ts'],
  ],
);

describe('cycleFilter', () => {
  it('filters nothing while the option is off', () => {
    assert.equal(cycleFilter(layerContextOf(GRAPH)), null);
    assert.equal(cycleFilter(layerContextOf(GRAPH, { layerState: { 'cycles.only': [] } })), null);
  });

  it('filters nothing when the graph has no cycle', () => {
    const calm = cyclicGraph(['a.ts', 'b.ts'], [['a.ts', 'b.ts']]);
    assert.equal(cycleFilter(layerContextOf(calm, { layerState: { 'cycles.only': ['1'] } })), null);
  });

  it('filters nothing when the only cycles are in hidden tests', () => {
    const hidden = cyclicGraph(['a.ts', 'b.test.ts'], [['b.test.ts', 'b.test.ts']]);
    const layerState = { 'cycles.only': ['1'] };
    assert.equal(cycleFilter(layerContextOf(hidden, { layerState, hideTests: true })), null);
    assert.ok(cycleFilter(layerContextOf(hidden, { layerState, hideTests: false })));
  });

  it('keeps only the files in a cycle when the option is on', () => {
    const keep = cycleFilter(layerContextOf(GRAPH, { layerState: { 'cycles.only': ['1'] } }));
    assert.ok(keep);
    assert.deepEqual([0, 1, 2].map(keep), [true, true, false]);
  });
});
