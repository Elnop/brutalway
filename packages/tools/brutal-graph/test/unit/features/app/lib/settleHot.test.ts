import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { settleHot } from '#src/features/app/lib/settleHot.ts';
import { hotGraph } from '#test/support/lib/hotGraph.ts';
import { hotStart } from '#test/support/lib/hotStart.ts';

describe('settleHot', () => {
  it('keeps the groups and a neighbour selection when the centre stays', () => {
    const before = { ...hotStart(), file: 2, by: ['app'], selected: 4 };
    const next = settleHot(hotGraph(), before, { ...before, measure: 'out' });
    assert.deepEqual(next, { ...before, measure: 'out' });
  });

  it('drops a selection that left the neighbourhood', () => {
    const before = { ...hotStart(), file: 2, selected: 3 };
    const next = settleHot(hotGraph(), before, { ...before, measure: 'out' });
    assert.equal(next.selected, null);
    assert.equal(next.file, 2);
  });

  it('forgets everything that hangs on a centre that changed', () => {
    const before = { ...hotStart(), file: 1, by: ['app'], imp: ['lib'], selected: 0 };
    const next = settleHot(hotGraph(), before, { ...before, measure: 'out' });
    assert.deepEqual(next, { ...hotStart(), measure: 'out' });
  });

  it('forgets the groups when the top row changes under a file left unset', () => {
    const before = { ...hotStart(), by: ['app'] };
    const next = settleHot(hotGraph(), before, { ...before, measure: 'out' });
    assert.deepEqual(next.by, []);
  });
});
