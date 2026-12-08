import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { GroupSideBox, SideBox } from '#src/features/app/AppTypes.ts';
import { withExclusions } from '#src/features/app/lib/withExclusions.ts';

function groupOf(key: string): GroupSideBox {
  return {
    kind: 'group',
    key,
    label: key,
    count: 2,
    typeOnly: 0,
    openable: true,
    members: [],
    excludes: [],
  };
}

function excludesOf(boxes: SideBox[]): Array<string[] | null> {
  return boxes.map((box) => (box.kind === 'group' ? box.excludes : null));
}

describe('withExclusions', () => {
  it('names the sibling folders that sit below a group', () => {
    const boxes = withExclusions([
      groupOf('src/lib'),
      groupOf('src/lib/card'),
      groupOf('src/lib/deck/x'),
      groupOf('src/ui'),
    ]);
    assert.deepEqual(excludesOf(boxes), [['card', 'deck/x'], [], [], []]);
  });

  it('counts an opened sibling as a folder below the group', () => {
    const open: SideBox = { kind: 'open', key: 'src/lib/card', label: 'card', children: [] };
    const [lib] = withExclusions([groupOf('src/lib'), open]);
    assert.deepEqual(lib?.kind === 'group' && lib.excludes, ['card']);
  });

  it('leaves the root, the others and the rest groups alone', () => {
    const boxes = withExclusions([groupOf(''), groupOf('…'), groupOf('lib/+'), groupOf('lib')]);
    assert.deepEqual(excludesOf(boxes), [[], [], [], []]);
  });

  it('does not take a folder with the same prefix for a child', () => {
    const boxes = withExclusions([groupOf('src/lib'), groupOf('src/library')]);
    assert.deepEqual(excludesOf(boxes), [[], []]);
  });

  it('keeps the excluded line of a folder whose name ends with a plus', () => {
    const boxes = withExclusions([groupOf('src/c++'), groupOf('src/c++/card'), groupOf('src/a…b')]);
    assert.deepEqual(excludesOf(boxes), [['card'], [], []]);
  });
});
