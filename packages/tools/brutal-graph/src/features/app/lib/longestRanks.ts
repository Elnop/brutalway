import type { ItemKey } from '#src/features/app/AppTypes.ts';

type RankWalk = {
  preds: ReadonlyMap<ItemKey, ItemKey[]>;
  ranks: Map<ItemKey, number>;
  busy: Set<ItemKey>;
};

function rankOf(walk: RankWalk, key: ItemKey): number {
  const known = walk.ranks.get(key);
  if (known !== undefined) {
    return known;
  }
  if (walk.busy.has(key)) {
    return 0;
  }
  walk.busy.add(key);
  const rank = Math.max(
    0,
    ...(walk.preds.get(key) ?? [])
      .filter((pred) => pred !== key && walk.preds.has(pred))
      .map((pred) => rankOf(walk, pred) + 1),
  );
  walk.busy.delete(key);
  walk.ranks.set(key, rank);
  return rank;
}

export function longestRanks(preds: ReadonlyMap<ItemKey, ItemKey[]>): Map<ItemKey, number> {
  const walk: RankWalk = { preds, ranks: new Map(), busy: new Set() };
  for (const key of preds.keys()) {
    rankOf(walk, key);
  }
  return walk.ranks;
}
