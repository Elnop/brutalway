import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { Backdropped } from '#src/features/root/RootTypes.ts';
import { landingBackdrop } from '#src/features/root/lib/landingBackdrop.ts';
import { syntheticGraph } from '#test/support/lib/syntheticGraph.ts';

function view(backdrop?: () => string): Backdropped<string> {
  return backdrop === undefined ? {} : { backdrop };
}

describe('landingBackdrop', () => {
  it('draws the backdrop of the first view that has one', () => {
    const views = [view(), view(() => 'graph')];
    assert.equal(landingBackdrop(views, syntheticGraph([], [])), 'graph');
  });

  it('has none when no view offers one', () => {
    assert.equal(landingBackdrop([view()], syntheticGraph([], [])), null);
  });
});
