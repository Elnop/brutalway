import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { layerLegend } from '#src/features/app/lib/layerLegend.ts';
import { fakeScope } from '#test/support/lib/fakeLayers.ts';
import { layerHostOf } from '#test/support/lib/layerHostOf.ts';
import { syntheticGraph } from '#test/support/lib/syntheticGraph.ts';
import { viewStateOf } from '#test/support/lib/viewStateOf.ts';

const GRAPH = syntheticGraph(['main.ts', 'lib/a.ts'], [['main.ts', 'lib/a.ts']]);

function legendOf(layer: string | null): ReturnType<typeof layerLegend> {
  const state = viewStateOf({ layer });
  return layerLegend(layerHostOf(GRAPH, state, fakeScope()).active);
}

describe('layerLegend', () => {
  it('is empty without an active layer', () => {
    assert.deepEqual(layerLegend(null), []);
    assert.deepEqual(legendOf(null), []);
  });

  it('lists the entries of the active layer', () => {
    assert.deepEqual(legendOf('a'), [{ label: 'marqué par A', swatch: 'bg-swatch-a' }]);
  });

  it('shows only the entries of the new layer after a switch', () => {
    assert.deepEqual(legendOf('b'), [{ label: 'marqué par B', swatch: 'bg-swatch-b' }]);
  });
});
