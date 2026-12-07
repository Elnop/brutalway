import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { sourceRecord } from '#src/shared/graph-format/lib/sourceRecord.ts';

describe('sourceRecord', () => {
  it('writes the keys of each source', () => {
    assert.deepEqual(sourceRecord({ kind: 'default' }), {});
    assert.deepEqual(sourceRecord({ kind: 'pr', number: 7 }), { pr: ['7'] });
    assert.deepEqual(sourceRecord({ kind: 'commit', sha: 'abc' }), { commit: ['abc'] });
    assert.deepEqual(sourceRecord({ kind: 'commits', base: 'a', head: 'b' }), {
      base: ['a'],
      head: ['b'],
    });
    assert.deepEqual(sourceRecord({ kind: 'worktree', base: 'a' }), { base: ['a'] });
  });
});
