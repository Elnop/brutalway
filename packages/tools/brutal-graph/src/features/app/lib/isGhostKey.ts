import { depKeyOf } from '#src/features/app/lib/depKey.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

export function isGhostKey(key: string | null, head: Graph): boolean {
  if (key === null) {
    return false;
  }
  if (key.startsWith('f:')) {
    return Number(key.slice(2)) >= head.files.length;
  }
  return key.startsWith('x:') && !head.externals.some((external) => depKeyOf(external.id) === key);
}
