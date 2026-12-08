import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { fileBasics } from '#src/features/app/lib/fileBasics.ts';
import { syntheticGraph } from '#test/support/lib/syntheticGraph.ts';

const GRAPH = syntheticGraph(
  ['a.ts', 'b.ts', 'c.test.ts'],
  [
    ['a.ts', 'b.ts'],
    ['c.test.ts', 'b.ts'],
  ],
);

describe('fileBasics', () => {
  it('counts importers without hidden tests', () => {
    const basics = fileBasics(GRAPH, 1, true);
    assert.deepEqual(basics.facts, [
      ['octets', '1'],
      ['importe', '0'],
      ['importé par', '1'],
    ]);
    assert.equal(basics.title, 'b.ts');
  });

  it('counts importers from tests when shown', () => {
    assert.deepEqual(fileBasics(GRAPH, 1, false).facts[2], ['importé par', '2']);
  });

  it('lists importers sorted', () => {
    const lists = fileBasics(GRAPH, 1, false).lists;
    assert.deepEqual(
      lists[1]?.items.map((item) => item.label),
      ['a.ts', 'c.test.ts'],
    );
  });
});
