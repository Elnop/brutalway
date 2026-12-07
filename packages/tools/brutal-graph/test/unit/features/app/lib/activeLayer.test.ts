import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { activeLayer } from '#src/features/app/lib/activeLayer.ts';
import { fakeLayers } from '#test/support/lib/fakeLayers.ts';

describe('activeLayer', () => {
  it('is null without an id or with an unknown id', () => {
    assert.equal(activeLayer(fakeLayers(), 'simple', null), null);
    assert.equal(activeLayer(fakeLayers(), 'simple', 'nope'), null);
    assert.equal(activeLayer([], 'simple', 'a'), null);
  });

  it('is null for a layer that does not support the view', () => {
    assert.equal(activeLayer(fakeLayers(), 'other', 'a'), null);
  });

  it('finds the layer supporting the view, and follows a switch', () => {
    assert.equal(activeLayer(fakeLayers(), 'simple', 'a')?.id, 'a');
    assert.equal(activeLayer(fakeLayers(), 'simple', 'b')?.id, 'b');
  });
});
