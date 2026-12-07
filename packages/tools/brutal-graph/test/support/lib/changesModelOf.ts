import type { ChangesModel } from '#src/features/app/AppTypes.ts';
import { changesModel } from '#src/features/app/lib/changesModel.ts';
import { BASE_STATE, HEAD_STATE } from '#test/support/lib/ChangesConfig.ts';
import { comparisonOf } from '#test/support/lib/comparisonOf.ts';

export function changesModelOf(
  base = BASE_STATE,
  head = HEAD_STATE,
  changed = ['a.ts', 'b.ts'],
): ChangesModel {
  return changesModel(comparisonOf(base, head, { changed }));
}
