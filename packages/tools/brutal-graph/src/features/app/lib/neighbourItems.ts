import type { InfoItem, InfoScope, ItemKey } from '#src/features/app/AppTypes.ts';
import { itemLabel } from '#src/features/app/lib/itemLabel.ts';

export function neighbourItems(
  scope: InfoScope,
  sources: ReadonlySet<ItemKey>,
  forward: boolean,
): InfoItem[] {
  const counts = new Map<ItemKey, number>();
  for (const edge of scope.edges) {
    const [near, far] = forward ? [edge.a, edge.b] : [edge.b, edge.a];
    if (sources.has(near) && !sources.has(far)) {
      counts.set(far, (counts.get(far) ?? 0) + edge.n);
    }
  }
  return [...counts]
    .toSorted(
      ([leftKey, left], [rightKey, right]) => right - left || leftKey.localeCompare(rightKey),
    )
    .map(([key]) => ({ label: itemLabel(scope.graph, scope.structure, key), key, file: null }));
}
