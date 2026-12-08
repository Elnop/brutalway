import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { hotDrawnFiles } from '#src/features/app/lib/hotDrawnFiles.ts';
import { hotGraph } from '#test/support/lib/hotGraph.ts';
import { hotModelOf } from '#test/support/lib/hotModelOf.ts';
import { hotStart } from '#test/support/lib/hotStart.ts';
import { hubGraph } from '#test/support/lib/hubGraph.ts';

describe('hotDrawnFiles', () => {
  it('lists the centre and every file box on both sides', () => {
    const model = hotModelOf(hotGraph(), { ...hotStart(), file: 2 });
    assert.deepEqual(
      hotDrawnFiles(model).toSorted((left, right) => left - right),
      [0, 1, 2, 4],
    );
  });

  it('includes the files of an opened group and not the files behind a closed one', () => {
    const graph = hubGraph([3, 2]);
    const closed = hotDrawnFiles(hotModelOf(graph, hotStart()));
    assert.deepEqual(closed, [0]);
    const opened = hotDrawnFiles(hotModelOf(graph, { ...hotStart(), by: ['app/f0'] }));
    assert.equal(opened.length, 4);
  });

  it('is empty without a centre', () => {
    const model = hotModelOf({ ...hotGraph(), edges: [] }, hotStart());
    assert.deepEqual(hotDrawnFiles(model), []);
  });
});
