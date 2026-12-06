import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { legendEntries } from '#src/features/app/lib/legendEntries.ts';
import { syntheticGraph } from '#test/support/lib/syntheticGraph.ts';
import { viewOf } from '#test/support/lib/viewOf.ts';

const GRAPH = syntheticGraph(['src/a.ts', 'src/a.test.ts', 'other/b.ts'], []);

describe('legendEntries', () => {
  it('lists the folder kinds then the roles present in the current folder', () => {
    const { structure } = viewOf(GRAPH, { cwd: 'src', hideTests: false });
    assert.deepEqual(legendEntries(GRAPH, structure), [
      { label: 'dossier ouvert (▾ pour replier)', swatch: 'bg-swatch-open' },
      { label: 'dossier replié ▸ (clic pour ouvrir)', swatch: 'bg-swatch-folded' },
      { label: 'extérieur', swatch: 'bg-swatch-ext' },
      { label: 'logique', swatch: 'bg-role-module' },
      { label: 'test', swatch: 'bg-role-test' },
    ]);
  });

  it('leaves out the roles of hidden files', () => {
    const { structure } = viewOf(GRAPH, { cwd: 'src' });
    assert.deepEqual(
      legendEntries(GRAPH, structure).map((entry) => entry.swatch),
      ['bg-swatch-open', 'bg-swatch-folded', 'bg-swatch-ext', 'bg-role-module'],
    );
  });
});
