import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { layerHeader } from '#src/features/app/lib/layerHeader.ts';
import { fakeScope } from '#test/support/lib/fakeLayers.ts';
import { layerHostOf } from '#test/support/lib/layerHostOf.ts';
import { syntheticGraph } from '#test/support/lib/syntheticGraph.ts';
import { viewStateOf } from '#test/support/lib/viewStateOf.ts';

const GRAPH = syntheticGraph(['main.ts'], []);

function figuresOf(layer: string | null): ReturnType<typeof layerHeader> {
  return layerHeader(layerHostOf(GRAPH, viewStateOf({ layer }), fakeScope()).active);
}

describe('layerHeader', () => {
  it('is empty without an active layer or when the layer has no figure', () => {
    assert.deepEqual(layerHeader(null), []);
    assert.deepEqual(figuresOf(null), []);
    assert.deepEqual(figuresOf('b'), []);
  });

  it('lists the figures of the active layer', () => {
    assert.deepEqual(figuresOf('a'), [{ label: 'Repères', value: '4' }]);
  });
});
