import type { ChangesModel, FolderBadge, ItemKey } from '#src/features/app/AppTypes.ts';
import { changeFolderCounts } from '#src/features/app/lib/changeFolderCounts.ts';

const counts = new WeakMap<ChangesModel, Map<string, number>>();

function countsOf(model: ChangesModel): Map<string, number> {
  const known = counts.get(model);
  if (known !== undefined) {
    return known;
  }
  const computed = changeFolderCounts(model);
  counts.set(model, computed);
  return computed;
}

export function changeFolderBadge(model: ChangesModel, key: ItemKey): FolderBadge | null {
  if (!key.startsWith('d:')) {
    return null;
  }
  const count = countsOf(model).get(key.slice(2)) ?? 0;
  return count === 0 ? null : { className: 'bg-badge-changes', text: `± ${count}` };
}
