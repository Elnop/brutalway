import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { folderViewFragment } from '#src/features/app/lib/folderViewFragment.ts';
import { syntheticGraph } from '#test/support/lib/syntheticGraph.ts';

const GRAPH = syntheticGraph(['a.ts', 'src/a b.ts'], []);

describe('folderViewFragment', () => {
  it('selects the file on the layer', () => {
    assert.equal(folderViewFragment(GRAPH, 0, 'cycles', false), '#simple?sel=a.ts&layer=cycles');
  });

  it('encodes the path and keeps tests', () => {
    assert.equal(
      folderViewFragment(GRAPH, 1, 'hot', true),
      '#simple?sel=src/a%20b.ts&tests=1&layer=hot',
    );
  });
});
