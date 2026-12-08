import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { EntryPoint, PreviewProps, Previewable } from '#src/features/root/RootTypes.ts';
import { cardPreviews } from '#src/features/root/lib/cardPreviews.ts';
import { syntheticGraph } from '#test/support/lib/syntheticGraph.ts';

const PROPS: PreviewProps = { graph: syntheticGraph([], []), capabilities: {} };

function entry(id: string, view: string, state: Record<string, string> = {}): EntryPoint {
  return { id, name: id, description: '', view, state };
}

function view(id: string, preview?: (props: PreviewProps) => string): Previewable<string> {
  return { id, ...(preview === undefined ? {} : { preview }) };
}

function recorder(seen: PreviewProps[]): (props: PreviewProps) => string {
  return function record(props) {
    seen.push(props);
    return 'ring';
  };
}

describe('cardPreviews', () => {
  it('gives each entry the preview of its view and omits views without one', () => {
    const entries = [entry('health', 'cycles'), entry('simple', 'simple')];
    const previews = cardPreviews(entries, [view('cycles', () => 'ring'), view('simple')], PROPS);
    assert.deepEqual(previews, { health: 'ring' });
  });

  it('passes the graph and the capabilities to the preview', () => {
    const seen: PreviewProps[] = [];
    cardPreviews([entry('a', 'cycles')], [view('cycles', recorder(seen))], PROPS);
    assert.deepEqual(seen, [PROPS]);
  });

  it('gives the preview to every entry opening the view and ignores unknown views', () => {
    const entries = [entry('a', 'cycles'), entry('b', 'cycles'), entry('c', 'gone')];
    const previews = cardPreviews(entries, [view('cycles', () => 'ring')], PROPS);
    assert.deepEqual(previews, { a: 'ring', b: 'ring' });
  });

  it('gives nothing to an entry that opens its view with a state of its own', () => {
    const entries = [entry('a', 'cycles'), entry('b', 'cycles', { layer: 'x' })];
    const previews = cardPreviews(entries, [view('cycles', () => 'ring')], PROPS);
    assert.deepEqual(previews, { a: 'ring' });
  });
});
