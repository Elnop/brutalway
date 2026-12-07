import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { hasFragment, startingFragment } from '#src/features/root/lib/startingFragment.ts';

describe('startingFragment', () => {
  it('uses the hash when there is one', () => {
    assert.equal(startingFragment('http://x/#simple', '#simple', '#other'), '#simple');
  });

  it('falls back to the initial fragment when the URL has no hash at all', () => {
    assert.equal(startingFragment('http://x/', '', '#simple'), '#simple');
  });

  it('keeps the landing when the URL ends with a lone hash', () => {
    assert.equal(startingFragment('http://x/page#', '', '#simple'), '');
  });

  it('is empty without an initial fragment', () => {
    assert.equal(startingFragment('http://x/', '', undefined), '');
  });
});

describe('hasFragment', () => {
  it('sees a lone hash as a fragment', () => {
    assert.equal(hasFragment('http://x/page#'), true);
    assert.equal(hasFragment('http://x/page'), false);
  });
});
