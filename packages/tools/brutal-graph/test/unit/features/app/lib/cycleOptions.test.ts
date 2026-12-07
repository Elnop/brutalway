import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { cycleOptions } from '#src/features/app/lib/cycleOptions.ts';

describe('cycleOptions', () => {
  it('reads the only-in-cycle flag', () => {
    assert.deepEqual(cycleOptions.parse({ 'cycles.only': ['1'] }).state, {
      'cycles.only': ['1'],
    });
  });

  it('drops a value other than 1 and any unknown key', () => {
    assert.deepEqual(cycleOptions.parse({ 'cycles.only': ['2'] }).state, {});
    assert.deepEqual(cycleOptions.parse({ 'cycles.other': ['1'] }).state, {});
  });

  it('writes the flag only when it is on', () => {
    assert.deepEqual(cycleOptions.serialize({ 'cycles.only': ['1'] }), { 'cycles.only': ['1'] });
    assert.deepEqual(cycleOptions.serialize({ 'cycles.only': [] }), {});
    assert.deepEqual(cycleOptions.serialize({}), {});
  });
});
