import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { memorySourceFs } from '#src/features/analysis/lib/memorySourceFs.ts';

describe('memorySourceFs', () => {
  it('lists paths and reads content', async () => {
    const fs = memorySourceFs('/r', { 'a.ts': 'x' });
    assert.deepEqual(fs.paths, ['a.ts']);
    assert.equal(await fs.read('a.ts'), 'x');
    assert.equal(await fs.read('b.ts'), null);
  });
});
