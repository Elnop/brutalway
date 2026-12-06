import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { zoomPercent } from '#src/features/app/lib/zoomPercent.ts';

describe('zoomPercent', () => {
  it('rounds the zoom to a percentage', () => {
    assert.equal(zoomPercent(1), '100 %');
    assert.equal(zoomPercent(0.4567), '46 %');
  });
});
