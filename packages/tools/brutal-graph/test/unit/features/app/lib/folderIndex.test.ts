import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { folderIndex } from '#src/features/app/lib/folderIndex.ts';
import { syntheticGraph } from '#test/support/lib/syntheticGraph.ts';

const PATHS = ['src/a.ts', 'src/a.test.ts', 'src/deep/b.ts', 'test/c.ts', 'root.ts'];

describe('folderIndex', () => {
  it('lists direct files, child folders and totals', () => {
    const index = folderIndex(syntheticGraph(PATHS, []), false);
    assert.deepEqual(index.dirOf, ['src', 'src', 'src/deep', 'test', '']);
    assert.deepEqual(index.dirs.get(''), {
      files: [4],
      dirs: ['src', 'test'],
      totalFiles: 5,
      totalDirs: 3,
    });
    assert.deepEqual(index.dirs.get('src'), {
      files: [0, 1],
      dirs: ['src/deep'],
      totalFiles: 3,
      totalDirs: 1,
    });
  });

  it('hides tests when asked', () => {
    const index = folderIndex(syntheticGraph(PATHS, []), true);
    assert.deepEqual(
      [...index.dirs.keys()].toSorted((left, right) => left.localeCompare(right)),
      ['', 'src', 'src/deep'],
    );
    assert.deepEqual(index.dirs.get('src')?.files, [0]);
    assert.deepEqual(index.dirs.get('')?.dirs, ['src']);
    assert.equal(index.dirs.get('')?.totalFiles, 3);
  });
});
