import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { HotState } from '#src/features/app/AppTypes.ts';
import { hotModel } from '#src/features/app/lib/hotModel.ts';
import { hotGraph } from '#test/support/lib/hotGraph.ts';
import { hubGraph } from '#test/support/lib/hubGraph.ts';

const DEFAULT_STATE: HotState = {
  file: null,
  measure: 'in',
  by: [],
  imp: [],
  selected: null,
  showTests: false,
};

describe('hotModel', () => {
  it('ranks the files and starts on the top one', () => {
    const graph = hotGraph();
    const model = hotModel(graph, DEFAULT_STATE);
    assert.equal(model.position, '1/2');
    assert.equal(graph.files[model.rows[0]?.file ?? -1]?.path, 'lib/a.ts');
    assert.equal(model.index, 0);
    assert.equal(model.centre, model.rows[0]?.file);
  });

  it('follows the chosen file and the measure', () => {
    const graph = hotGraph();
    const model = hotModel(graph, { ...DEFAULT_STATE, file: 2, measure: 'out' });
    assert.equal(model.position, '3/3');
    assert.equal(model.centre, 2);
  });

  it('puts the importers on the right and the imports on the left', () => {
    const model = hotModel(hotGraph(), { ...DEFAULT_STATE, file: 2 });
    assert.equal(model.right.length, 2);
    assert.equal(model.left.length, 1);
    assert.equal(model.drawing?.boxes.length, 3);
  });

  it('opens the groups of each side', () => {
    const graph = hubGraph([3, 2]);
    const closed = hotModel(graph, DEFAULT_STATE);
    assert.deepEqual(
      closed.right.map((box) => box.kind),
      ['group', 'group'],
    );
    const opened = hotModel(graph, { ...DEFAULT_STATE, by: ['app/f0'] });
    assert.deepEqual(
      opened.right.map((box) => box.kind),
      ['open', 'group'],
    );
    assert.equal(hotModel(graph, { ...DEFAULT_STATE, imp: ['app/f0'] }).right[0]?.kind, 'group');
  });

  it('falls back to the top row when the file is no longer ranked', () => {
    const model = hotModel(hotGraph(), { ...DEFAULT_STATE, file: 0 });
    assert.equal(model.index, 0);
  });

  it('has no centre and no drawing without imports', () => {
    const model = hotModel({ ...hotGraph(), edges: [] }, DEFAULT_STATE);
    assert.equal(model.centre, null);
    assert.equal(model.drawing, null);
    assert.equal(model.position, '');
    assert.deepEqual(model.rows, []);
  });

  it('hides the tests from the ranking until they are shown', () => {
    const graph = hotGraph();
    const model = hotModel(graph, { ...DEFAULT_STATE, measure: 'out', showTests: true });
    assert.equal(model.rows.length, 4);
  });
});
