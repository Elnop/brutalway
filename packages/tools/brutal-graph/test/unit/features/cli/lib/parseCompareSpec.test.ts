import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { parseCompareSpec } from '#src/features/cli/lib/parseCompareSpec.ts';

describe('parseCompareSpec', () => {
  it('compares one ref with the working tree', () => {
    assert.deepEqual(parseCompareSpec('main'), { base: 'main', head: null });
  });

  it('compares two refs', () => {
    assert.deepEqual(parseCompareSpec('v1..feature/x'), { base: 'v1', head: 'feature/x' });
  });

  it('refuses an empty side', () => {
    assert.deepEqual(parseCompareSpec('..main'), {
      error: '--compare expects <ref> or <base>..<head>, got "..main"',
    });
    assert.ok('error' in parseCompareSpec('main..'));
    assert.ok('error' in parseCompareSpec(''));
  });
});
