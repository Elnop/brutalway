import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { treeRows } from '#src/features/app/lib/treeRows.ts';
import { syntheticGraph } from '#test/support/lib/syntheticGraph.ts';
import { viewOf } from '#test/support/lib/viewOf.ts';
import { viewStateOf } from '#test/support/lib/viewStateOf.ts';

const GRAPH = syntheticGraph(
  ['src/app/main.ts', 'src/lib/util.ts', 'src/lib/util.test.ts', 'index.ts'],
  [['src/app/main.ts', 'src/lib/util.ts']],
);

function dirRow(path: string, depth: number, open: boolean, isCwd = false): object {
  return { kind: 'dir', path, file: null, depth, isCwd, isSelected: false, open };
}

function fileRow(path: string, file: number, depth: number, isSelected = false): object {
  return { kind: 'file', path, file, depth, isCwd: false, isSelected, open: false };
}

describe('treeRows', () => {
  it('treeRows filters by query and keeps ancestors', () => {
    const state = viewStateOf({ query: ' UTIL ' });
    const rows = treeRows(GRAPH, state, viewOf(GRAPH).index);
    assert.deepEqual(rows, [
      dirRow('src', 0, true),
      dirRow('src/lib', 1, true),
      fileRow('src/lib/util.ts', 1, 2),
    ]);
  });

  it('lists folders before files and opens only the open folders', () => {
    const state = viewStateOf({ cwd: 'src', treeOpen: new Set(['src']), selected: 'f:3' });
    const rows = treeRows(GRAPH, state, viewOf(GRAPH).index);
    assert.deepEqual(rows, [
      dirRow('src', 0, true, true),
      dirRow('src/app', 1, false),
      dirRow('src/lib', 1, false),
      fileRow('index.ts', 3, 0, true),
    ]);
  });

  it('shows test files when tests are not hidden', () => {
    const state = viewStateOf({ hideTests: false, treeOpen: new Set(['src', 'src/lib']) });
    const rows = treeRows(GRAPH, state, viewOf(GRAPH, { hideTests: false }).index);
    assert.deepEqual(
      rows.filter((row) => row.kind === 'file').map((row) => row.path),
      ['src/lib/util.test.ts', 'src/lib/util.ts', 'index.ts'],
    );
  });
});
