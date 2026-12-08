import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { cyclesFigure } from '#src/features/app/lib/cyclesFigure.ts';
import { cyclicGraph } from '#test/support/lib/cyclicGraph.ts';

describe('cyclesFigure', () => {
  it('counts the cycles in plural', () => {
    const graph = cyclicGraph(
      ['a.ts', 'b.ts', 'c.ts'],
      [
        ['a.ts', 'b.ts'],
        ['b.ts', 'a.ts'],
        ['c.ts', 'c.ts'],
        ['a.ts', 'c.ts'],
      ],
    );
    assert.equal(cyclesFigure(graph), '2 cycles');
  });

  it('counts a single cycle in singular', () => {
    assert.equal(cyclesFigure(cyclicGraph(['a.ts'], [['a.ts', 'a.ts']])), '1 cycle');
  });

  it('says 0 cycle when there is none', () => {
    assert.equal(cyclesFigure(cyclicGraph(['a.ts', 'b.ts'], [['a.ts', 'b.ts']])), '0 cycle');
  });

  it('leaves out a cycle that closes only through a test file', () => {
    const graph = cyclicGraph(
      ['a.ts', 'a.test.ts'],
      [
        ['a.ts', 'a.test.ts'],
        ['a.test.ts', 'a.ts'],
      ],
    );
    assert.equal(cyclesFigure(graph), '0 cycle');
  });
});
