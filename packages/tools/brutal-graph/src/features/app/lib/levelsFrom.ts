import type { ItemKey, LevelWalk, VisibleEdge } from '#src/features/app/AppTypes.ts';

function adjacency(edges: VisibleEdge[], forward: boolean): Map<ItemKey, ItemKey[]> {
  const next = new Map<ItemKey, ItemKey[]>();
  for (const edge of edges) {
    const targets = next.get(forward ? edge.a : edge.b) ?? [];
    targets.push(forward ? edge.b : edge.a);
    next.set(forward ? edge.a : edge.b, targets);
  }
  return next;
}

function nextFrontier(walk: LevelWalk, frontier: ItemKey[], distance: number): ItemKey[] {
  const reached: ItemKey[] = [];
  for (const target of frontier.flatMap((key) => walk.next.get(key) ?? [])) {
    if (!walk.sources.has(target) && !walk.levels.has(target)) {
      walk.levels.set(target, distance);
      reached.push(target);
    }
  }
  return reached;
}

export function levelsFrom(
  edges: VisibleEdge[],
  sources: ReadonlySet<ItemKey>,
  forward: boolean,
  limit: number,
): Map<ItemKey, number> {
  const walk: LevelWalk = { next: adjacency(edges, forward), sources, levels: new Map() };
  let frontier = [...sources];
  for (let distance = 1; frontier.length > 0 && distance <= limit; distance += 1) {
    frontier = nextFrontier(walk, frontier, distance);
  }
  return walk.levels;
}
