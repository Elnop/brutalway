import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { cachedChangesPreview } from '#src/features/app/lib/cachedChangesPreview.ts';
import type { Comparison } from '#src/shared/graph-format/GraphTypes.ts';
import { comparisonOf } from '#test/support/lib/comparisonOf.ts';

function loader(): { load: () => Promise<Comparison>; calls: () => number } {
  let count = 0;
  return {
    load: () => {
      count += 1;
      return Promise.resolve(comparisonOf({ paths: [], edges: [] }, { paths: [], edges: [] }));
    },
    calls: () => count,
  };
}

describe('cachedChangesPreview', () => {
  it('loads once for two mounts of the same loader', async () => {
    const { load, calls } = loader();
    const first = await cachedChangesPreview(load, new AbortController().signal);
    const second = await cachedChangesPreview(load, new AbortController().signal);
    assert.equal(calls(), 1);
    assert.deepEqual(second, first);
  });

  it('loads again for another loader', async () => {
    const one = loader();
    const other = loader();
    await cachedChangesPreview(one.load, new AbortController().signal);
    await cachedChangesPreview(other.load, new AbortController().signal);
    assert.equal(other.calls(), 1);
  });

  it('forgets a load aborted before it settled', async () => {
    const { load, calls } = loader();
    const controller = new AbortController();
    const pending = cachedChangesPreview(load, controller.signal);
    controller.abort();
    await pending;
    await cachedChangesPreview(load, new AbortController().signal);
    assert.equal(calls(), 2);
  });
});
