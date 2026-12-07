import type { ItemKey, Parsed, UrlViewState } from '#src/features/app/AppTypes.ts';
import type { FragmentRecord } from '#src/shared/fragment-format/FragmentTypes.ts';
import { firstOf, ignoredWhen } from '#src/features/app/lib/fragmentValue.ts';
import { fileOfKey } from '#src/features/app/lib/fileOfKey.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

export function parseTarget(
  record: FragmentRecord,
  graph: Graph,
  selected: ItemKey | null,
): Parsed<Pick<UrlViewState, 'target'>> {
  const { value, extra } = firstOf(record, 'to');
  const file = graph.files.findIndex((candidate) => candidate.path === value);
  const usable = file !== -1 && fileOfKey(selected) !== null && selected !== `f:${file}`;
  return {
    patch: { target: usable ? `f:${file}` : null },
    ignored: [...ignoredWhen(!usable, 'to', value), ...extra],
  };
}
