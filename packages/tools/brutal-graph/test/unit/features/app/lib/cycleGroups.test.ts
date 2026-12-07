import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { cycleGroups } from '#src/features/app/lib/cycleGroups.ts';
import { cyclicGraph } from '#test/support/lib/cyclicGraph.ts';

describe('cycleGroups', () => {
  it('finds nothing in a graph without cycle', () => {
    const graph = cyclicGraph(['a.ts', 'b.ts'], [['a.ts', 'b.ts']]);
    assert.deepEqual(cycleGroups(graph).groups, []);
    assert.equal(cycleGroups(graph).groupOf.size, 0);
  });

  it('counts a file importing itself as a cycle of one file', () => {
    const graph = cyclicGraph(['a.ts', 'b.ts'], [['a.ts', 'a.ts']]);
    assert.deepEqual(cycleGroups(graph).groups, [[0]]);
  });

  it('keeps two disjoint cycles apart, ordered by their first path', () => {
    const graph = cyclicGraph(
      ['z/x.ts', 'z/y.ts', 'a/p.ts', 'a/q.ts', 'm.ts'],
      [
        ['z/x.ts', 'z/y.ts'],
        ['z/y.ts', 'z/x.ts'],
        ['a/p.ts', 'a/q.ts'],
        ['a/q.ts', 'a/p.ts'],
        ['m.ts', 'a/p.ts'],
      ],
    );
    const { groups, groupOf } = cycleGroups(graph);
    assert.deepEqual(groups, [
      [2, 3],
      [0, 1],
    ]);
    assert.equal(groupOf.get(2), 0);
    assert.equal(groupOf.get(1), 1);
    assert.equal(groupOf.has(4), false);
  });

  it('merges nested loops into one component', () => {
    const graph = cyclicGraph(
      ['c.ts', 'a.ts', 'b.ts', 'd.ts'],
      [
        ['a.ts', 'b.ts'],
        ['b.ts', 'a.ts'],
        ['b.ts', 'c.ts'],
        ['c.ts', 'b.ts'],
        ['c.ts', 'd.ts'],
      ],
    );
    assert.deepEqual(cycleGroups(graph).groups, [[1, 2, 0]]);
  });

  it('orders paths by code unit, not by locale', () => {
    const graph = cyclicGraph(
      ['b.ts', 'B.ts', 'a.ts'],
      [
        ['b.ts', 'B.ts'],
        ['B.ts', 'b.ts'],
      ],
    );
    assert.deepEqual(cycleGroups(graph).groups, [[1, 0]]);
  });

  it('computes once per graph', () => {
    const graph = cyclicGraph(['a.ts', 'b.ts'], [['a.ts', 'a.ts']]);
    assert.equal(cycleGroups(graph), cycleGroups(graph));
  });
});
