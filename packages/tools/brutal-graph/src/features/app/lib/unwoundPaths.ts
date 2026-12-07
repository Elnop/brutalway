import type { Parents } from '#src/features/app/AppTypes.ts';

export function unwoundPaths(
  parents: Parents,
  from: number,
  node: number,
  cap: number,
): number[][] {
  if (node === from) {
    return [[from]];
  }
  const found: number[][] = [];
  for (const parent of parents.get(node) ?? []) {
    for (const path of unwoundPaths(parents, from, parent, cap - found.length)) {
      found.push([...path, node]);
    }
    if (found.length >= cap) {
      break;
    }
  }
  return found.slice(0, cap);
}
