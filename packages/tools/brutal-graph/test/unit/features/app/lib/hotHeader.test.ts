import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { hotHeader } from '#src/features/app/lib/hotHeader.ts';
import { hotGraph } from '#test/support/lib/hotGraph.ts';
import { hotModelOf } from '#test/support/lib/hotModelOf.ts';
import { hotStart } from '#test/support/lib/hotStart.ts';
import { hubGraph } from '#test/support/lib/hubGraph.ts';

describe('hotHeader', () => {
  it('counts the ranked files and offers to show the tests', () => {
    const graph = hotGraph();
    const header = hotHeader(graph, hotStart(), hotModelOf(graph, hotStart()));
    assert.deepEqual(header.figures[0], { label: '2', value: 'fichiers classés', neutral: true });
    assert.deepEqual(header.figures[1], {
      label: 'Tests',
      neutral: true,
      value: 'masqués',
      hint: 'Afficher les fichiers de test',
      action: { type: 'toggleTests' },
    });
    assert.equal(header.stats, '4 fichiers · 6 imports');
  });

  it('offers to hide the tests once they are shown', () => {
    const graph = hotGraph();
    const state = { ...hotStart(), showTests: true };
    const header = hotHeader(graph, state, hotModelOf(graph, state));
    assert.equal(header.figures[1]?.value, 'inclus');
  });

  it('has no tests figure in a graph without tests and writes the singular', () => {
    const graph = hubGraph([1]);
    const header = hotHeader(graph, hotStart(), hotModelOf(graph, hotStart()));
    assert.deepEqual(header.figures, [{ label: '1', value: 'fichier classé', neutral: true }]);
  });
});
