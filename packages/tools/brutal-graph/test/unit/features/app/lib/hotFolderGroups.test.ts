import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  depthOf,
  groupByFolder,
  newGroup,
  parentOf,
} from '#src/features/app/lib/hotFolderGroups.ts';
import { hubGraphOf } from '#test/support/lib/hubGraph.ts';

describe('depthOf', () => {
  it('counts path segments and gives the root 0', () => {
    assert.equal(depthOf(''), 0);
    assert.equal(depthOf('lib'), 1);
    assert.equal(depthOf('lib/a/b'), 3);
  });
});

describe('parentOf', () => {
  it('drops the last segment', () => {
    assert.equal(parentOf('a/b/c'), 'a/b');
    assert.equal(parentOf('a'), '');
  });
});

describe('newGroup', () => {
  it('labels the root racine and any other folder by its path', () => {
    assert.equal(newGroup('').label, 'racine');
    assert.equal(newGroup('lib/a').label, 'lib/a');
    assert.equal(newGroup('lib').openable, true);
  });
});

describe('groupByFolder', () => {
  it('groups by direct folder with counts and type only totals', () => {
    const graph = hubGraphOf(['a.ts', 'lib/b.ts', 'lib/c.ts']);
    const groups = groupByFolder(graph, [
      { file: 1, typeOnly: false },
      { file: 2, typeOnly: true },
      { file: 3, typeOnly: true },
    ]);
    assert.deepEqual(
      groups.map((group) => [group.key, group.count, group.typeOnly]),
      [
        ['', 1, 0],
        ['lib', 2, 2],
      ],
    );
  });
});
