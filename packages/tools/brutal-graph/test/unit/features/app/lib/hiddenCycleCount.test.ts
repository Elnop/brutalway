import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { hiddenCycleCount } from '#src/features/app/lib/hiddenCycleCount.ts';
import { cyclicGraph } from '#test/support/lib/cyclicGraph.ts';
import { testOnly } from '#test/support/lib/focusGraph.ts';

describe('hiddenCycleCount', () => {
  it('counts the cycle that closes only through a test', () => {
    assert.equal(hiddenCycleCount(testOnly()), 1);
  });

  it('does not count a cycle that survives without its test member', () => {
    const graph = cyclicGraph(
      ['a.ts', 'b.ts', 't.test.ts'],
      [
        ['a.ts', 'b.ts'],
        ['b.ts', 't.test.ts'],
        ['t.test.ts', 'a.ts'],
        ['b.ts', 'a.ts'],
      ],
    );
    assert.equal(hiddenCycleCount(graph), 0);
  });
});
