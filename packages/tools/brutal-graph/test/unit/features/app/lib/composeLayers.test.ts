import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { ActiveLayer, LayerDeclaration } from '#src/features/app/AppTypes.ts';
import { composeLayers } from '#src/features/app/lib/composeLayers.ts';
import { cyclicGraph } from '#test/support/lib/cyclicGraph.ts';
import { layerContextOf } from '#test/support/lib/layerContextOf.ts';

const GRAPH = cyclicGraph(['a.ts'], []);

function activeOf(layer: Partial<LayerDeclaration> & { id: string }): ActiveLayer {
  const declaration = { name: layer.id, description: '', views: ['changes'], ...layer };
  return { layer: declaration, context: layerContextOf(GRAPH) };
}

const OVERLAY = activeOf({
  id: 'changes',
  nodeDecoration: () => ({ className: 'bg-change-added' }),
  edgeDecoration: () => ({ className: 'bg-edge-added' }),
  folderBadge: () => ({ className: 'bg-badge-changes', text: '± 2' }),
  legend: () => [{ label: 'ajouté', swatch: 'bg-swatch-added' }],
  header: () => [{ label: 'Imports ajoutés', value: '1' }],
});

const CYCLES = activeOf({
  id: 'cycles',
  edgeDecoration: () => ({ className: 'bg-edge-cycle' }),
  folderBadge: () => ({ className: 'bg-badge-cycle', text: '↻ 1' }),
  legend: () => [{ label: 'cycle', swatch: 'bg-swatch-cycle' }],
  header: () => [{ label: 'Cycles', value: '1' }],
  filter: () => (file) => file === 0,
});

const EDGE = { a: 'x', b: 'y', n: 1, graphEdges: [0] };

describe('composeLayers', () => {
  it('returns the other one when one of them is missing', () => {
    assert.equal(composeLayers(null, CYCLES), CYCLES);
    assert.equal(composeLayers(OVERLAY, null), OVERLAY);
    assert.equal(composeLayers(null, null), null);
  });

  it('adds up the edge decorations, the legend and the header of both', () => {
    const composed = composeLayers(OVERLAY, CYCLES);
    assert.deepEqual(composed?.layer.edgeDecoration?.(composed.context, EDGE), {
      className: 'bg-edge-added bg-edge-cycle',
    });
    assert.deepEqual(
      composed?.layer.legend?.(composed.context).map((entry) => entry.label),
      ['ajouté', 'cycle'],
    );
    assert.deepEqual(
      composed?.layer.header?.(composed.context).map((figure) => figure.label),
      ['Imports ajoutés', 'Cycles'],
    );
  });

  it('keeps the decoration of the one that has one, and joins the folder badges', () => {
    const composed = composeLayers(OVERLAY, CYCLES);
    assert.deepEqual(composed?.layer.nodeDecoration?.(composed.context, 'f:0'), {
      className: 'bg-change-added',
    });
    assert.deepEqual(composed?.layer.folderBadge?.(composed.context, 'd:src'), {
      className: 'bg-badge-changes',
      text: '± 2 · ↻ 1',
    });
  });

  it('keeps the filter and the controls of the chosen layer', () => {
    const composed = composeLayers(OVERLAY, CYCLES);
    assert.equal(composed?.layer.filter?.(composed.context)?.(0), true);
    assert.equal(composed?.layer.filter?.(composed.context)?.(1), false);
  });
});
