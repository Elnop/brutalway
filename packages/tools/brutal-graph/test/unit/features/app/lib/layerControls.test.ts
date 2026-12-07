import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { layerControls } from '#src/features/app/lib/layerControls.ts';
import { fakeScope } from '#test/support/lib/fakeLayers.ts';
import { layerHostOf } from '#test/support/lib/layerHostOf.ts';
import { syntheticGraph } from '#test/support/lib/syntheticGraph.ts';
import { viewStateOf } from '#test/support/lib/viewStateOf.ts';

const GRAPH = syntheticGraph(['main.ts'], []);

function controlsOf(layer: string | null): ReturnType<typeof layerControls> {
  return layerControls(layerHostOf(GRAPH, viewStateOf({ layer }), fakeScope()).active);
}

describe('layerControls', () => {
  it('is empty without an active layer or when the layer has none', () => {
    assert.deepEqual(layerControls(null), []);
    assert.deepEqual(controlsOf(null), []);
    assert.deepEqual(controlsOf('b'), []);
  });

  it('lists the controls of the active layer', () => {
    assert.deepEqual(
      controlsOf('a').map((control) => control.id),
      ['a.only'],
    );
  });
});
