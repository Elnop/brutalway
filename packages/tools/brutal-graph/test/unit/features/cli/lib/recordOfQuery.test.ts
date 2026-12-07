import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { recordOfQuery } from '#src/features/cli/lib/recordOfQuery.ts';

describe('recordOfQuery', () => {
  it('groups the values of each key, in order', () => {
    assert.deepEqual(recordOfQuery(new URLSearchParams('base=main&head=dev&base=other')), {
      base: ['main', 'other'],
      head: ['dev'],
    });
  });

  it('gives an empty record without a query', () => {
    assert.deepEqual(recordOfQuery(new URLSearchParams('')), {});
  });
});
