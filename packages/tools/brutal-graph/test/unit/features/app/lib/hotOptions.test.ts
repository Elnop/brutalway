import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { hotOptions } from '#src/features/app/lib/hotOptions.ts';

describe('hotOptions', () => {
  it('keeps a known measure and drops an unknown one', () => {
    assert.deepEqual(hotOptions.parse({ 'hot.measure': ['out'] }).state, {
      'hot.measure': ['out'],
    });
    assert.deepEqual(hotOptions.parse({ 'hot.measure': ['most'] }).state, {});
  });

  it('writes the measure unless it is the default', () => {
    assert.deepEqual(hotOptions.serialize({ 'hot.measure': ['both'] }), {
      'hot.measure': ['both'],
    });
    assert.deepEqual(hotOptions.serialize({ 'hot.measure': ['in'] }), {});
    assert.deepEqual(hotOptions.serialize({}), {});
  });
});
