import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { DEFAULT_ENTRY_POINTS } from '#src/features/root/RootConfig.ts';
import type { EntryPoint, ViewRef } from '#src/features/root/RootTypes.ts';
import { resolveEntryPoints } from '#src/features/root/lib/resolveEntryPoints.ts';

function view(id: string, requires?: string[], layers?: string[]): ViewRef {
  return {
    id,
    ...(requires === undefined ? {} : { requires }),
    ...(layers === undefined ? {} : { layers }),
  };
}

function entry(id: string, viewId: string, requires?: string[]): EntryPoint {
  return {
    id,
    name: id,
    description: '',
    view: viewId,
    state: {},
    ...(requires === undefined ? {} : { requires }),
  };
}

describe('resolveEntryPoints', () => {
  it('hides an entry whose view is not registered', () => {
    const resolved = resolveEntryPoints(
      [entry('a', 'simple'), entry('b', 'gone')],
      [view('simple')],
      {},
    );
    assert.deepEqual(
      resolved.map((item) => item.id),
      ['a'],
    );
  });

  it('hides an entry requiring a missing capability and keeps one with it', () => {
    const entries = [entry('a', 'simple', ['loadRevision']), entry('b', 'simple')];
    const without = resolveEntryPoints(entries, [view('simple')], {});
    const withIt = resolveEntryPoints(entries, [view('simple')], {
      loadRevision: () => Promise.reject(new Error('unused')),
    });
    assert.deepEqual(
      without.map((item) => item.id),
      ['b'],
    );
    assert.deepEqual(
      withIt.map((item) => item.id),
      ['a', 'b'],
    );
  });

  it('hides an entry whose view requires a missing capability', () => {
    const resolved = resolveEntryPoints(
      [entry('a', 'changes')],
      [view('changes', ['loadRevision'])],
      {},
    );
    assert.deepEqual(resolved, []);
  });

  it('hides an entry whose layer its view does not offer', () => {
    const layered: EntryPoint = { ...entry('a', 'simple'), state: { layer: 'cycles' } };
    assert.deepEqual(resolveEntryPoints([layered], [view('simple')], {}), []);
    assert.deepEqual(resolveEntryPoints([layered], [view('simple', undefined, ['x'])], {}), []);
    assert.equal(
      resolveEntryPoints([layered], [view('simple', undefined, ['cycles'])], {}).length,
      1,
    );
  });

  it('resolves the default entry points to the simple view alone', () => {
    const resolved = resolveEntryPoints(DEFAULT_ENTRY_POINTS, [view('simple')], {});
    assert.deepEqual(
      resolved.map((item) => item.name),
      ['Vue simple'],
    );
  });

  it('opens the Santé and Points chauds cards on their dedicated views', () => {
    const resolved = resolveEntryPoints(
      DEFAULT_ENTRY_POINTS,
      [view('simple'), view('cycles'), view('hot')],
      {},
    );
    assert.deepEqual(
      resolved.map((item) => item.name),
      ['Vue simple', 'Santé', 'Points chauds'],
    );
    assert.equal(resolved[1]?.view, 'cycles');
    assert.deepEqual(resolved[1]?.state, {});
    assert.equal(resolved[2]?.view, 'hot');
    assert.deepEqual(resolved[2]?.state, {});
  });

  it('keeps a host entry that tints the simple view with a layer', () => {
    const layered: EntryPoint = { ...entry('health', 'simple'), state: { layer: 'cycles' } };
    const resolved = resolveEntryPoints([layered], [view('simple', undefined, ['cycles'])], {});
    assert.deepEqual(resolved[0]?.state, { layer: 'cycles' });
  });

  it('offers Changements only to a host that can load a comparison', () => {
    const views = [view('simple'), view('cycles'), view('changes', ['loadComparison'])];
    const without = resolveEntryPoints(DEFAULT_ENTRY_POINTS, views, {});
    const withIt = resolveEntryPoints(DEFAULT_ENTRY_POINTS, views, {
      loadComparison: () => Promise.reject(new Error('unused')),
    });
    assert.deepEqual(
      without.map((item) => item.name),
      ['Vue simple', 'Santé'],
    );
    assert.deepEqual(
      withIt.map((item) => item.name),
      ['Vue simple', 'Santé', 'Changements'],
    );
    assert.equal(withIt[2]?.view, 'changes');
  });
});
