import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { SideBox } from '#src/features/app/AppTypes.ts';
import { hotLayout } from '#src/features/app/lib/hotLayout.ts';

function groupOf(key: string, count: number): SideBox {
  return {
    kind: 'group',
    key,
    label: key,
    count,
    typeOnly: 0,
    openable: true,
    members: [],
    excludes: [],
  };
}

describe('hotLayout', () => {
  it('draws a thicker edge for the bigger group', () => {
    const drawing = hotLayout([], [groupOf('a', 4), groupOf('b', 1)]);
    const [first, second] = drawing.boxes;
    assert.ok((first?.stroke ?? 0) > (second?.stroke ?? 0));
    assert.ok(Number.isFinite(first?.stroke) && Number.isFinite(second?.stroke));
    assert.equal(first?.stroke, 7.5);
  });

  it('produces no out box when the left side is empty', () => {
    const drawing = hotLayout([], [groupOf('a', 2)]);
    assert.equal(
      drawing.boxes.some((box) => box.side === 'out'),
      false,
    );
    assert.equal(drawing.boxes.length, 1);
  });

  it('places imports on the left and importers on the right', () => {
    const drawing = hotLayout([groupOf('l', 1)], [groupOf('r', 1)]);
    const out = drawing.boxes.find((box) => box.side === 'out');
    const into = drawing.boxes.find((box) => box.side === 'in');
    assert.ok((out?.x ?? 1) < drawing.centre.x);
    assert.ok((into?.x ?? 0) > drawing.centre.x + drawing.centre.w);
  });

  it('centres the file vertically and gives a finite positive size', () => {
    const drawing = hotLayout(
      [groupOf('l', 1)],
      [groupOf('a', 1), groupOf('b', 2), groupOf('c', 3)],
    );
    assert.equal(drawing.centre.y + drawing.centre.h / 2, drawing.height / 2);
    assert.ok(Number.isFinite(drawing.width) && drawing.width > 0);
    assert.ok(Number.isFinite(drawing.height) && drawing.height > 0);
  });

  it('makes an opened group a frame tall enough for its children', () => {
    const children = [groupOf('a', 1), groupOf('b', 1), groupOf('c', 1)];
    const closed = hotLayout([], [groupOf('x', 3)]);
    const opened = hotLayout([], [{ kind: 'open', key: 'x', label: 'x', children }]);
    assert.ok((opened.boxes[0]?.h ?? 0) > (closed.boxes[0]?.h ?? 0));
    assert.equal(opened.boxes[0]?.stroke, closed.boxes[0]?.stroke);
  });

  it('stays finite with both sides empty', () => {
    const drawing = hotLayout([], []);
    assert.deepEqual(drawing.boxes, []);
    assert.ok(Number.isFinite(drawing.width) && Number.isFinite(drawing.height));
  });

  it('sizes each column and places the centre and the right column after them', () => {
    const drawing = hotLayout([groupOf('a', 1)], [groupOf('b', 1)], { left: 250, right: 200 });
    const [left, right] = drawing.boxes;
    assert.equal(left?.w, 250);
    assert.equal(right?.w, 200);
    assert.equal(drawing.centre.x, 24 + 250 + 60);
    assert.equal(right?.x, drawing.centre.x + drawing.centre.w + 60);
    assert.equal(drawing.width, (right?.x ?? 0) + 200 + 24);
  });
});
