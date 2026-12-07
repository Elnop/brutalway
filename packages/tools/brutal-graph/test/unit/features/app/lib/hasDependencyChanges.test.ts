import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { hasDependencyChanges } from '#src/features/app/lib/hasDependencyChanges.ts';
import { comparisonOf } from '#test/support/lib/comparisonOf.ts';

const STATE = { paths: ['a.ts', 'b.ts'], edges: [['a.ts', 'b.ts']] as Array<[string, string]> };

describe('hasDependencyChanges', () => {
  it('is false when only the text of files changed', () => {
    const { diff } = comparisonOf(STATE, STATE, { changed: ['a.ts'] });
    assert.equal(hasDependencyChanges(diff), false);
  });

  it('is true when an import was added or removed', () => {
    const fewer = { ...STATE, edges: [] };
    assert.equal(hasDependencyChanges(comparisonOf(STATE, fewer).diff), true);
    assert.equal(hasDependencyChanges(comparisonOf(fewer, STATE).diff), true);
  });

  it('is true when a file was added or removed', () => {
    const more = { ...STATE, paths: [...STATE.paths, 'c.ts'] };
    assert.equal(hasDependencyChanges(comparisonOf(STATE, more).diff), true);
    assert.equal(hasDependencyChanges(comparisonOf(more, STATE).diff), true);
  });

  it('is true when only an external dependency changed', () => {
    const { diff } = comparisonOf(STATE, STATE);
    const withExternal = {
      ...diff,
      externalEdges: {
        added: [{ path: 'a.ts', externalId: 'package:react', kind: 'static' }],
        removed: [],
        kept: 0,
      },
    };
    assert.equal(hasDependencyChanges(withExternal), true);
  });
});
