import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { BUDGET_STORAGE_KEY } from '#src/features/app/configs/AppConfig.ts';
import type { ViewAction } from '#src/features/app/AppTypes.ts';
import { budgetChangeHandler } from '#src/features/app/lib/budgetChangeHandler.ts';

function memoryStorage(): {
  items: Record<string, string>;
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
} {
  const items: Record<string, string> = {};
  return {
    items,
    getItem: (key) => items[key] ?? null,
    setItem: (key, value) => {
      items[key] = value;
    },
  };
}

describe('budgetChangeHandler', () => {
  it('dispatches the budget then stores it', () => {
    const storage = memoryStorage();
    const dispatched: ViewAction[] = [];
    budgetChangeHandler((action) => dispatched.push(action), storage)(120);
    assert.deepEqual(dispatched, [{ type: 'budget', value: 120 }]);
    assert.equal(storage.items[BUDGET_STORAGE_KEY], '120');
  });

  it('stores auto', () => {
    const storage = memoryStorage();
    budgetChangeHandler(() => undefined, storage)(null);
    assert.equal(storage.items[BUDGET_STORAGE_KEY], 'auto');
  });

  it('stores nothing until the handler is called', () => {
    const storage = memoryStorage();
    budgetChangeHandler(() => undefined, storage);
    assert.deepEqual(storage.items, {});
  });
});
