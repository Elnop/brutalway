import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { EntryPoint } from '#src/features/root/RootTypes.ts';
import { entryFragment } from '#src/features/root/lib/entryFragment.ts';

function entry(view: string, state: Record<string, string>): EntryPoint {
  return { id: view, name: view, description: '', view, state };
}

describe('entryFragment', () => {
  it('writes the view and its state as a fragment', () => {
    assert.equal(entryFragment(entry('simple', { layer: 'cycles' })), '#simple?layer=cycles');
  });

  it('writes the view alone when there is no state', () => {
    assert.equal(entryFragment(entry('simple', {})), '#simple');
  });

  it('escapes values like any fragment', () => {
    assert.equal(entryFragment(entry('simple', { sel: 'a b' })), '#simple?sel=a%20b');
  });
});
