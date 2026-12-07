import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { legendLayout } from '#src/features/app/lib/legendLayout.ts';

const ENTRY = { label: 'abcdefghij', swatchWidth: 12 };

describe('legendLayout', () => {
  it('takes no room without entries', () => {
    assert.deepEqual(legendLayout([], 400), { slots: [], height: 0 });
  });

  it('keeps the entries on one row while they fit', () => {
    const layout = legendLayout([ENTRY, ENTRY], 600);
    assert.deepEqual(layout.slots, [
      { x: 10, y: 10 },
      { x: 10 + 12 + 5 + 70 + 14, y: 10 },
    ]);
    assert.equal(layout.height, 44);
  });

  it('wraps to a new row when the next entry does not fit', () => {
    const layout = legendLayout([ENTRY, ENTRY, ENTRY], 250);
    assert.deepEqual(
      layout.slots.map((slot) => slot.y),
      [10, 10, 34],
    );
    assert.equal(layout.height, 68);
  });

  it('puts an entry wider than the legend alone on its row', () => {
    const wide = { label: 'x'.repeat(100), swatchWidth: 12 };
    assert.deepEqual(legendLayout([wide, ENTRY], 100).slots, [
      { x: 10, y: 10 },
      { x: 10, y: 34 },
    ]);
  });
});
