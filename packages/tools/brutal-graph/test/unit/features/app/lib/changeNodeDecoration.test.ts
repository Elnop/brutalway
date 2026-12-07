import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { changeNodeDecoration } from '#src/features/app/lib/changeNodeDecoration.ts';
import { changesModelOf } from '#test/support/lib/changesModelOf.ts';

const MODEL = changesModelOf();

describe('changeNodeDecoration', () => {
  it('marks the added, removed and changed files differently', () => {
    assert.deepEqual(changeNodeDecoration(MODEL, 'f:2'), { className: 'bg-change-added' });
    assert.deepEqual(changeNodeDecoration(MODEL, 'f:4'), { className: 'bg-change-removed' });
    assert.deepEqual(changeNodeDecoration(MODEL, 'f:0'), { className: 'bg-change-changed' });
  });

  it('leaves the other files and the folders plain', () => {
    assert.equal(changeNodeDecoration(MODEL, 'f:3'), null);
    assert.equal(changeNodeDecoration(MODEL, 'd:src'), null);
  });
});
