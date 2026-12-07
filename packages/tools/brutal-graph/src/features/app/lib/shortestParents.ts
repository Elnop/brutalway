import type { Parents, ShortestWalk } from '#src/features/app/AppTypes.ts';

function visit(walk: ShortestWalk, node: number, other: number): number[] {
  const level = (walk.depth.get(node) ?? 0) + 1;
  const known = walk.depth.get(other);
  if (known === undefined) {
    walk.depth.set(other, level);
    walk.parents.set(other, [node]);
    return [other];
  }
  if (known === level) {
    walk.parents.get(other)?.push(node);
  }
  return [];
}

function advance(next: number[][], walk: ShortestWalk, level: number[]): number[] {
  return level.flatMap((node) => (next[node] ?? []).flatMap((other) => visit(walk, node, other)));
}

export function shortestParents(next: number[][], from: number, to: number): Parents | null {
  const walk: ShortestWalk = { depth: new Map([[from, 0]]), parents: new Map([[from, []]]) };
  let level = [from];
  while (level.length > 0 && !walk.depth.has(to)) {
    level = advance(next, walk, level);
  }
  return walk.depth.has(to) ? walk.parents : null;
}
