import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { isGhostKey } from '#src/features/app/lib/isGhostKey.ts';
import { cyclicGraph } from '#test/support/lib/cyclicGraph.ts';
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

  it('tells a folder that holds only ghosts apart', () => {
    const nested = cyclicGraph(['src/a.ts'], []);
    assert.equal(isGhostKey('d:src', nested), false);
    assert.equal(isGhostKey('d:vanished', nested), true);
    assert.equal(isGhostKey('d:', nested), false);
  });

  it('ignores no key', () => {
    assert.equal(isGhostKey(null, HEAD), false);
  });
});
