import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { EntryPoint, ViewRef } from '#src/features/root/RootTypes.ts';
import { cardFigures } from '#src/features/root/lib/cardFigures.ts';
import { syntheticGraph } from '#test/support/lib/syntheticGraph.ts';

function entry(id: string, view: string): EntryPoint {
  return { id, name: id, description: '', view, state: {} };
}

function view(id: string, figure?: () => string): ViewRef {
  return { id, ...(figure === undefined ? {} : { figure }) };
}

describe('cardFigures', () => {
  it('gives each entry the figure of its view and omits views without one', () => {
    const entries = [entry('health', 'cycles'), entry('simple', 'simple')];
    const views = [view('cycles', () => '3 cycles'), view('simple')];
    assert.deepEqual(cardFigures(entries, views, syntheticGraph([], [])), { health: '3 cycles' });
  });

  it('gives the figure to every entry opening the view', () => {
    const entries = [entry('a', 'cycles'), entry('b', 'cycles')];
    const figures = cardFigures(entries, [view('cycles', () => '1 cycle')], syntheticGraph([], []));
    assert.deepEqual(figures, { a: '1 cycle', b: '1 cycle' });
  });

  it('ignores an entry whose view is unknown', () => {
    assert.deepEqual(cardFigures([entry('a', 'gone')], [], syntheticGraph([], [])), {});
  });
});
