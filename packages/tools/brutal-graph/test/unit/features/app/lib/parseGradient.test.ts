import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { parseGradient } from '#src/features/app/lib/parseGradient.ts';

describe('parseGradient', () => {
  it('reads the two end colors of a linear gradient', () => {
    assert.deepEqual(
      parseGradient('linear-gradient(90deg, rgb(255, 255, 255), rgb(234, 88, 12))'),
      ['rgb(255, 255, 255)', 'rgb(234, 88, 12)'],
    );
  });

  it('ignores other backgrounds', () => {
    assert.equal(parseGradient('none'), null);
    assert.equal(parseGradient('radial-gradient(rgb(0, 0, 0) 1px, transparent 1px)'), null);
  });
});
