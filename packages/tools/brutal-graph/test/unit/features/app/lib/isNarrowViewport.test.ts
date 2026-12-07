import assert from 'node:assert/strict';
import { afterEach, describe, it } from 'node:test';
import { isNarrowViewport } from '#src/features/app/lib/isNarrowViewport.ts';

const original = Object.getOwnPropertyDescriptor(globalThis, 'matchMedia');

function stubMatchMedia(matches: (query: string) => boolean): void {
  Object.defineProperty(globalThis, 'matchMedia', {
    configurable: true,
    value: (query: string) => ({ matches: matches(query) }),
  });
}

afterEach(() => {
  if (original === undefined) {
    Reflect.deleteProperty(globalThis, 'matchMedia');
  } else {
    Object.defineProperty(globalThis, 'matchMedia', original);
  }
});

describe('isNarrowViewport', () => {
  it('is false where matchMedia is missing', () => {
    assert.equal(isNarrowViewport(), false);
  });

  it('asks about the 900px mobile breakpoint', () => {
    const queries: string[] = [];
    stubMatchMedia((query) => {
      queries.push(query);
      return true;
    });
    assert.equal(isNarrowViewport(), true);
    assert.deepEqual(queries, ['(max-width: 900px)']);
  });

  it('is false on a wide viewport', () => {
    stubMatchMedia(() => false);
    assert.equal(isNarrowViewport(), false);
  });
});
