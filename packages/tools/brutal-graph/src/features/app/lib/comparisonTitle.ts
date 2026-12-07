import { stateLabel } from '#src/features/app/lib/stateLabel.ts';
import type { GraphDiff } from '#src/shared/graph-format/GraphTypes.ts';

export function comparisonTitle(diff: GraphDiff): string {
  return `${stateLabel(diff.base)} → ${stateLabel(diff.head)}`;
}

export function emptyMessage(diff: GraphDiff): string {
  const [base, head] = [stateLabel(diff.base), stateLabel(diff.head)];
  return `Aucun changement de dépendances entre ${base} et ${head}`;
}
