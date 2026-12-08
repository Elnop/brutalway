import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { filePanel } from '#src/features/app/lib/filePanel.ts';
import { syntheticGraph } from '#test/support/lib/syntheticGraph.ts';

const GRAPH = syntheticGraph(
  ['a.ts', 'b.ts', 'c.test.ts'],
  [
    ['a.ts', 'b.ts'],
    ['c.test.ts', 'b.ts'],
  ],
);

describe('filePanel', () => {
  it('builds a file-only panel with tests hidden', () => {
    const panel = filePanel(GRAPH, 1, true);
    assert.equal(panel.kind, 'Fichier · logique');
    assert.equal(panel.title, 'b.ts');
    assert.deepEqual(panel.facts, [
      ['octets', '1'],
      ['importe', '0'],
      ['importé par', '1'],
    ]);
    assert.deepEqual(
      panel.lists[1]?.items.map((item) => item.label),
      ['a.ts'],
    );
    assert.deepEqual(panel.actions, []);
    assert.deepEqual(panel.uses, []);
    assert.equal(panel.path, null);
    assert.deepEqual(panel.source, { path: 'b.ts', content: null });
  });

  it('counts test importers when tests are shown', () => {
    const panel = filePanel(GRAPH, 1, false);
    assert.deepEqual(panel.facts, [
      ['octets', '1'],
      ['importe', '0'],
      ['importé par', '2'],
    ]);
  });
});
