import type { ChangesModel, ItemKey } from '#src/features/app/AppTypes.ts';
import { ancestorsOf } from '#src/features/app/lib/ancestorsOf.ts';
import { parentOf } from '#src/features/app/lib/parentOf.ts';

export function touchedKeysOf(model: ChangesModel): Set<ItemKey> {
  const files = [...model.index.touched];
  const folders = files.flatMap((file) =>
    ancestorsOf(parentOf(model.drawn.files[file]?.path ?? '')),
  );
  return new Set([...files.map((file) => `f:${file}`), ...folders.map((folder) => `d:${folder}`)]);
}
