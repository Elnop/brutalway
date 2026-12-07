import type { BudgetStorage, ViewAction } from '#src/features/app/AppTypes.ts';
import { storeBudget } from '#src/features/app/lib/budgetStorage.ts';

export function budgetChangeHandler(
  dispatch: (action: ViewAction) => void,
  storage?: BudgetStorage | null,
): (value: number | null) => void {
  return (value) => {
    dispatch({ type: 'budget', value });
    storeBudget(value, storage);
  };
}
