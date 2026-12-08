import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { SideBox } from '#src/features/app/AppTypes.ts';
import { isTypeBox } from '#src/features/app/lib/isTypeBox.ts';

function groupOf(count: number, typeOnly: number): SideBox {
  return {
    kind: 'group',
    key: 'lib',
    label: 'lib',
    count,
    typeOnly,
    openable: true,
    members: [],
    excludes: [],
  };
}

describe('isTypeBox', () => {
  it('is true for a type-only file and a group of type-only files', () => {
    assert.equal(isTypeBox({ kind: 'file', file: 1, typeOnly: true }), true);
    assert.equal(isTypeBox(groupOf(3, 3)), true);
  });

  it('is false when one file is imported otherwise, and for an open frame', () => {
    assert.equal(isTypeBox({ kind: 'file', file: 1, typeOnly: false }), false);
    assert.equal(isTypeBox(groupOf(3, 2)), false);
    assert.equal(isTypeBox({ kind: 'open', key: 'lib', label: 'lib', children: [] }), false);
  });
});
