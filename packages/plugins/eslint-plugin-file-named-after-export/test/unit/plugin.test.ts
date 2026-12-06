import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import plugin from '#src/plugin.ts';

describe('plugin', () => {
  it('exposes the rule as file-named-after-export/file-named-after-export', () => {
    assert.equal(plugin.meta?.name, 'file-named-after-export');
    assert.deepEqual(Object.keys(plugin.rules ?? {}), ['file-named-after-export']);
  });
});
