import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { ringPoints } from '#src/features/app/lib/ringPoints.ts';

describe('ringPoints', () => {
  it('joins the points as an SVG points attribute', () => {
    assert.equal(
      ringPoints([
        [1, 2],
        [3.5, 4],
      ]),
      '1,2 3.5,4',
    );
  });

  it('is empty without points', () => {
    assert.equal(ringPoints([]), '');
  });
});
