import type { ItemKey } from '#src/features/app/AppTypes.ts';

export function fileOfKey(key: ItemKey | null): number | null {
  return key?.startsWith('f:') === true ? Number(key.slice(2)) : null;
}
