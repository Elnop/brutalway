import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { hotDrawingLegend } from '#src/features/app/lib/hotDrawingLegend.ts';
import { hotGraph } from '#test/support/lib/hotGraph.ts';
import { hotModelOf } from '#test/support/lib/hotModelOf.ts';
import { hotStart } from '#test/support/lib/hotStart.ts';
import { hubGraph } from '#test/support/lib/hubGraph.ts';

describe('hotDrawingLegend', () => {
  it('lists the roles that are drawn and what the thickness means', () => {
    const graph = hubGraph([2]);
    const legend = hotDrawingLegend(graph, hotModelOf(graph, hotStart()));
    assert.deepEqual(
      legend.map((entry) => entry.swatch),
      ['bg-role-module', 'bg-swatch-hot-edge'],
    );
    assert.equal(legend[1]?.label, 'nombre de fichiers (épaisseur)');
  });

  it('adds the dashed type import only when a link is made of type imports', () => {
    const graph = hubGraph([2]);
    const plain = hotDrawingLegend(graph, hotModelOf(graph, hotStart()));
    assert.equal(
      plain.some((entry) => entry.swatch === 'bg-swatch-ring-dashed'),
      false,
    );
    const typed = {
      ...graph,
      edges: graph.edges.map((edge) => ({ ...edge, kind: 'type' as const })),
    };
    const legend = hotDrawingLegend(typed, hotModelOf(typed, hotStart()));
    assert.equal(
      legend.some((entry) => entry.swatch === 'bg-swatch-ring-dashed'),
      true,
    );
  });

  it('is only the thickness entry without a drawing', () => {
    const empty = { ...hotGraph(), edges: [] };
    const legend = hotDrawingLegend(empty, hotModelOf(empty, hotStart()));
    assert.deepEqual(
      legend.map((entry) => entry.swatch),
      ['bg-swatch-hot-edge'],
    );
  });
});
