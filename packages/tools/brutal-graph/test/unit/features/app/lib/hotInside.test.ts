import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { groupsInside, sortedFiles } from '#src/features/app/lib/hotInside.ts';
import { hubGraphOf } from '#test/support/lib/hubGraph.ts';

describe('sortedFiles', () => {
  it('orders neighbours by path', () => {
    const graph = hubGraphOf(['z.ts', 'a.ts']);
    const sorted = sortedFiles(graph, [
      { file: 1, typeOnly: false },
      { file: 2, typeOnly: false },
    ]);
    assert.deepEqual(
      sorted.map((neighbour) => neighbour.file),
      [2, 1],
    );
  });
});

describe('groupsInside', () => {
  it('returns null when every file sits directly in the folder', () => {
    const graph = hubGraphOf(Array.from({ length: 12 }, (_, index) => `big/m${index}.ts`));
    const files = Array.from({ length: 12 }, (_, index) => ({ file: index + 1, typeOnly: false }));
    assert.equal(groupsInside(graph, 'big', files), null);
  });

  it('keeps the direct files as a non-openable group beside the subfolders', () => {
    const paths = [
      ...Array.from({ length: 6 }, (_, index) => `big/m${index}.ts`),
      'big/x/a.ts',
      'big/y/b.ts',
      'big/z/c.ts',
    ];
    const graph = hubGraphOf(paths);
    const files = paths.map((_, index) => ({ file: index + 1, typeOnly: false }));
    const groups = groupsInside(graph, 'big', files) ?? [];
    const direct = groups.find((group) => group.key === 'big');
    assert.equal(direct?.openable, false);
    assert.equal(direct?.count, 6);
    assert.equal(groups.length, 4);
  });
});
