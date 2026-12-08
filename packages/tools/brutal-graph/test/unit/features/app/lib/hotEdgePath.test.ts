import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { HotBox } from '#src/features/app/AppTypes.ts';
import { hotEdgePath } from '#src/features/app/lib/hotEdgePath.ts';

const CENTRE = { x: 300, y: 100, w: 200, h: 60 };
const BOX: HotBox['box'] = { kind: 'file', file: 1, typeOnly: false };

describe('hotEdgePath', () => {
  it('leaves the right edge of the centre for a box on the right', () => {
    const item: HotBox = { side: 'in', box: BOX, x: 700, y: 20, w: 220, h: 40, stroke: 2 };
    assert.equal(hotEdgePath(CENTRE, item), 'M 500 130 C 600 130, 600 40, 700 40');
  });

  it('leaves the left edge of the centre for a box on the left', () => {
    const item: HotBox = { side: 'out', box: BOX, x: 24, y: 200, w: 220, h: 40, stroke: 2 };
    assert.equal(hotEdgePath(CENTRE, item), 'M 300 130 C 272 130, 272 220, 244 220');
  });
});
