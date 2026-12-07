import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { UrlViewState } from '#src/features/app/AppTypes.ts';
import { linkState } from '#src/features/app/lib/linkState.ts';
import { stateStructureOf } from '#test/support/lib/stateStructureOf.ts';
import { syntheticGraph } from '#test/support/lib/syntheticGraph.ts';
import { viewStateOf } from '#test/support/lib/viewStateOf.ts';
import { sampleExternalGraph } from '#test/support/lib/externalGraph.ts';

const GRAPH = syntheticGraph(
  ['main.ts', 'src/a.ts', 'src/deep/b.ts', 'src/deep/b.test.ts', 'lib/c.ts'],
  [['main.ts', 'src/a.ts']],
);

function link(changes: Partial<UrlViewState>): ReturnType<typeof linkState> {
  const {
    cwd,
    selected,
    depth,
    hideTests,
    hideInactive,
    expanded,
    collapsed,
    budget,
    layer,
    layerState,
    ext,
    target,
  } = viewStateOf(changes);
  const url = {
    cwd,
    selected,
    depth,
    hideTests,
    hideInactive,
    expanded,
    collapsed,
    budget,
    layer,
    layerState,
    ext,
    target,
  };
  return linkState(GRAPH, viewStateOf({ query: 'kept', showInfo: true }), url);
}

describe('linkState', () => {
  it('applies the target and shows the tests when the target is a test file', () => {
    const state = link({ selected: 'f:0', target: 'f:3' });
    assert.equal(state.target, 'f:3');
    assert.equal(state.hideTests, false);
    assert.equal(state.pathIndex, 0);
    assert.equal(stateStructureOf(GRAPH, state).leafOf.has(3), true);
  });

  it('applies the settings and keeps the local state', () => {
    const state = link({
      depth: 'all',
      hideInactive: true,
      budget: 30,
      layer: 'cycles',
      ext: ['http'],
    });
    assert.equal(state.depth, 'all');
    assert.equal(state.hideInactive, true);
    assert.equal(state.budget, 30);
    assert.equal(state.layer, 'cycles');
    assert.deepEqual(state.ext, ['http']);
    assert.equal(state.query, 'kept');
    assert.equal(state.showInfo, true);
  });

  it('shows a selected file inside a collapsed folder', () => {
    const state = link({ selected: 'f:2', collapsed: new Set(['src']), budget: 1 });
    assert.equal(state.selected, 'f:2');
    assert.equal(stateStructureOf(GRAPH, state).leafOf.has(2), true);
  });

  it('shows tests when the selected file is a test', () => {
    const state = link({ selected: 'f:3' });
    assert.equal(state.hideTests, false);
    assert.equal(stateStructureOf(GRAPH, state).leafOf.has(3), true);
  });

  it('moves cwd when the selection is outside it', () => {
    const state = link({ cwd: 'src', selected: 'f:4' });
    assert.equal(stateStructureOf(GRAPH, state).leafOf.has(4), true);
    assert.equal(state.selected, 'f:4');
    assert.equal(state.cwd, '');
  });

  it('opens the tree on the ancestors of cwd and of the selection', () => {
    const state = link({ cwd: 'src', selected: 'f:2' });
    assert.deepEqual(state.treeOpen, new Set(['src', 'src/deep']));
  });

  it('applies the overrides after cwd', () => {
    const state = link({ cwd: 'src', expanded: new Set(['src/deep']), selected: 'f:1' });
    assert.equal(state.cwd, 'src');
    assert.deepEqual(state.expanded, new Set(['src/deep']));
  });

  it('selects a folder', () => {
    const state = link({ selected: 'd:src/deep' });
    assert.equal(state.selected, 'd:src/deep');
    assert.deepEqual(state.treeOpen, new Set(['src']));
  });

  it('keeps cwd and the overrides when the selection is the cwd folder', () => {
    const state = link({ cwd: 'src', selected: 'd:src', expanded: new Set(['src/deep']) });
    assert.equal(state.cwd, 'src');
    assert.equal(state.selected, 'd:src');
    assert.deepEqual(state.expanded, new Set(['src/deep']));
  });

  it('drops a selected external that the structure does not draw', () => {
    const graph = sampleExternalGraph();
    const url = { ...viewStateOf(), selected: 'x:http:api.github.com', ext: ['package'] };
    assert.equal(linkState(graph, viewStateOf(), url).selected, null);
    const drawn = { ...url, ext: ['http'] };
    assert.equal(linkState(graph, viewStateOf(), drawn).selected, 'x:http:api.github.com');
    const outside = { ...drawn, selected: 'x:package:react', ext: ['package'], cwd: 'lib' };
    assert.equal(linkState(graph, viewStateOf(), outside).selected, 'x:package:react');
    const unused = { ...outside, selected: 'x:http:/api', ext: ['http'] };
    assert.equal(linkState(graph, viewStateOf(), unused).selected, null);
  });
});
