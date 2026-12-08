import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  HOT_BOX_HEIGHT,
  HOT_FRAME_HEADER,
  HOT_FRAME_PAD,
  HOT_ROW_GAP,
} from '#src/features/app/configs/AppConfig.ts';
import type { HotBox, SideBox } from '#src/features/app/AppTypes.ts';
import { hotChildren } from '#src/features/app/lib/hotChildren.ts';

const FILES: SideBox[] = [
  { kind: 'file', file: 1, typeOnly: false },
  { kind: 'file', file: 2, typeOnly: true },
];

function itemOf(box: SideBox): HotBox {
  return { side: 'in', box, x: 100, y: 50, w: 220, h: 200, stroke: 3 };
}

describe('hotChildren', () => {
  it('has no children for a box that is not open', () => {
    assert.deepEqual(hotChildren(itemOf({ kind: 'file', file: 1, typeOnly: false })), []);
  });

  it('stacks the children under the header, inset by the padding', () => {
    const open: SideBox = { kind: 'open', key: 'lib', label: 'lib', children: FILES };
    const [first, second] = hotChildren(itemOf(open));
    assert.deepEqual(
      { x: first?.x, y: first?.y, w: first?.w, h: first?.h },
      {
        x: 100 + HOT_FRAME_PAD,
        y: 50 + HOT_FRAME_HEADER + HOT_ROW_GAP,
        w: 220 - 2 * HOT_FRAME_PAD,
        h: HOT_BOX_HEIGHT,
      },
    );
    assert.equal(second?.y, 50 + HOT_FRAME_HEADER + 2 * HOT_ROW_GAP + HOT_BOX_HEIGHT);
    assert.equal(second?.side, 'in');
  });
});
