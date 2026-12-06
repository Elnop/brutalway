import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { treeEntries } from '#src/features/app/lib/treeEntries.ts';
import { syntheticGraph } from '#test/support/lib/syntheticGraph.ts';
import { treeRowsOf } from '#test/support/lib/treeRowsOf.ts';
import { viewStateOf } from '#test/support/lib/viewStateOf.ts';

const GRAPH = syntheticGraph(['src/a.ts', 'src/lib/b.ts', 'main.ts'], []);

function entriesOf(changes: Parameters<typeof viewStateOf>[0]) {
  const state = viewStateOf(changes);
  return treeEntries(GRAPH, treeRowsOf(GRAPH, state));
}

describe('treeEntries', () => {
  it('labels folders and files and goes into a folder on click', () => {
    assert.deepEqual(entriesOf({ treeOpen: new Set(['src']), selected: 'f:2' }), [
      {
        key: 'd:src',
        label: 'src/',
        title: 'src',
        indent: 10,
        caret: '▾',
        expanded: true,
        swatch: null,
        tone: 'plain',
        action: { type: 'go', cwd: 'src' },
      },
      {
        key: 'd:src/lib',
        label: 'lib/',
        title: 'src/lib',
        indent: 24,
        caret: '▸',
        expanded: false,
        swatch: null,
        tone: 'plain',
        action: { type: 'go', cwd: 'src/lib' },
      },
      {
        key: 'f:0',
        label: 'a.ts',
        title: 'src/a.ts',
        indent: 24,
        caret: '',
        expanded: null,
        swatch: 'bg-role-module',
        tone: 'plain',
        action: { type: 'revealFile', file: 0 },
      },
      {
        key: 'f:2',
        label: 'main.ts',
        title: 'main.ts',
        indent: 10,
        caret: '',
        expanded: null,
        swatch: 'bg-role-module',
        tone: 'selected',
        action: { type: 'revealFile', file: 2 },
      },
    ]);
  });

  it('folds or unfolds the current folder instead of going into it', () => {
    const [current] = entriesOf({ cwd: 'src' });
    assert.equal(current?.tone, 'cwd');
    assert.deepEqual(current?.action, { type: 'toggleTreeDir', path: 'src' });
  });
});
