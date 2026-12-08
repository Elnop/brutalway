import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { isInsideExport } from '#src/features/app/lib/isInsideExport.ts';

function targetWithin(selector: string, found: boolean): EventTarget {
  function closest(asked: string): object | null {
    return asked === selector && found ? {} : null;
  }
  return Object.assign(new EventTarget(), { closest });
}

describe('isInsideExport', () => {
  it('is true for an element inside the export menu', () => {
    assert.equal(isInsideExport(targetWithin('.bg-export', true)), true);
  });

  it('is false elsewhere and for no target', () => {
    assert.equal(isInsideExport(targetWithin('.bg-export', false)), false);
    assert.equal(isInsideExport(null), false);
  });
});
