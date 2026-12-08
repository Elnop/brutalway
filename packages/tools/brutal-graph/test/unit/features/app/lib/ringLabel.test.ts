import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { ringLabel } from '#src/features/app/lib/ringLabel.ts';

describe('ringLabel', () => {
  it('splits the file name from its folder', () => {
    assert.deepEqual(ringLabel('src/core/a b.ts'), { name: 'a b.ts', folder: 'src/core' });
  });

  it('has no folder for a file at the root', () => {
    assert.deepEqual(ringLabel('main.ts'), { name: 'main.ts', folder: null });
  });
});
