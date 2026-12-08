import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { HotState } from '#src/features/app/AppTypes.ts';
import { hotState } from '#src/features/app/lib/hotState.ts';
import { hotGraph } from '#test/support/lib/hotGraph.ts';
import { hubGraph } from '#test/support/lib/hubGraph.ts';

const START: HotState = {
  file: null,
  measure: 'in',
  by: [],
  imp: [],
  selected: null,
  showTests: false,
};

describe('hotState', () => {
  it('keeps the file when the new measure still ranks it', () => {
    const next = hotState(hotGraph(), { ...START, file: 2 }, { type: 'measure', measure: 'out' });
    assert.deepEqual(next, { ...START, file: 2, measure: 'out' });
  });

  it('forgets the file and what hangs on it when the new measure does not rank it', () => {
    const state = { ...START, file: 1, by: ['app'], selected: 0 };
    const next = hotState(hotGraph(), state, { type: 'measure', measure: 'out' });
    assert.deepEqual(next, { ...START, measure: 'out' });
  });

  it('clears the groups and the selection when picking a row', () => {
    const state = { ...START, by: ['app/f0'], imp: ['app/f1'], selected: 1 };
    const next = hotState(hubGraph([3, 2]), state, { type: 'pick', file: 2 });
    assert.deepEqual(next, { ...START, file: 2 });
  });

  it('stores the top row as no file, like stepping does', () => {
    const graph = hotGraph();
    assert.deepEqual(hotState(graph, { ...START, file: 2 }, { type: 'pick', file: 1 }), START);
  });

  it('opens then closes a group on one side and restores the state', () => {
    const graph = hubGraph([3, 2]);
    const opened = hotState(graph, START, { type: 'open', side: 'in', key: 'app/f0' });
    assert.deepEqual(opened.by, ['app/f0']);
    assert.deepEqual(opened.imp, []);
    const closed = hotState(graph, opened, { type: 'close', side: 'in', key: 'app/f0' });
    assert.deepEqual(closed, START);
  });

  it('opens on the left side with the imports key', () => {
    const next = hotState(hubGraph([3]), START, { type: 'open', side: 'out', key: 'app/f0' });
    assert.deepEqual(next.imp, ['app/f0']);
  });

  it('does not open the same group twice', () => {
    const graph = hubGraph([3]);
    const once = hotState(graph, START, { type: 'open', side: 'in', key: 'app/f0' });
    assert.deepEqual(hotState(graph, once, { type: 'open', side: 'in', key: 'app/f0' }), once);
  });

  it('steps through the rows and wraps at both ends', () => {
    const graph = hotGraph();
    const second = hotState(graph, START, { type: 'step', by: 1 });
    assert.equal(second.file, 2);
    assert.deepEqual(hotState(graph, second, { type: 'step', by: 1 }), START);
    assert.equal(hotState(graph, START, { type: 'step', by: -1 }).file, 2);
  });

  it('clears the groups and the selection when stepping', () => {
    const state = { ...START, by: ['app'], selected: 2 };
    const next = hotState(hotGraph(), state, { type: 'step', by: 1 });
    assert.deepEqual(next, { ...START, file: 2 });
  });

  it('selects and clears a file', () => {
    const selected = hotState(hotGraph(), START, { type: 'select', file: 4 });
    assert.equal(selected.selected, 4);
    assert.equal(hotState(hotGraph(), selected, { type: 'select', file: null }).selected, null);
  });

  it('keeps the file when showing tests and drops it when hiding the test it was on', () => {
    const graph = hotGraph();
    const shown = hotState(graph, { ...START, measure: 'out' }, { type: 'tests', show: true });
    assert.equal(shown.showTests, true);
    const onTest = { ...shown, file: 3 };
    assert.deepEqual(hotState(graph, onTest, { type: 'tests', show: false }), {
      ...START,
      measure: 'out',
    });
  });

  it('stays put when there is nothing to step through', () => {
    const empty = { ...hotGraph(), edges: [] };
    assert.deepEqual(hotState(empty, START, { type: 'step', by: 1 }), START);
  });
});
