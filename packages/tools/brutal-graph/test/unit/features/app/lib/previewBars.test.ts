import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { previewBars } from '#src/features/app/lib/previewBars.ts';

describe('previewBars', () => {
  it('scales each value against the largest one', () => {
    assert.deepEqual(
      previewBars([
        { label: 'a', value: 4 },
        { label: 'b', value: 2 },
      ]),
      [
        { label: 'a', value: 4, share: 1 },
        { label: 'b', value: 2, share: 0.5 },
      ],
    );
  });

  it('gives nothing for no rows', () => {
    assert.deepEqual(previewBars([]), []);
  });
});
