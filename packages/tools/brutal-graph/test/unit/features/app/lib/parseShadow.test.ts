import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { parseShadow } from '#src/features/app/lib/parseShadow.ts';

describe('parseShadow', () => {
  it('reads a hard shadow with its color first', () => {
    assert.deepEqual(parseShadow('rgb(20, 20, 20) 3px 3px 0px 0px'), {
      dx: 3,
      dy: 3,
      color: 'rgb(20, 20, 20)',
    });
  });

  it('reads a hard shadow with its color last', () => {
    assert.deepEqual(parseShadow('3px 3px 0 #141414'), { dx: 3, dy: 3, color: '#141414' });
  });

  it('ignores no shadow and blurred shadows', () => {
    assert.equal(parseShadow('none'), null);
    assert.equal(parseShadow('rgba(0, 0, 0, 0.3) 0px 2px 8px 0px'), null);
  });
});
