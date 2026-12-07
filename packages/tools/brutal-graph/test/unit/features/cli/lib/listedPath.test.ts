import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { listedPath } from '#src/features/cli/lib/listedPath.ts';
import { cyclicGraph } from '#test/support/lib/cyclicGraph.ts';

const GRAPH = cyclicGraph(['src/a.ts'], []);

describe('listedPath', () => {
  it('accepts a path the graph lists', () => {
    assert.equal(listedPath(GRAPH, 'src/a.ts'), 'src/a.ts');
  });

  it('refuses a path that is not listed, absolute, climbing or holding a NUL', () => {
    for (const path of [
      'src/b.ts',
      '/etc/passwd',
      '../a.ts',
      'src/../src/a.ts',
      'src/a.ts\0',
      null,
    ]) {
      assert.equal(listedPath(GRAPH, path), null, String(path));
    }
  });
});
