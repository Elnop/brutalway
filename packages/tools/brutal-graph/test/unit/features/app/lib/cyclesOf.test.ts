import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { cyclesOf } from '#src/features/app/lib/cyclesOf.ts';
import { cyclicGraph } from '#test/support/lib/cyclicGraph.ts';
import { syntheticGraph } from '#test/support/lib/syntheticGraph.ts';
import { testOnly } from '#test/support/lib/focusGraph.ts';

function pathsOf(graphPaths: string[], cycle: number[]): string[] {
  return cycle.map((file) => graphPaths[file] ?? '');
}

describe('cyclesOf', () => {
  it('drops a cycle closing only through a test when tests are hidden', () => {
    assert.deepEqual(cyclesOf(testOnly(), true), []);
    assert.equal(cyclesOf(testOnly(), false).length, 1);
  });

  it('puts the larger cycle first', () => {
    const paths = ['a1.ts', 'a2.ts', 'b1.ts', 'b2.ts', 'b3.ts'];
    const graph = cyclicGraph(paths, [
      ['a1.ts', 'a2.ts'],
      ['a2.ts', 'a1.ts'],
      ['b1.ts', 'b2.ts'],
      ['b2.ts', 'b3.ts'],
      ['b3.ts', 'b1.ts'],
    ]);
    assert.deepEqual(
      cyclesOf(graph, false).map((cycle) => cycle.length),
      [3, 2],
    );
  });

  it('breaks size ties by first path and sorts members by path', () => {
    const paths = ['m2.ts', 'm1.ts', 'k2.ts', 'k1.ts'];
    const graph = cyclicGraph(paths, [
      ['m2.ts', 'm1.ts'],
      ['m1.ts', 'm2.ts'],
      ['k2.ts', 'k1.ts'],
      ['k1.ts', 'k2.ts'],
    ]);
    const named = cyclesOf(graph, false).map((cycle) => pathsOf(paths, cycle));
    assert.deepEqual(named, [
      ['k1.ts', 'k2.ts'],
      ['m1.ts', 'm2.ts'],
    ]);
  });

  it('orders members by path in the tests-hidden branch', () => {
    const paths = ['z.ts', 'y.ts', 'x.test.ts'];
    const graph = cyclicGraph(paths, [
      ['z.ts', 'y.ts'],
      ['y.ts', 'z.ts'],
      ['y.ts', 'x.test.ts'],
    ]);
    const named = cyclesOf(graph, true).map((cycle) => pathsOf(paths, cycle));
    assert.deepEqual(named, [['y.ts', 'z.ts']]);
  });

  it('returns the same array for the same graph and flag', () => {
    const graph = testOnly();
    assert.equal(cyclesOf(graph, true), cyclesOf(graph, true));
    assert.equal(cyclesOf(graph, false), cyclesOf(graph, false));
  });

  it('finds a cycle whatever the persisted cycle flags say', () => {
    const graph = syntheticGraph(
      ['a.ts', 'b.ts'],
      [
        ['a.ts', 'b.ts'],
        ['b.ts', 'a.ts'],
      ],
    );
    assert.equal(cyclesOf(graph, false).length, 1);
    assert.equal(cyclesOf(graph, true).length, 1);
  });
});
