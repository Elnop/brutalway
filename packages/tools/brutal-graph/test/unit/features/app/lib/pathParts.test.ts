import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { pathParts } from '#src/features/app/lib/pathParts.ts';

describe('pathParts', () => {
  it('splits the file name from its folder', () => {
    assert.deepEqual(pathParts('src/core/a b.ts'), { name: 'a b.ts', folder: 'src/core' });
  });

  it('has no folder for a file at the root', () => {
    assert.deepEqual(pathParts('main.ts'), { name: 'main.ts', folder: null });
  });
});
