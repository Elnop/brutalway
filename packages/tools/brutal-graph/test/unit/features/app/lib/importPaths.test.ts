import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { MAX_IMPORT_PATHS } from '#src/features/app/configs/AppConfig.ts';
import { importPaths } from '#src/features/app/lib/importPaths.ts';
import { syntheticGraph } from '#test/support/lib/syntheticGraph.ts';

const FILES = ['a.ts', 'b.ts', 'c.ts', 'd.ts', 'e.ts', 'a.test.ts'];

function pathsOf(edges: Array<[string, string]>, from: string, to: string): number[][] {
  const graph = syntheticGraph(FILES, edges);
  return importPaths(graph, FILES.indexOf(from), FILES.indexOf(to)).paths;
}

describe('importPaths', () => {
  it('finds a direct import', () => {
    assert.deepEqual(pathsOf([['a.ts', 'b.ts']], 'a.ts', 'b.ts'), [[0, 1]]);
  });

  it('finds the multi-step shortest path and ignores the longer one', () => {
    const edges: Array<[string, string]> = [
      ['a.ts', 'b.ts'],
      ['b.ts', 'c.ts'],
      ['c.ts', 'd.ts'],
      ['a.ts', 'd.ts'],
      ['a.ts', 'e.ts'],
      ['e.ts', 'c.ts'],
    ];
    assert.deepEqual(pathsOf(edges, 'a.ts', 'c.ts'), [
      [0, 1, 2],
      [0, 4, 2],
    ]);
    assert.deepEqual(pathsOf(edges, 'a.ts', 'd.ts'), [[0, 3]]);
  });

  it('returns every shortest path up to the cap', () => {
    const middle = Array.from({ length: 8 }, (_, index) => `m${index}.ts`);
    const files = ['s.ts', ...middle, 't.ts'];
    const edges = middle.flatMap((name): Array<[string, string]> => [
      ['s.ts', name],
      [name, 't.ts'],
    ]);
    const graph = syntheticGraph(files, edges);
    const found = importPaths(graph, 0, files.length - 1).paths;
    assert.equal(found.length, MAX_IMPORT_PATHS);
    assert.equal(MAX_IMPORT_PATHS, 5);
    assert.equal(new Set(found.map((path) => path.join())).size, MAX_IMPORT_PATHS);
    for (const path of found) {
      assert.equal(path.length, 3);
    }
  });

  it('finds nothing when no import leads there and offers the reverse when it exists', () => {
    const graph = syntheticGraph(FILES, [['b.ts', 'a.ts']]);
    assert.deepEqual(importPaths(graph, 0, 1), { paths: [], reverse: true });
    assert.deepEqual(importPaths(graph, 0, 2), { paths: [], reverse: false });
  });

  it('answers with the file itself when source and target are the same', () => {
    assert.deepEqual(pathsOf([['a.ts', 'b.ts']], 'a.ts', 'a.ts'), [[0]]);
  });

  it('terminates on cycles and still returns the shortest path', () => {
    const edges: Array<[string, string]> = [
      ['a.ts', 'b.ts'],
      ['b.ts', 'a.ts'],
      ['b.ts', 'c.ts'],
      ['c.ts', 'b.ts'],
      ['c.ts', 'c.ts'],
    ];
    assert.deepEqual(pathsOf(edges, 'a.ts', 'c.ts'), [[0, 1, 2]]);
  });

  it('goes through a test file', () => {
    const edges: Array<[string, string]> = [
      ['a.ts', 'a.test.ts'],
      ['a.test.ts', 'b.ts'],
    ];
    assert.deepEqual(pathsOf(edges, 'a.ts', 'b.ts'), [[0, 5, 1]]);
  });

  it('answers the last query again as the same object and forgets older ones', () => {
    const graph = syntheticGraph(FILES, [['a.ts', 'b.ts']]);
    const first = importPaths(graph, 0, 1);
    importPaths(graph, 1, 0);
    const again = importPaths(graph, 0, 1);
    assert.notEqual(again, first);
    assert.deepEqual(again, first);
    assert.equal(importPaths(graph, 0, 1), again);
  });
});
