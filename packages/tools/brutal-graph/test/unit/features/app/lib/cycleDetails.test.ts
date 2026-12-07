import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { cycleDetails } from '#src/features/app/lib/cycleDetails.ts';
import { cyclicGraph } from '#test/support/lib/cyclicGraph.ts';
import { layerContextOf } from '#test/support/lib/layerContextOf.ts';

const GRAPH = cyclicGraph(
  ['src/b.ts', 'src/a.ts', 'src/c.ts', 'solo.ts'],
  [
    ['src/a.ts', 'src/b.ts'],
    ['src/b.ts', 'src/a.ts'],
    ['src/a.ts', 'src/c.ts'],
  ],
);

describe('cycleDetails', () => {
  it('says nothing without a selected file', () => {
    assert.deepEqual(cycleDetails(layerContextOf(GRAPH)), []);
    assert.deepEqual(cycleDetails(layerContextOf(GRAPH, { selected: 'd:src' })), []);
  });

  it('lists the files of the cycle of the selected file, by path', () => {
    assert.deepEqual(cycleDetails(layerContextOf(GRAPH, { selected: 'f:0' })), [
      {
        label: 'Cycle',
        items: [
          { label: 'src/a.ts', key: null, file: 1 },
          { label: 'src/b.ts', key: null, file: 0 },
        ],
      },
    ]);
  });

  it('gives an empty list for a file outside any cycle', () => {
    assert.deepEqual(cycleDetails(layerContextOf(GRAPH, { selected: 'f:2' })), [
      { label: 'Cycle', items: [] },
    ]);
  });
});
