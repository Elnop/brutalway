import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { BUDGET_STORAGE_KEY } from '#src/features/app/AppConfig.ts';
import type { BudgetStorage } from '#src/features/app/AppTypes.ts';
import { readStoredBudget, storeBudget } from '#src/features/app/lib/budgetStorage.ts';

function memoryStorage(initial: Record<string, string> = {}): BudgetStorage & {
  items: Record<string, string>;
} {
  const items = { ...initial };
  return {
    items,
    getItem: (key) => items[key] ?? null,
    setItem: (key, value) => {
      items[key] = value;
    },
  };
}

const THROWING: BudgetStorage = {
  getItem: () => {
    throw new Error('blocked');
  },
  setItem: () => {
    throw new Error('blocked');
  },
};

describe('budgetStorage', () => {
  it('stores and reads back a number under one key', () => {
    const storage = memoryStorage();
    storeBudget(120, storage);
    assert.equal(storage.items[BUDGET_STORAGE_KEY], '120');
    assert.equal(readStoredBudget(storage), 120);
  });

  it('stores auto', () => {
    const storage = memoryStorage({ [BUDGET_STORAGE_KEY]: '120' });
    storeBudget(null, storage);
    assert.equal(storage.items[BUDGET_STORAGE_KEY], 'auto');
    assert.equal(readStoredBudget(storage), null);
  });

  it('reads auto when nothing or something bad is stored', () => {
    assert.equal(readStoredBudget(memoryStorage()), null);
    assert.equal(readStoredBudget(memoryStorage({ [BUDGET_STORAGE_KEY]: 'zzz' })), null);
  });

  it('never throws when the storage does', () => {
    assert.equal(readStoredBudget(THROWING), null);
    assert.doesNotThrow(() => storeBudget(80, THROWING));
  });

  it('never throws when there is no storage at all', () => {
    assert.equal(readStoredBudget(null), null);
    assert.doesNotThrow(() => storeBudget(80, null));
  });
});
