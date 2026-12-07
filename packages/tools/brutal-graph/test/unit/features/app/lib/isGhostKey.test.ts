import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { isGhostKey } from '#src/features/app/lib/isGhostKey.ts';
import { sampleExternalGraph } from '#test/support/lib/externalGraph.ts';

const HEAD = sampleExternalGraph();
const LAST = HEAD.files.length - 1;
const KNOWN = HEAD.externals[0]?.id ?? '';

describe('isGhostKey', () => {
  it('tells the files past the end of the head apart', () => {
    assert.equal(isGhostKey(`f:${LAST}`, HEAD), false);
    assert.equal(isGhostKey(`f:${LAST + 1}`, HEAD), true);
  });

  it('tells an external that is not in the head apart', () => {
    assert.equal(isGhostKey(`x:${KNOWN}`, HEAD), false);
    assert.equal(isGhostKey('x:package:gone', HEAD), true);
  });

  it('ignores folders and no key', () => {
    assert.equal(isGhostKey('d:src', HEAD), false);
    assert.equal(isGhostKey(null, HEAD), false);
  });
});
