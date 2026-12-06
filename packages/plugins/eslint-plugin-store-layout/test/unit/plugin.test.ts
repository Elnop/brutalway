import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import plugin from '#src/plugin.ts';

describe('plugin', () => {
  it('exposes the rule as store-layout/store-layout', () => {
    assert.equal(plugin.meta?.name, 'store-layout');
    assert.deepEqual(Object.keys(plugin.rules ?? {}), ['store-layout']);
  });
});
