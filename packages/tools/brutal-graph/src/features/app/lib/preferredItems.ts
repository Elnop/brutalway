import { DEFAULT_BUDGET } from '#src/features/app/configs/AppConfig.ts';
import type { BudgetStorage } from '#src/features/app/AppTypes.ts';
import { serializeBudget } from '#src/features/app/lib/budgetSetting.ts';
import { readStoredBudget } from '#src/features/app/lib/budgetStorage.ts';

export function preferredItems(storage?: BudgetStorage | null): string | null {
  const budget = storage === undefined ? readStoredBudget() : readStoredBudget(storage);
  return budget === DEFAULT_BUDGET ? null : serializeBudget(budget);
}
