import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  parseLayerOptions,
  serializeLayerOptions,
} from '#src/features/app/lib/layerOptionsRecord.ts';
import { fakeLayers } from '#test/support/lib/fakeLayers.ts';

const [LAYER_A, LAYER_B] = fakeLayers();

describe('layerOptionsRecord', () => {
  it('parses only the prefixed keys of the active layer', () => {
    const parsed = parseLayerOptions(
      { 'a.only': ['1'], 'b.only': ['1'], sel: ['x'] },
      LAYER_A ?? null,
    );
    assert.deepEqual(parsed, { state: { 'a.only': ['1'] }, ignored: [], claimed: ['a.only'] });
  });

  it('reports the keys the layer does not recognise', () => {
    const parsed = parseLayerOptions({ 'a.nope': ['1'] }, LAYER_A ?? null);
    assert.deepEqual(parsed.ignored, ['a.nope=1']);
    assert.deepEqual(parsed.state, {});
  });

  it('computes the ignored entries itself, whatever the layer reports', () => {
    const lying = {
      ...LAYER_A,
      options: { parse: () => ({ state: {}, ignored: ['made-up'] }), serialize: () => ({}) },
    };
    const parsed = parseLayerOptions({ 'a.only': ['1', '2'] }, lying);
    assert.deepEqual(parsed.ignored, ['a.only=1', 'a.only=2']);
  });

  it('claims nothing for no layer or a layer without options', () => {
    const empty = { state: {}, ignored: [], claimed: [] };
    assert.deepEqual(parseLayerOptions({ 'a.only': ['1'] }, null), empty);
    assert.deepEqual(parseLayerOptions({ 'b.only': ['1'] }, LAYER_B ?? null), empty);
  });

  it('serializes the options of the active layer and drops the others', () => {
    const state = { 'a.only': ['1'], 'b.only': ['1'] };
    assert.deepEqual(serializeLayerOptions(state, LAYER_A ?? null), { 'a.only': ['1'] });
    assert.deepEqual(serializeLayerOptions(state, LAYER_B ?? null), {});
    assert.deepEqual(serializeLayerOptions(state, null), {});
  });
});
