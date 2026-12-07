import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { checkFormatVersion } from '#src/shared/graph-format/lib/checkFormatVersion.ts';

describe('checkFormatVersion', () => {
  it('accepts the supported version', () => {
    assert.equal(checkFormatVersion('2.0'), 'ok');
  });

  it('accepts an older major', () => {
    assert.equal(checkFormatVersion('1.0'), 'ok');
  });

  it('flags a newer minor', () => {
    assert.equal(checkFormatVersion('2.3'), 'newer-minor');
  });

  it('flags a newer major', () => {
    assert.equal(checkFormatVersion('3.0'), 'newer-major');
  });

  it('flags a malformed or non-string version as invalid', () => {
    assert.equal(checkFormatVersion('x'), 'invalid');
    assert.equal(checkFormatVersion(1), 'invalid');
    assert.equal(checkFormatVersion(undefined), 'invalid');
  });

  it('compares against a given supported version', () => {
    assert.equal(checkFormatVersion('1.2', '1.5'), 'ok');
    assert.equal(checkFormatVersion('1.6', '1.5'), 'newer-minor');
    assert.equal(checkFormatVersion('1.0', '2.0'), 'ok');
  });
});
