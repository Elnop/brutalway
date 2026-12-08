import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { BUDGET_STORAGE_KEY } from '#src/features/app/configs/AppConfig.ts';
import { preferredItems } from '#src/features/app/lib/preferredItems.ts';

function storageWith(value: string | null): {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
} {
  return {
    getItem: (key) => (key === BUDGET_STORAGE_KEY ? value : null),
    setItem: () => undefined,
  };
}

describe('preferredItems', () => {
  it('is null when the stored budget is the default or nothing is stored', () => {
    assert.equal(preferredItems(storageWith(null)), null);
    assert.equal(preferredItems(storageWith('24')), null);
    assert.equal(preferredItems(storageWith('garbage')), null);
    assert.equal(preferredItems(null), null);
  });

  it('writes a stored manual budget as its number', () => {
    assert.equal(preferredItems(storageWith('120')), '120');
  });

  it('writes the automatic budget as auto', () => {
    assert.equal(preferredItems(storageWith('auto')), 'auto');
  });
});
