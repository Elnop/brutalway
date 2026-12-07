import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { hotFolderBadge } from '#src/features/app/lib/hotFolderBadge.ts';
import { hotContextOf } from '#test/support/lib/hotContextOf.ts';
import { layerContextOf } from '#test/support/lib/layerContextOf.ts';
import { syntheticGraph } from '#test/support/lib/syntheticGraph.ts';

describe('hotFolderBadge', () => {
  it('badges the nodes whose value is high enough, and no other', () => {
    const context = hotContextOf();
    assert.deepEqual(hotFolderBadge(context, 'f:1'), { className: 'bg-badge-hot', text: '4' });
    assert.deepEqual(hotFolderBadge(context, 'f:2'), { className: 'bg-badge-hot', text: '2' });
    assert.equal(hotFolderBadge(context, 'f:0'), null);
  });

  it('shows no badge below the value threshold', () => {
    const quiet = layerContextOf(syntheticGraph(['a.ts', 'b.ts'], [['a.ts', 'b.ts']]));
    assert.equal(hotFolderBadge(quiet, 'f:1'), null);
  });

  it('badges a collapsed folder with its aggregated value', () => {
    const context = hotContextOf({ collapsed: new Set(['lib']) });
    assert.equal(hotFolderBadge(context, 'd:lib')?.text, '6');
  });
});
