import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { sourceFragment } from '#src/features/app/lib/sourceFragment.ts';

describe('sourceFragment', () => {
  it('moves to another source and keeps the settings, not the selection or the folders', () => {
    assert.equal(
      sourceFragment(
        '#changes?commit=a&sel=src/a.ts&cwd=src&open=src&shut=docs&layer=cycles&ext=all',
        {
          kind: 'commit',
          sha: 'b',
        },
      ),
      '#changes?commit=b&layer=cycles&ext=all',
    );
  });

  it('goes to the default source by dropping every key of the source', () => {
    assert.equal(sourceFragment('#changes?pr=3&tests=1', { kind: 'default' }), '#changes?tests=1');
  });
});
