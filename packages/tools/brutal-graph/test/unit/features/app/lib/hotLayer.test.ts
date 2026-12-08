import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { LAYERS } from '#src/features/app/configs/AppConfig.ts';
import { hotLayer } from '#src/features/app/lib/hotLayer.ts';

describe('hotLayer', () => {
  it('is the hotspots layer of the simple view, registered after the cycles layer', () => {
    assert.equal(hotLayer.id, 'hot');
    assert.equal(hotLayer.name, 'Points chauds');
    assert.deepEqual(hotLayer.views, ['simple', 'changes']);
    assert.deepEqual(
      LAYERS.map((layer) => layer.id),
      ['cycles', 'hot'],
    );
  });
});
