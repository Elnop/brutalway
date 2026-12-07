import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { missingViewId, routeKey } from '#src/features/root/lib/routeKey.ts';

describe('routeKey', () => {
  it('names the landing, a view and a missing view', () => {
    assert.equal(routeKey({ kind: 'landing' }), '');
    assert.equal(routeKey({ kind: 'view', view: { id: 'simple' } }), 'simple');
    assert.equal(routeKey({ kind: 'unknown', id: 'gone' }), 'gone');
  });
});

describe('missingViewId', () => {
  it('is set only for unknown and unavailable views', () => {
    assert.equal(missingViewId({ kind: 'unknown', id: 'a' }), 'a');
    assert.equal(missingViewId({ kind: 'unavailable', id: 'b' }), 'b');
    assert.equal(missingViewId({ kind: 'landing' }), null);
  });
});
