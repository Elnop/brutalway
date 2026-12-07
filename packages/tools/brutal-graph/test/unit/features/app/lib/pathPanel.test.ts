import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { pathPanel } from '#src/features/app/lib/pathPanel.ts';
import { syntheticGraph } from '#test/support/lib/syntheticGraph.ts';
import { viewStateOf } from '#test/support/lib/viewStateOf.ts';

const GRAPH = syntheticGraph(
  ['a.ts', 'b.ts', 'c.ts', 'd.ts'],
  [
    ['a.ts', 'b.ts'],
    ['a.ts', 'c.ts'],
    ['b.ts', 'd.ts'],
    ['c.ts', 'd.ts'],
    ['d.ts', 'a.ts'],
  ],
);

function labels(actions: Array<{ label: string }> | undefined): string[] {
  return (actions ?? []).map((entry) => entry.label);
}

describe('pathPanel', () => {
  it('has nothing without a target', () => {
    assert.equal(pathPanel(GRAPH, viewStateOf({ selected: 'f:0' })), null);
  });

  it('asks for the target while picking', () => {
    const panel = pathPanel(GRAPH, viewStateOf({ selected: 'f:0', picking: true }));
    assert.match(panel?.message ?? '', /Cliquez sur le fichier cible/u);
    assert.deepEqual(panel?.actions, [
      { label: 'Fermer', action: { type: 'pick', open: false }, primary: false },
    ]);
  });

  it('lists the steps of the browsed path and offers to browse the others', () => {
    const state = viewStateOf({ selected: 'f:0', target: 'f:3', pathIndex: 1 });
    const panel = pathPanel(GRAPH, state);
    assert.equal(panel?.position, 'Chemin 2 / 2');
    assert.deepEqual(
      panel?.steps.map((step) => step.label),
      ['a.ts', 'c.ts', 'd.ts'],
    );
    assert.deepEqual(labels(panel?.actions), ['précédent', 'suivant', 'Fermer']);
  });

  it('does not offer to browse a single path', () => {
    const state = viewStateOf({ selected: 'f:0', target: 'f:1' });
    assert.deepEqual(labels(pathPanel(GRAPH, state)?.actions), ['Fermer']);
  });

  it('says there is no path and offers the reverse one when it exists', () => {
    const graph = syntheticGraph(['a.ts', 'b.ts', 'c.ts'], [['b.ts', 'a.ts']]);
    const none = pathPanel(graph, viewStateOf({ selected: 'f:0', target: 'f:2' }));
    assert.equal(none?.message, 'Aucun chemin d’import de a.ts vers c.ts');
    assert.deepEqual(labels(none?.actions), ['Fermer']);
    const reversible = pathPanel(graph, viewStateOf({ selected: 'f:0', target: 'f:1' }));
    assert.equal(reversible?.message, 'Aucun chemin d’import de a.ts vers b.ts');
    assert.deepEqual(labels(reversible?.actions), ['Voir le chemin inverse', 'Fermer']);
  });
});
