import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { changeSummary, changeSummaryText } from '#src/features/app/lib/changeSummary.ts';
import { comparisonOf } from '#test/support/lib/comparisonOf.ts';

describe('changeSummary', () => {
  it('counts added, changed and removed files', () => {
    const comparison = comparisonOf(
      { paths: ['a.ts', 'b.ts', 'k.ts'], edges: [] },
      { paths: ['a.ts', 'c.ts', 'k.ts'], edges: [] },
      { changed: ['k.ts'] },
    );
    assert.deepEqual(changeSummary(comparison), { added: 1, changed: 1, removed: 1 });
  });

  it('counts a rename as a change', () => {
    const comparison = comparisonOf(
      { paths: ['old.ts'], edges: [] },
      { paths: ['new.ts'], edges: [] },
      { renames: [{ from: 'old.ts', to: 'new.ts' }] },
    );
    assert.deepEqual(changeSummary(comparison), { added: 0, changed: 1, removed: 0 });
  });
});

describe('changeSummaryText', () => {
  it('writes the three counts', () => {
    assert.equal(changeSummaryText({ added: 3, changed: 5, removed: 1 }), '+3 ~5 −1');
  });

  it('says there is no change in progress', () => {
    assert.equal(
      changeSummaryText({ added: 0, changed: 0, removed: 0 }),
      'Aucune modification en cours',
    );
  });
});
