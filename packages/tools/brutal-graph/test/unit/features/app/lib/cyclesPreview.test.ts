import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { cyclesPreview } from '#src/features/app/lib/cyclesPreview.ts';
import { cyclicGraph } from '#test/support/lib/cyclicGraph.ts';

const TRIANGLE: Array<[string, string]> = [
  ['a.ts', 'b.ts'],
  ['b.ts', 'c.ts'],
  ['c.ts', 'a.ts'],
];

describe('cyclesPreview', () => {
  it('says Aucun cycle and draws nothing when there is none', () => {
    const preview = cyclesPreview(cyclicGraph(['a.ts', 'b.ts'], [['a.ts', 'b.ts']]));
    assert.deepEqual(preview, { headline: 'Aucun cycle', more: null, drawing: null });
  });

  it('draws the largest cycle and counts the others', () => {
    const graph = cyclicGraph(
      ['a.ts', 'b.ts', 'c.ts', 'd.ts', 'e.ts'],
      [...TRIANGLE, ['d.ts', 'd.ts'], ['e.ts', 'e.ts']],
    );
    const preview = cyclesPreview(graph);
    assert.equal(preview.headline, '3 cycles');
    assert.equal(preview.more, '+2 autres');
    assert.equal(preview.drawing?.nodes.length, 3);
  });

  it('uses the singular for one other cycle', () => {
    const graph = cyclicGraph(['a.ts', 'b.ts', 'c.ts', 'd.ts'], [...TRIANGLE, ['d.ts', 'd.ts']]);
    assert.equal(cyclesPreview(graph).more, '+1 autre');
  });

  it('has no more line for a single cycle', () => {
    const preview = cyclesPreview(cyclicGraph(['a.ts', 'b.ts', 'c.ts'], TRIANGLE));
    assert.equal(preview.headline, '1 cycle');
    assert.equal(preview.more, null);
  });

  it('ignores a cycle closed only through a test and handles an empty graph', () => {
    const viaTest = cyclicGraph(
      ['a.ts', 'a.test.ts'],
      [
        ['a.ts', 'a.test.ts'],
        ['a.test.ts', 'a.ts'],
      ],
    );
    assert.equal(cyclesPreview(viaTest).drawing, null);
    assert.equal(cyclesPreview(cyclicGraph([], [])).headline, 'Aucun cycle');
  });

  it('lays a two-file cycle out horizontally', () => {
    const pair = cyclicGraph(
      ['a.ts', 'b.ts'],
      [
        ['a.ts', 'b.ts'],
        ['b.ts', 'a.ts'],
      ],
    );
    const nodes = cyclesPreview(pair).drawing?.nodes ?? [];
    assert.equal(nodes.length, 2);
    assert.equal(nodes[0]?.y, nodes[1]?.y);
    assert.notEqual(nodes[0]?.x, nodes[1]?.x);
  });
});
