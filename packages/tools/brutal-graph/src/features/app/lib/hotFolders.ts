import type { ItemKey, Structure } from '#src/features/app/AppTypes.ts';

export function hotFolders(structure: Structure): Set<ItemKey> {
  const collapsed = [...structure.leafOf.values()].filter((key) => key.startsWith('d:'));
  const outside = structure.ext.filter((group) => !group.isFile).map((group) => group.key);
  return new Set([...collapsed, ...outside]);
}
