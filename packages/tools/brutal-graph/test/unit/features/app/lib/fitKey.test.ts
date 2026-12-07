import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { fitKey } from '#src/features/app/lib/fitKey.ts';
import { viewStateOf } from '#test/support/lib/viewStateOf.ts';

describe('fitKey', () => {
  it('changes when a folder is expanded or collapsed', () => {
    const base = fitKey(viewStateOf());
    assert.notEqual(fitKey(viewStateOf({ expanded: new Set(['a']) })), base);
    assert.notEqual(fitKey(viewStateOf({ collapsed: new Set(['a']) })), base);
    assert.notEqual(
      fitKey(viewStateOf({ expanded: new Set(['a']) })),
      fitKey(viewStateOf({ collapsed: new Set(['a']) })),
    );
  });

  it('changes once the stage is measured', () => {
    const frame = { size: { w: 1, h: 1 }, insets: { top: 0, bottom: 0, left: 0, right: 0 } };
    assert.notEqual(fitKey(viewStateOf({ frame })), fitKey(viewStateOf()));
  });

  it('changes with the budget so that the view refits', () => {
    const base = fitKey(viewStateOf());
    assert.notEqual(fitKey(viewStateOf({ budget: 80 })), base);
    assert.notEqual(fitKey(viewStateOf({ budget: 80 })), fitKey(viewStateOf({ budget: 90 })));
  });

  it('ignores the order in which folders were toggled', () => {
    assert.equal(
      fitKey(viewStateOf({ expanded: new Set(['a', 'b']), collapsed: new Set(['c', 'd']) })),
      fitKey(viewStateOf({ expanded: new Set(['b', 'a']), collapsed: new Set(['d', 'c']) })),
    );
  });

  it('ignores the tree search and the panels', () => {
    assert.equal(
      fitKey(viewStateOf({ query: 'x', showTree: false, treeOpen: new Set(['a']) })),
      fitKey(viewStateOf()),
    );
  });

  it('ignores the selection and the depth while inactive folders are shown', () => {
    assert.equal(fitKey(viewStateOf({ selected: 'd:a', depth: 3 })), fitKey(viewStateOf()));
  });

  it('follows the selection and the depth while inactive folders are hidden', () => {
    const hidden = viewStateOf({ hideInactive: true });
    assert.notEqual(fitKey({ ...hidden, selected: 'd:a' }), fitKey(hidden));
    assert.notEqual(fitKey({ ...hidden, depth: 3 }), fitKey(hidden));
  });

  it('changes with the shown external kinds so that the view refits', () => {
    const base = fitKey(viewStateOf());
    assert.notEqual(fitKey(viewStateOf({ ext: ['package'] })), base);
    assert.notEqual(
      fitKey(viewStateOf({ ext: ['package'] })),
      fitKey(viewStateOf({ ext: ['package', 'http'] })),
    );
  });
});
