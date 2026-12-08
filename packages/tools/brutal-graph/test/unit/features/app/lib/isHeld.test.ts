import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { SideBox } from '#src/features/app/AppTypes.ts';
import { isHeld } from '#src/features/app/lib/isHeld.ts';

const FILE: SideBox = { kind: 'file', file: 3, typeOnly: false };
const GROUP: SideBox = {
  kind: 'group',
  key: 'lib',
  label: 'lib',
  count: 2,
  typeOnly: 0,
  openable: true,
  members: [5, 6],
  excludes: [],
};
const OPEN: SideBox = { kind: 'open', key: 'lib', label: 'lib', children: [FILE] };

describe('isHeld', () => {
  it('holds a file box that is the selection', () => {
    assert.equal(isHeld(FILE, 3), true);
    assert.equal(isHeld(FILE, 4), false);
  });

  it('holds a group that has the selection among its members', () => {
    assert.equal(isHeld(GROUP, 6), true);
    assert.equal(isHeld(GROUP, 3), false);
  });

  it('never holds an open frame, its children do', () => {
    assert.equal(isHeld(OPEN, 3), false);
  });

  it('holds nothing without a selection', () => {
    assert.equal(isHeld(FILE, null), false);
    assert.equal(isHeld(GROUP, null), false);
  });
});
