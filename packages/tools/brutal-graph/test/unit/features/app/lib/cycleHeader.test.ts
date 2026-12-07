import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { ViewAction } from '#src/features/app/AppTypes.ts';
import { cycleHeader } from '#src/features/app/lib/cycleHeader.ts';
import { cyclicGraph } from '#test/support/lib/cyclicGraph.ts';
import { layerContextOf } from '#test/support/lib/layerContextOf.ts';

const GRAPH = cyclicGraph(
  ['a.ts', 'b.ts', 'c.ts', 'd.ts', 'e.ts'],
  [
    ['c.ts', 'd.ts'],
    ['d.ts', 'c.ts'],
    ['a.ts', 'b.ts'],
    ['b.ts', 'a.ts'],
    ['e.ts', 'e.ts'],
  ],
);

function clickedFrom(selected: string | null): ViewAction | undefined {
  return cycleHeader(layerContextOf(GRAPH, { selected }))[0]?.action;
}

describe('cycleHeader', () => {
  it('shows nothing for a graph without cycle', () => {
    const plain = cyclicGraph(['a.ts', 'b.ts'], [['a.ts', 'b.ts']]);
    assert.deepEqual(cycleHeader(layerContextOf(plain)), []);
  });

  it('shows the number of cycles', () => {
    const [figure] = cycleHeader(layerContextOf(GRAPH));
    assert.equal(figure?.label, 'Cycles');
    assert.equal(figure?.value, '3');
  });

  it('selects the first file of the first cycle when nothing is selected', () => {
    assert.deepEqual(clickedFrom(null), { type: 'revealFile', file: 0 });
    assert.deepEqual(clickedFrom('d:'), { type: 'revealFile', file: 0 });
  });

  it('moves to the next cycle from a file of the current one', () => {
    assert.deepEqual(clickedFrom('f:0'), { type: 'revealFile', file: 2 });
    assert.deepEqual(clickedFrom('f:3'), { type: 'revealFile', file: 4 });
  });

  it('wraps around after the last cycle', () => {
    assert.deepEqual(clickedFrom('f:4'), { type: 'revealFile', file: 0 });
  });

  it('starts from the first cycle when the selection is outside any cycle', () => {
    const lone = cyclicGraph(['a.ts', 'b.ts', 'x.ts'], [['a.ts', 'a.ts']]);
    const [figure] = cycleHeader(layerContextOf(lone, { selected: 'f:2' }));
    assert.deepEqual(figure?.action, { type: 'revealFile', file: 0 });
  });
});
