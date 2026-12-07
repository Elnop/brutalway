import { depKeyOf } from '#src/features/app/lib/depKey.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

function isGhostFolder(path: string, head: Graph): boolean {
  return path !== '' && !head.files.some((file) => file.path.startsWith(`${path}/`));
}

export function isGhostKey(key: string | null, head: Graph): boolean {
  if (key === null) {
    return false;
  }
  if (key.startsWith('f:')) {
    return Number(key.slice(2)) >= head.files.length;
  }
  if (key.startsWith('d:')) {
    return isGhostFolder(key.slice(2), head);
  }
  return key.startsWith('x:') && !head.externals.some((external) => depKeyOf(external.id) === key);
}
