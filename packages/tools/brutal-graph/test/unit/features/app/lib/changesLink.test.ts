import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { changesLink } from '#src/features/app/lib/changesLink.ts';
import type { LinkBinding } from '#src/shared/fragment-format/FragmentTypes.ts';

type Call = { mode: 'push' | 'replace'; fragment: string };

function binding(fragment: string): { link: LinkBinding; writes: Call[]; ignored: string[][] } {
  const writes: Call[] = [];
  const ignored: string[][] = [];
  const link: LinkBinding = {
    view: 'changes',
    fragment,
    revision: 4,
    onWrite: (mode, written) => writes.push({ mode, fragment: written }),
    onIgnored: (items, cleaned) => {
      ignored.push([...items, cleaned]);
    },
  };
  return { link, writes, ignored };
}

const SCOPE = {
  source: { kind: 'commit', sha: 'abc' } as const,
  ignored: ['head=x'],
  opening: { expanded: ['src'], collapsed: [] },
};

describe('changesLink', () => {
  it('shows the view a fragment without the source and with the computed opening', () => {
    const { link } = binding('#changes?commit=abc&sel=src/a.ts');
    const inner = changesLink(link, SCOPE);
    assert.equal(inner.fragment, '#changes?sel=src/a.ts&open=src');
    assert.equal(inner.view, 'changes');
    assert.equal(inner.revision, 4);
  });

  it('gives the source back in what the view writes', () => {
    const { link, writes } = binding('#changes?commit=abc');
    changesLink(link, SCOPE).onWrite('push', '#changes?sel=src/a.ts&open=src&open=lib');
    assert.deepEqual(writes, [
      { mode: 'push', fragment: '#changes?commit=abc&sel=src/a.ts&open=src&open=lib' },
    ]);
  });

  it('does not write the computed opening, only the folders the user changed', () => {
    const { link, writes } = binding('#changes?commit=abc');
    changesLink(link, SCOPE).onWrite('replace', '#changes?sel=src/a.ts&open=src');
    assert.deepEqual(writes, [{ mode: 'replace', fragment: '#changes?commit=abc&sel=src/a.ts' }]);
  });

  it('reports the values it ignored with the ones of the source, and keeps the source', () => {
    const { link, ignored } = binding('#changes?commit=abc&head=x');
    changesLink(link, SCOPE).onIgnored(['sel=nope'], '#changes?layer=cycles');
    assert.deepEqual(ignored, [['head=x', 'sel=nope', '#changes?commit=abc&layer=cycles']]);
  });
});
