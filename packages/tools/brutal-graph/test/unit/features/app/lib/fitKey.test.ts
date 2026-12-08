import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { ViewState } from '#src/features/app/AppTypes.ts';
import { fitKey } from '#src/features/app/lib/fitKey.ts';
import { viewStateOf } from '#test/support/lib/viewStateOf.ts';

function keyOf(state: ViewState): string {
  return fitKey(state, state.hideInactive);
}

describe('fitKey', () => {
  it('changes when a folder is expanded or collapsed', () => {
    const base = keyOf(viewStateOf());
    assert.notEqual(keyOf(viewStateOf({ expanded: new Set(['a']) })), base);
    assert.notEqual(keyOf(viewStateOf({ collapsed: new Set(['a']) })), base);
    assert.notEqual(
      keyOf(viewStateOf({ expanded: new Set(['a']) })),
      keyOf(viewStateOf({ collapsed: new Set(['a']) })),
    );
  });

  it('changes once the stage is measured', () => {
    const frame = { size: { w: 1, h: 1 }, insets: { top: 0, bottom: 0, left: 0, right: 0 } };
    assert.notEqual(keyOf(viewStateOf({ frame })), keyOf(viewStateOf()));
  });

  it('changes with the budget so that the view refits', () => {
    const base = keyOf(viewStateOf());
    assert.notEqual(keyOf(viewStateOf({ budget: 80 })), base);
    assert.notEqual(keyOf(viewStateOf({ budget: 80 })), keyOf(viewStateOf({ budget: 90 })));
  });

  it('ignores the order in which folders were toggled', () => {
    assert.equal(
      keyOf(viewStateOf({ expanded: new Set(['a', 'b']), collapsed: new Set(['c', 'd']) })),
      keyOf(viewStateOf({ expanded: new Set(['b', 'a']), collapsed: new Set(['d', 'c']) })),
    );
  });

  it('ignores the tree search and the panels', () => {
    assert.equal(
      keyOf(viewStateOf({ query: 'x', showTree: false, treeOpen: new Set(['a']) })),
      keyOf(viewStateOf()),
    );
  });

  it('ignores the selection and the depth while inactive folders are shown', () => {
    assert.equal(keyOf(viewStateOf({ selected: 'd:a', depth: 3 })), keyOf(viewStateOf()));
  });

  it('follows the selection and the depth while inactive folders are hidden', () => {
    const hidden = viewStateOf({ hideInactive: true });
    assert.notEqual(keyOf({ ...hidden, selected: 'd:a' }), keyOf(hidden));
    assert.notEqual(keyOf({ ...hidden, depth: 3 }), keyOf(hidden));
  });

  it('changes with the shown external kinds so that the view refits', () => {
    const base = keyOf(viewStateOf());
    assert.notEqual(keyOf(viewStateOf({ ext: ['package'] })), base);
    assert.notEqual(
      keyOf(viewStateOf({ ext: ['package'] })),
      keyOf(viewStateOf({ ext: ['package', 'http'] })),
    );
  });

  it('ignores the selection when the focus does not prune what is shown', () => {
    const hidden = viewStateOf({ hideInactive: true });
    assert.equal(fitKey({ ...hidden, selected: 'd:a', depth: 3 }, false), fitKey(hidden, false));
  });
});
