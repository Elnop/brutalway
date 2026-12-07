import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { outerFragment } from '#src/features/app/lib/outerFragment.ts';

describe('outerFragment', () => {
  it('puts the keys of the source in front of the state of the view', () => {
    assert.equal(
      outerFragment('#changes?sel=src/a.ts&layer=cycles', { kind: 'pr', number: 3 }),
      '#changes?pr=3&sel=src/a.ts&layer=cycles',
    );
    assert.equal(
      outerFragment('#changes', { kind: 'commits', base: 'main', head: 'dev' }),
      '#changes?base=main&head=dev',
    );
  });

  it('writes nothing for the default source and replaces a stale source', () => {
    assert.equal(outerFragment('#changes?sel=a.ts', { kind: 'default' }), '#changes?sel=a.ts');
    assert.equal(
      outerFragment('#changes?commit=old&sel=a.ts', { kind: 'commit', sha: 'new' }),
      '#changes?commit=new&sel=a.ts',
    );
  });
});
