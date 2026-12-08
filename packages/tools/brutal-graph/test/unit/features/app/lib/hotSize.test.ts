import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { HOT_BOX_HEIGHT, HOT_ROW_GAP } from '#src/features/app/AppConfig.ts';
import type { SideBox } from '#src/features/app/AppTypes.ts';
import { boxCount, boxHeight, columnHeight } from '#src/features/app/lib/hotSize.ts';

const file: SideBox = { kind: 'file', file: 1, typeOnly: false };
const group: SideBox = {
  kind: 'group',
  key: 'a',
  label: 'a',
  count: 5,
  typeOnly: 0,
  openable: true,
  members: [],
};
const open: SideBox = { kind: 'open', key: 'b', label: 'b', children: [file, group] };

describe('boxCount', () => {
  it('counts files, groups and the content of opened groups', () => {
    assert.equal(boxCount(file), 1);
    assert.equal(boxCount(group), 5);
    assert.equal(boxCount(open), 6);
  });
});

describe('boxHeight', () => {
  it('grows an opened group with its children', () => {
    assert.equal(boxHeight(file), HOT_BOX_HEIGHT);
    assert.ok(boxHeight(open) > 2 * HOT_BOX_HEIGHT);
  });
});

describe('columnHeight', () => {
  it('is 0 when empty and adds the gaps between boxes', () => {
    assert.equal(columnHeight([]), 0);
    assert.equal(columnHeight([file, group]), 2 * HOT_BOX_HEIGHT + HOT_ROW_GAP);
  });
});
