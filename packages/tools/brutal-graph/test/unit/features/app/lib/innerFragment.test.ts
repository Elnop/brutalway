import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { innerFragment } from '#src/features/app/lib/innerFragment.ts';

const OPENING = { expanded: ['src', 'src/lib'], collapsed: ['docs'] };

describe('innerFragment', () => {
  it('drops the keys of the source and keeps the others', () => {
    assert.equal(
      innerFragment('#changes?pr=3&sel=src/a.ts&layer=cycles', null),
      '#changes?sel=src/a.ts&layer=cycles',
    );
    assert.equal(innerFragment('#changes?base=main&head=dev&commit=abc', null), '#changes');
  });

  it('adds the computed opening when the link names no folder', () => {
    assert.equal(
      innerFragment('#changes?commit=abc&sel=src/a.ts', OPENING),
      '#changes?sel=src/a.ts&open=src&open=src/lib&shut=docs',
    );
  });

  it('keeps the folders of the link when it names some', () => {
    assert.equal(innerFragment('#changes?commit=abc&open=docs', OPENING), '#changes?open=docs');
    assert.equal(innerFragment('#changes?commit=abc&shut=src', OPENING), '#changes?shut=src');
  });
});
