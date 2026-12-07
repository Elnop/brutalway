import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { cycleFolderCounts } from '#src/features/app/lib/cycleFolderCounts.ts';
import { cyclicGraph } from '#test/support/lib/cyclicGraph.ts';

describe('cycleFolderCounts', () => {
  it('counts the cycle edges inside a folder and in its ancestors', () => {
    const graph = cyclicGraph(
      ['src/a/x.ts', 'src/a/y.ts', 'src/b/z.ts', 'lib/q.ts'],
      [
        ['src/a/x.ts', 'src/a/y.ts'],
        ['src/a/y.ts', 'src/a/x.ts'],
        ['src/b/z.ts', 'lib/q.ts'],
      ],
    );
    const counts = cycleFolderCounts(graph);
    assert.equal(counts.get('src/a'), 2);
    assert.equal(counts.get('src'), 2);
    assert.equal(counts.get('src/b'), undefined);
    assert.equal(counts.get('lib'), undefined);
  });

  it('counts a cycle edge once for each folder it touches', () => {
    const graph = cyclicGraph(
      ['a/x.ts', 'b/y.ts'],
      [
        ['a/x.ts', 'b/y.ts'],
        ['b/y.ts', 'a/x.ts'],
      ],
    );
    const counts = cycleFolderCounts(graph);
    assert.equal(counts.get('a'), 2);
    assert.equal(counts.get('b'), 2);
    assert.equal(counts.get(''), 2);
  });

  it('is empty without cycle and computed once per graph', () => {
    const graph = cyclicGraph(['a/x.ts', 'b/y.ts'], [['a/x.ts', 'b/y.ts']]);
    assert.equal(cycleFolderCounts(graph).size, 0);
    assert.equal(cycleFolderCounts(graph), cycleFolderCounts(graph));
  });
});
