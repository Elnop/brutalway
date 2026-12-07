import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { ViewRef } from '#src/features/root/RootTypes.ts';
import { routeOf } from '#src/features/root/lib/routeOf.ts';

const SIMPLE: ViewRef = { id: 'simple' };

describe('routeOf', () => {
  it('routes an empty fragment to the landing', () => {
    assert.deepEqual(routeOf('', [SIMPLE], {}), { kind: 'landing' });
    assert.deepEqual(routeOf('#', [SIMPLE], {}), { kind: 'landing' });
  });

  it('routes a registered view id to that view whatever follows', () => {
    assert.deepEqual(routeOf('#simple', [SIMPLE], {}), { kind: 'view', view: SIMPLE });
    assert.deepEqual(routeOf('#simple?depth=3', [SIMPLE], {}), { kind: 'view', view: SIMPLE });
  });

  it('routes an unregistered view id to unknown', () => {
    assert.deepEqual(routeOf('#changes?pr=1', [SIMPLE], {}), { kind: 'unknown', id: 'changes' });
  });

  it('routes a view requiring a missing capability to unavailable', () => {
    const changes = { id: 'changes', requires: ['loadRevision'] };
    assert.deepEqual(routeOf('#changes', [changes], {}), { kind: 'unavailable', id: 'changes' });
  });

  it('routes the changes view only when the host can load a comparison', () => {
    const changes = { id: 'changes', requires: ['loadComparison'] };
    const capabilities = { loadComparison: () => Promise.reject(new Error('unused')) };
    assert.deepEqual(routeOf('#changes?pr=3', [changes], capabilities), {
      kind: 'view',
      view: changes,
    });
    assert.deepEqual(routeOf('#changes?pr=3', [changes], {}), {
      kind: 'unavailable',
      id: 'changes',
    });
  });
});
