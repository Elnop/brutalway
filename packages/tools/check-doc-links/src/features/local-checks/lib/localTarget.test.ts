import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { localTarget } from '#src/features/local-checks/lib/localTarget.ts';

describe('localTarget', () => {
  it('a bare fragment has an empty path', () => {
    assert.deepEqual(localTarget('#top'), { path: '', fragment: 'top' });
  });

  it('the fragment starts at the first hash and keeps a question mark', () => {
    assert.deepEqual(localTarget('a.md#x?y'), { path: 'a.md', fragment: 'x?y' });
  });

  it('the query is stripped and the path is percent-decoded', () => {
    assert.deepEqual(localTarget('b%20c.md?v=1'), { path: 'b c.md', fragment: undefined });
  });

  it('a url with a scheme or starting with two slashes is not local', () => {
    assert.equal(localTarget('https://a.b/c'), undefined);
    assert.equal(localTarget('mailto:a@b.c'), undefined);
    assert.equal(localTarget('//cdn/x.js'), undefined);
  });
});
