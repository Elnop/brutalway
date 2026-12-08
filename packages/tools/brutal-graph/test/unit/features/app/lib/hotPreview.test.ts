import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { hotPreview } from '#src/features/app/lib/hotPreview.ts';
import { hotGraph } from '#test/support/lib/hotGraph.ts';
import { syntheticGraph } from '#test/support/lib/syntheticGraph.ts';

describe('hotPreview', () => {
  it('ranks the most imported files, tests left out', () => {
    assert.deepEqual(hotPreview(hotGraph()), [
      { label: 'a.ts', value: 3, share: 1 },
      { label: 'b.ts', value: 2, share: 2 / 3 },
    ]);
  });

  it('keeps the five most imported files', () => {
    const hubs = ['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'h7'].map((name) => `${name}.ts`);
    const edges = hubs.map((hub): [string, string] => ['main.ts', hub]);
    const rows = hotPreview(syntheticGraph(['main.ts', ...hubs], edges));
    assert.equal(rows.length, 5);
  });

  it('names a file with its folder when another shown file has the same name', () => {
    const graph = syntheticGraph(
      ['x/index.ts', 'y/index.ts', 'main.ts'],
      [
        ['main.ts', 'x/index.ts'],
        ['main.ts', 'y/index.ts'],
      ],
    );
    assert.deepEqual(
      hotPreview(graph).map((row) => row.label),
      ['x/index.ts', 'y/index.ts'],
    );
  });

  it('is empty without any import and on an empty graph', () => {
    assert.deepEqual(hotPreview(syntheticGraph(['a.ts'], [])), []);
    assert.deepEqual(hotPreview(syntheticGraph([], [])), []);
  });
});
