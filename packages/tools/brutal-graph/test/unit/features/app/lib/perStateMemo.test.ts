import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { perStateMemo } from '#src/features/app/lib/perStateMemo.ts';
import { syntheticGraph } from '#test/support/lib/syntheticGraph.ts';
import { viewOf } from '#test/support/lib/viewOf.ts';
import { viewStateOf } from '#test/support/lib/viewStateOf.ts';

const GRAPH = syntheticGraph(['a.ts'], []);
const STRUCTURE = viewOf(GRAPH, {}).structure;

describe('perStateMemo', () => {
  it('computes once per graph, state and context', () => {
    let calls = 0;
    const memo = perStateMemo<string>(() => {
      calls += 1;
      return { ...STRUCTURE };
    });
    const state = viewStateOf();
    const first = memo(GRAPH, state, 'x');
    assert.equal(memo(GRAPH, state, 'x'), first);
    assert.notEqual(memo(GRAPH, state, 'y'), first);
    assert.notEqual(memo(GRAPH, viewStateOf(), 'x'), first);
    assert.equal(calls, 3);
  });
});
