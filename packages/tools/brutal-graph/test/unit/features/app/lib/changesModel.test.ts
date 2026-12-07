import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { changesModel } from '#src/features/app/lib/changesModel.ts';
import { comparisonOf } from '#test/support/lib/comparisonOf.ts';
import { BASE_STATE, HEAD_STATE } from '#test/support/lib/ChangesConfig.ts';

const COMPARISON = comparisonOf(BASE_STATE, HEAD_STATE, { changed: ['a.ts', 'b.ts'] });

function pathsOf(indexes: ReadonlySet<number>, files: string[]): string[] {
  return [...indexes].map((index) => files[index] ?? '').toSorted();
}

describe('changesModel', () => {
  const { graph, index } = changesModel(COMPARISON);
  const files = graph.files.map((file) => file.path);

  it('keeps the files of the head in place and appends the removed ones as ghosts', () => {
    assert.deepEqual(files, ['a.ts', 'b.ts', 'new.ts', 'c.ts', 'gone.ts']);
    assert.deepEqual(pathsOf(index.removedFiles, files), ['gone.ts']);
    assert.deepEqual(pathsOf(index.addedFiles, files), ['new.ts']);
    assert.deepEqual(pathsOf(index.changedFiles, files), ['a.ts', 'b.ts']);
  });

  it('keeps the edges of the head and appends the removed ones, never in a cycle', () => {
    assert.equal(graph.edges.length, 5);
    assert.deepEqual(
      graph.edges.slice(3).map((edge) => [files[edge.from], files[edge.to], edge.cycle]),
      [
        ['c.ts', 'a.ts', false],
        ['gone.ts', 'a.ts', false],
      ],
    );
    assert.deepEqual([...index.removedEdges], [3, 4]);
    assert.deepEqual([...index.addedEdges], [1, 2]);
  });

  it('finds the files of the new cycles and their edges', () => {
    assert.deepEqual(index.newCycles, [[0, 1]]);
    assert.deepEqual([...index.newCycleEdges], [0, 1]);
  });

  it('lists the files that touch a change, including the ends of changed edges', () => {
    assert.deepEqual(pathsOf(index.touched, files), ['a.ts', 'b.ts', 'c.ts', 'gone.ts', 'new.ts']);
  });

  it('does not make a ghost of a renamed file', () => {
    const renamed = comparisonOf(
      { paths: ['old.ts', 'x.ts'], edges: [['x.ts', 'old.ts']] },
      { paths: ['renamed.ts', 'x.ts'], edges: [['x.ts', 'renamed.ts']] },
      { renames: [{ from: 'old.ts', to: 'renamed.ts' }] },
    );
    const model = changesModel(renamed);
    assert.deepEqual(
      model.graph.files.map((file) => file.path),
      ['renamed.ts', 'x.ts'],
    );
    assert.equal(model.index.removedFiles.size, 0);
    assert.deepEqual(pathsOf(model.index.changedFiles, ['renamed.ts', 'x.ts']), ['renamed.ts']);
  });

  it('lists the files that gained an external dependency', () => {
    const withExternal = {
      ...COMPARISON,
      diff: {
        ...COMPARISON.diff,
        externalEdges: {
          added: [{ path: 'new.ts', externalId: 'package:react', kind: 'static' }],
          removed: [],
          kept: 0,
        },
      },
    };
    assert.deepEqual(changesModel(withExternal).index.externalFiles, [2]);
  });
});
