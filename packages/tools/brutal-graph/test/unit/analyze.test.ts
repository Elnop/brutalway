import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { analyze } from '#src/analyze.ts';

describe('analyze entry', () => {
  it('loads', () => {
    assert.equal(analyze(), true);
  });
});
