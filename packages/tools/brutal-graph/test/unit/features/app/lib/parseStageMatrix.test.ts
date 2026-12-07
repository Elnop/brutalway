import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { parseStageMatrix } from '#src/features/app/lib/parseStageMatrix.ts';

describe('parseStageMatrix', () => {
  it('reads the pan and zoom from the computed transform of the stage', () => {
    assert.deepEqual(parseStageMatrix('matrix(0.75, 0, 0, 0.75, -120.5, 40)'), {
      zoom: 0.75,
      panX: -120.5,
      panY: 40,
    });
  });

  it('gives no view when the stage has no transform', () => {
    assert.equal(parseStageMatrix('none'), null);
    assert.equal(parseStageMatrix(''), null);
  });
});
