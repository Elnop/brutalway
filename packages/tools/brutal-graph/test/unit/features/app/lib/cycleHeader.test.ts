import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { LayerContext, ViewAction, ViewState } from '#src/features/app/AppTypes.ts';
import { cycleHeader } from '#src/features/app/lib/cycleHeader.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';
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

function noDispatch(): undefined {
  return undefined;
}

function inChanges(graph: Graph, changes: Partial<ViewState> = {}): LayerContext {
  return layerContextOf(graph, changes, noDispatch, 'changes');
}

function clickedFrom(selected: string | null): ViewAction | undefined {
  return cycleHeader(inChanges(GRAPH, { selected }))[0]?.action;
}

const WITH_TESTS = cyclicGraph(
  ['a.test.ts', 'b.ts', 'c.ts', 'd.ts', 'e.test.ts', 'f.test.ts'],
  [
    ['a.test.ts', 'b.ts'],
    ['b.ts', 'a.test.ts'],
    ['c.ts', 'd.ts'],
    ['d.ts', 'c.ts'],
    ['e.test.ts', 'f.test.ts'],
    ['f.test.ts', 'e.test.ts'],
  ],
);

describe('cycleHeader', () => {
  it('counts the cycles with a visible file and targets their first visible file', () => {
    const [figure] = cycleHeader(inChanges(WITH_TESTS, { hideTests: true }));
    assert.equal(figure?.value, '2');
    assert.deepEqual(figure?.action, { type: 'revealFile', file: 1 });
    const next = cycleHeader(inChanges(WITH_TESTS, { hideTests: true, selected: 'f:1' }));
    assert.deepEqual(next[0]?.action, { type: 'revealFile', file: 2 });
  });

  it('counts every cycle once the tests are shown', () => {
    const [figure] = cycleHeader(inChanges(WITH_TESTS, { hideTests: false }));
    assert.equal(figure?.value, '3');
    assert.deepEqual(figure?.action, { type: 'revealFile', file: 0 });
  });

  it('shows nothing when only test files are in cycles and tests are hidden', () => {
    const onlyTests = cyclicGraph(['a.test.ts', 'b.test.ts'], [['a.test.ts', 'a.test.ts']]);
    assert.deepEqual(cycleHeader(layerContextOf(onlyTests, { hideTests: true })), []);
  });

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

  it('keeps the next-cycle action and no link in the changes view', () => {
    const [figure] = cycleHeader(inChanges(GRAPH));
    assert.deepEqual(figure?.action, { type: 'revealFile', file: 0 });
    assert.equal(figure?.href, undefined);
  });

  it('links to the cycles view from the simple view, without an action', () => {
    const [figure] = cycleHeader(layerContextOf(GRAPH));
    assert.equal(figure?.href, '#cycles');
    assert.equal(figure?.action, undefined);
  });

  it('carries the shown tests into the link', () => {
    const [figure] = cycleHeader(layerContextOf(GRAPH, { hideTests: false }));
    assert.equal(figure?.href, '#cycles?tests=1');
  });

  it('starts from the first cycle when the selection is outside any cycle', () => {
    const lone = cyclicGraph(['a.ts', 'b.ts', 'x.ts'], [['a.ts', 'a.ts']]);
    const [figure] = cycleHeader(inChanges(lone, { selected: 'f:2' }));
    assert.deepEqual(figure?.action, { type: 'revealFile', file: 0 });
  });
});
