import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { spansFolders } from '#src/features/app/lib/spansFolders.ts';
import { monorepoGraph } from '#test/support/lib/monorepoGraph.ts';

describe('spansFolders', () => {
  it('is false when every member sits in the same folder', () => {
    assert.equal(spansFolders(monorepoGraph(), [0, 1, 2]), false);
  });

  it('is true when the members are in several folders', () => {
    assert.equal(spansFolders(monorepoGraph(), [0, 3]), true);
  });
});
