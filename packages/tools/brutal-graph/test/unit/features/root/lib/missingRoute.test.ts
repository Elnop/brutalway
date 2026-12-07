import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { Route } from '#src/features/root/RootTypes.ts';
import { rememberedMissing, shownRoute } from '#src/features/root/lib/missingRoute.ts';

type IdRoute = Route<{ id: string }>;

const LANDING: IdRoute = { kind: 'landing' };
const UNKNOWN: IdRoute = { kind: 'unknown', id: 'changes' };
const VIEW: IdRoute = { kind: 'view', view: { id: 'simple' } };

describe('rememberedMissing', () => {
  it('remembers an unknown or unavailable view', () => {
    assert.deepEqual(rememberedMissing(UNKNOWN, null), UNKNOWN);
    const unavailable: IdRoute = { kind: 'unavailable', id: 'changes' };
    assert.deepEqual(rememberedMissing(unavailable, null), unavailable);
  });

  it('keeps the same remembered route for the same view', () => {
    const first = rememberedMissing(UNKNOWN, null);
    assert.equal(rememberedMissing({ kind: 'unknown', id: 'changes' }, first), first);
  });

  it('keeps what it remembers while the landing is shown', () => {
    const first = rememberedMissing(UNKNOWN, null);
    assert.equal(rememberedMissing(LANDING, first), first);
  });

  it('forgets once a view opens', () => {
    assert.equal(rememberedMissing(VIEW, rememberedMissing(UNKNOWN, null)), null);
  });
});

describe('shownRoute', () => {
  it('shows the remembered missing view over the landing', () => {
    assert.deepEqual(shownRoute(LANDING, rememberedMissing(UNKNOWN, null)), UNKNOWN);
  });

  it('shows the route itself otherwise', () => {
    assert.equal(shownRoute(LANDING, null), LANDING);
    assert.equal(shownRoute(VIEW, rememberedMissing(UNKNOWN, null)), VIEW);
  });
});
