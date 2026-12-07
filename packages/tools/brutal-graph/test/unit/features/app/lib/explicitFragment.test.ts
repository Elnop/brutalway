import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { explicitFragment } from '#src/features/app/lib/explicitFragment.ts';

const OPENING = { expanded: ['', 'src'], collapsed: ['src/deep'] };

describe('explicitFragment', () => {
  it('drops the folders when they are the default opening', () => {
    assert.equal(
      explicitFragment('#changes?sel=a.ts&open=src&open=&shut=src/deep', OPENING),
      '#changes?sel=a.ts',
    );
  });

  it('keeps the folders the user changed', () => {
    const changed = '#changes?open=src&open=&shut=src/deep&shut=src/other';
    assert.equal(explicitFragment(changed, OPENING), changed);
  });

  it('leaves a fragment without folders as it is', () => {
    assert.equal(explicitFragment('#changes?sel=a.ts', OPENING), '#changes?sel=a.ts');
  });
});
