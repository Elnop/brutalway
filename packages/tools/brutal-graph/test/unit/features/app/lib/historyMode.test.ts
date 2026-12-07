import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { RoutedState } from '#src/features/app/AppTypes.ts';
import { historyMode } from '#src/features/app/lib/historyMode.ts';
import { viewStateOf } from '#test/support/lib/viewStateOf.ts';

function routed(changes: Partial<RoutedState> = {}): RoutedState {
  return { ...viewStateOf(), view: 'simple', ...changes };
}

describe('historyMode', () => {
  it('pushes when the selection changes', () => {
    assert.equal(historyMode(routed(), routed({ selected: 'f:1' })), 'push');
  });

  it('pushes when the target of a path changes', () => {
    const selected = routed({ selected: 'f:1' });
    assert.equal(historyMode(selected, routed({ selected: 'f:1', target: 'f:2' })), 'push');
    assert.equal(historyMode(routed({ selected: 'f:1', target: 'f:2' }), selected), 'push');
  });

  it('pushes when the folder changes', () => {
    assert.equal(historyMode(routed(), routed({ cwd: 'src' })), 'push');
  });

  it('pushes when the view changes', () => {
    assert.equal(historyMode(routed(), routed({ view: 'other' })), 'push');
  });

  it('replaces when only settings change', () => {
    const changes: Array<Partial<RoutedState>> = [
      { depth: 'all' },
      { budget: 30 },
      { hideTests: false },
      { expanded: new Set(['src']) },
      { layer: 'cycles' },
    ];
    for (const change of changes) {
      assert.equal(historyMode(routed(), routed(change)), 'replace');
    }
  });

  it('replaces when nothing changes', () => {
    assert.equal(historyMode(routed(), routed()), 'replace');
  });

  it('replaces when only the shown external kinds change', () => {
    assert.equal(historyMode(routed(), routed({ ext: ['package'] })), 'replace');
    assert.equal(historyMode(routed({ ext: ['http'] }), routed({ ext: [] })), 'replace');
  });

  it('replaces when hiding the externals drops the selected external', () => {
    const before = routed({ selected: 'x:package:react', ext: ['package'] });
    assert.equal(historyMode(before, routed({ ext: [] })), 'replace');
  });

  it('pushes when an external is selected', () => {
    assert.equal(
      historyMode(
        routed({ ext: ['package'] }),
        routed({ ext: ['package'], selected: 'x:package:react' }),
      ),
      'push',
    );
  });
});
