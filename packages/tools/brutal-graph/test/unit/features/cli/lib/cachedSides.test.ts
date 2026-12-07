import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { Side } from '#src/features/cli/CliTypes.ts';
import { cachedSides } from '#src/features/cli/lib/cachedSides.ts';
import { cyclicGraph } from '#test/support/lib/cyclicGraph.ts';

function counting() {
  const loaded: Array<string | null> = [];
  function load(commit: string | null): Promise<Side> {
    loaded.push(commit);
    return Promise.resolve({
      fs: { root: '/', paths: [], read: () => Promise.resolve(null) },
      graph: cyclicGraph(['a.ts'], []),
    });
  }
  return { loaded, load };
}

describe('cachedSides', () => {
  it('shares one load between concurrent requests for a commit', async () => {
    const { loaded, load } = counting();
    const cached = cachedSides(load, 2);
    const [first, second] = await Promise.all([cached('a'), cached('a')]);
    assert.equal(first, second);
    assert.deepEqual(loaded, ['a']);
  });

  it('never caches the working tree', async () => {
    const { loaded, load } = counting();
    const cached = cachedSides(load, 2);
    await cached(null);
    await cached(null);
    assert.deepEqual(loaded, [null, null]);
  });

  it('forgets the least recently used commit', async () => {
    const { loaded, load } = counting();
    const cached = cachedSides(load, 2);
    await cached('a');
    await cached('b');
    await cached('a');
    await cached('c');
    await cached('a');
    await cached('b');
    assert.deepEqual(loaded, ['a', 'b', 'c', 'b']);
  });

  it('does not keep a failed load', async () => {
    let attempts = 0;
    const cached = cachedSides(() => {
      attempts += 1;
      return Promise.reject(new Error('boom'));
    }, 2);
    await assert.rejects(cached('a'), /boom/u);
    await assert.rejects(cached('a'), /boom/u);
    assert.equal(attempts, 2);
  });
});
