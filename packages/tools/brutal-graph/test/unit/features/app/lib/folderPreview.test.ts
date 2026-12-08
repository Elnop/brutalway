import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { folderPreview } from '#src/features/app/lib/folderPreview.ts';
import { syntheticGraph } from '#test/support/lib/syntheticGraph.ts';

describe('folderPreview', () => {
  it('ranks the top-level folders by file count, nested files included, tests left out', () => {
    const graph = syntheticGraph(
      ['api/a.ts', 'api/deep/b.ts', 'ui/c.ts', 'ui/c.test.ts', 'top.ts'],
      [],
    );
    assert.deepEqual(folderPreview(graph), [
      { label: 'api', value: 2, share: 1 },
      { label: 'ui', value: 1, share: 0.5 },
    ]);
  });

  it('keeps the five largest folders', () => {
    const paths = ['a', 'b', 'c', 'd', 'e', 'f', 'g'].map((folder) => `${folder}/x.ts`);
    assert.equal(folderPreview(syntheticGraph(paths, [])).length, 5);
  });

  it('handles a single folder', () => {
    assert.deepEqual(folderPreview(syntheticGraph(['only/a.ts', 'only/b.ts'], [])), [
      { label: 'only', value: 2, share: 1 },
    ]);
  });

  it('is empty without folders and on an empty graph', () => {
    assert.deepEqual(folderPreview(syntheticGraph(['a.ts'], [])), []);
    assert.deepEqual(folderPreview(syntheticGraph([], [])), []);
  });
});
