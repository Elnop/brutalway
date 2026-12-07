import type { ChangesModel } from '#src/features/app/AppTypes.ts';
import { ancestorsOf } from '#src/features/app/lib/ancestorsOf.ts';
import { parentOf } from '#src/features/app/lib/parentOf.ts';

export function changeFolderCounts(model: ChangesModel): Map<string, number> {
  const counts = new Map<string, number>();
  for (const file of model.index.touched) {
    const path = model.drawn.files[file]?.path ?? '';
    for (const folder of ['', ...ancestorsOf(parentOf(path))]) {
      counts.set(folder, (counts.get(folder) ?? 0) + 1);
    }
  }
  return counts;
}
