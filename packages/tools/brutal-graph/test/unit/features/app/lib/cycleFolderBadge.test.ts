import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { cycleFolderBadge } from '#src/features/app/lib/cycleFolderBadge.ts';
import { cyclicGraph } from '#test/support/lib/cyclicGraph.ts';
import { layerContextOf } from '#test/support/lib/layerContextOf.ts';

const GRAPH = cyclicGraph(
  ['a/x.ts', 'a/y.ts', 'b/z.ts'],
  [
    ['a/x.ts', 'a/y.ts'],
    ['a/y.ts', 'a/x.ts'],
  ],
);

describe('cycleFolderBadge', () => {
  it('shows the number of cycle edges on a folder that has some', () => {
    assert.deepEqual(cycleFolderBadge(layerContextOf(GRAPH), 'd:a'), {
      className: 'bg-badge-cycle',
      text: '↻ 2',
    });
  });

  it('shows nothing on a clean folder, a file or an outside group', () => {
    const context = layerContextOf(GRAPH);
    assert.equal(cycleFolderBadge(context, 'd:b'), null);
    assert.equal(cycleFolderBadge(context, 'f:0'), null);
    assert.equal(cycleFolderBadge(context, 'o:a'), null);
  });
});
