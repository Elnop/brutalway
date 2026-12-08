import { BUDGET, MIN_BUDGET } from '#src/features/app/configs/AppConfig.ts';
import type { BudgetProbe } from '#src/features/app/AppTypes.ts';
import { isReadable } from '#src/features/app/lib/isReadable.ts';

export function searchBudget(probe: BudgetProbe): number {
  if (isReadable(probe, BUDGET)) {
    return BUDGET;
  }
  let readable = MIN_BUDGET;
  let crowded = BUDGET;
  while (crowded - readable > 1) {
    const middle = Math.floor((readable + crowded) / 2);
    if (isReadable(probe, middle)) {
      readable = middle;
    } else {
      crowded = middle;
    }
  }
  return readable;
}
