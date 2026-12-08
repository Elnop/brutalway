import { BUDGET_STORAGE_KEY, DEFAULT_BUDGET } from '#src/features/app/configs/AppConfig.ts';
import type { BudgetStorage } from '#src/features/app/AppTypes.ts';
import { parseStoredBudget, serializeBudget } from '#src/features/app/lib/budgetSetting.ts';

function browserStorage(): BudgetStorage | null {
  try {
    return globalThis.localStorage;
  } catch {
    return null;
  }
}

export function readStoredBudget(storage: BudgetStorage | null = browserStorage()): number | null {
  try {
    return parseStoredBudget(storage?.getItem(BUDGET_STORAGE_KEY) ?? null);
  } catch {
    return DEFAULT_BUDGET;
  }
}

export function storeBudget(
  budget: number | null,
  storage: BudgetStorage | null = browserStorage(),
): void {
  try {
    storage?.setItem(BUDGET_STORAGE_KEY, serializeBudget(budget));
  } catch {
    return;
  }
}
