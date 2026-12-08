import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { fileBox, filesWithRest, groupBox } from '#src/features/app/lib/hotBoxes.ts';
import { hotGroupOf } from '#test/support/lib/hotGroupOf.ts';

describe('hotBoxes', () => {
  it('builds a file box from a neighbour', () => {
    assert.deepEqual(fileBox({ file: 3, typeOnly: true }), {
      kind: 'file',
      file: 3,
      typeOnly: true,
    });
  });

  it('builds a group box that remembers which files it holds', () => {
    const box = groupBox({ ...hotGroupOf('lib', 4), typeOnly: 1 });
    assert.deepEqual(box, {
      kind: 'group',
      key: 'lib',
      label: 'lib',
      count: 4,
      typeOnly: 1,
      openable: true,
      members: [0, 1, 2, 3],
      excludes: [],
    });
  });

  it('collects the members of the folders merged into an others group', () => {
    const parts = [
      hotGroupOf('a', 2),
      { ...hotGroupOf('b', 1), files: [{ file: 7, typeOnly: false }] },
    ];
    const others = { ...hotGroupOf('…', 3), files: [], parts };
    const box = groupBox(others);
    assert.ok(box.kind === 'group');
    assert.deepEqual(box.members, [0, 1, 7]);
  });

  it('shows 7 files then a non-openable rest group', () => {
    const files = Array.from({ length: 10 }, (_, file) => ({ file, typeOnly: file > 7 }));
    const boxes = filesWithRest(files, 'lib');
    assert.equal(boxes.length, 8);
    assert.deepEqual(boxes[7], {
      kind: 'group',
      key: 'lib/+',
      label: '+ 3 fichiers',
      count: 3,
      typeOnly: 2,
      openable: false,
      members: [7, 8, 9],
      excludes: [],
    });
    assert.deepEqual(filesWithRest(files, '')[7], { ...boxes[7], key: '+' });
  });
});
