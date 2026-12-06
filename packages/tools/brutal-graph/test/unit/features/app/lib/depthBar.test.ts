import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { depthBar } from '#src/features/app/lib/depthBar.ts';
import { syntheticGraph } from '#test/support/lib/syntheticGraph.ts';
import { viewOf } from '#test/support/lib/viewOf.ts';

const CHAIN = syntheticGraph(
  ['a.ts', 'b.ts', 'c.ts', 'd.ts'],
  [
    ['a.ts', 'b.ts'],
    ['b.ts', 'c.ts'],
    ['c.ts', 'd.ts'],
  ],
);

describe('depthBar', () => {
  it('offers 1, 2, 3 and the whole chain with the deepest side', () => {
    const { focus } = viewOf(CHAIN, { selected: 'f:1', depth: 2 });
    assert.notEqual(focus, null);
    const bar = depthBar(focus ?? assert.fail(), 2);
    assert.deepEqual(bar.choices, [
      { depth: 1, label: '1', title: '1 niveau(x) de chaque côté', pressed: false },
      { depth: 2, label: '2', title: '2 niveau(x) de chaque côté', pressed: true },
      { depth: 3, label: '3', title: '3 niveau(x) de chaque côté', pressed: false },
      {
        depth: 'all',
        label: 'Tout (2)',
        title: 'Toute la chaîne, dans les deux sens',
        pressed: false,
      },
    ]);
  });

  it('shows the forward and backward levels as the mockup does', () => {
    const { focus } = viewOf(CHAIN, { selected: 'f:1', depth: 'all' });
    const bar = depthBar(focus ?? assert.fail(), 'all');
    assert.equal(bar.text, '↓ 2 niv. · ↑ 1 niv.');
    assert.equal(bar.choices.at(-1)?.pressed, true);
  });
});
