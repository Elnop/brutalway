import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { readTsconfigPaths } from '#src/features/analysis/lib/readTsconfigPaths.ts';

describe('readTsconfigPaths', () => {
  it('reads paths from JSON with comments and trailing commas', () => {
    const text = `{
      // line comment
      "compilerOptions": {
        /* block */
        "paths": { "@/*": ["./src/*"], "url": ["http://x//y"], },
      },
    }`;
    assert.deepEqual(readTsconfigPaths(text), { '@/*': ['./src/*'], url: ['http://x//y'] });
  });

  it('returns null without paths or on invalid JSON', () => {
    assert.equal(readTsconfigPaths('{ "compilerOptions": {} }'), null);
    assert.equal(readTsconfigPaths('not json'), null);
  });

  it('reads a tsconfig that starts with a byte order mark', () => {
    const text = '\uFEFF{ "compilerOptions": { "paths": { "@/*": ["./src/*"] } } }';
    assert.deepEqual(readTsconfigPaths(text), { '@/*': ['./src/*'] });
  });
});
