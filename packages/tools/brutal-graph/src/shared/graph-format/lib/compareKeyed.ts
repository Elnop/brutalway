import type { KeyedChange } from '#src/shared/graph-format/GraphTypes.ts';

function sortedValues<Item>(items: Map<string, Item>, keys: string[]): Item[] {
  return keys.toSorted().flatMap((key) => {
    const item = items.get(key);
    return item === undefined ? [] : [item];
  });
}

export function compareKeyed<Item>(
  base: Map<string, Item>,
  head: Map<string, Item>,
): KeyedChange<Item> {
  const added = [...head.keys()].filter((key) => !base.has(key));
  const removed = [...base.keys()].filter((key) => !head.has(key));
  return {
    added: sortedValues(head, added),
    removed: sortedValues(base, removed),
    kept: head.size - added.length,
  };
}
