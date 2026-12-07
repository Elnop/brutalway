import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { depKeyOf, externalIdOf } from '#src/features/app/lib/depKey.ts';

describe('depKey', () => {
  it('prefixes the id of an external and reads it back', () => {
    assert.equal(depKeyOf('package:@scope/name'), 'x:package:@scope/name');
    assert.equal(externalIdOf('x:http:?'), 'http:?');
  });

  it('reads no id from the key of a file or a folder', () => {
    assert.equal(externalIdOf('f:1'), null);
    assert.equal(externalIdOf('d:src'), null);
    assert.equal(externalIdOf(null), null);
  });
});
