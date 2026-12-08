import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { HotBox } from '#src/features/app/AppTypes.ts';
import { hotBoxKey } from '#src/features/app/lib/hotBoxKey.ts';

function itemOf(side: HotBox['side'], box: HotBox['box']): HotBox {
  return { side, box, x: 0, y: 0, w: 1, h: 1, stroke: 1 };
}

describe('hotBoxKey', () => {
  it('tells a file from a group of the same side and one side from the other', () => {
    const file = itemOf('in', { kind: 'file', file: 3, typeOnly: false });
    const open = itemOf('in', { kind: 'open', key: 'lib', label: 'lib', children: [] });
    assert.equal(hotBoxKey(file), 'in:3');
    assert.equal(hotBoxKey(open), 'in:lib');
    assert.notEqual(hotBoxKey(itemOf('out', open.box)), hotBoxKey(open));
  });
});
