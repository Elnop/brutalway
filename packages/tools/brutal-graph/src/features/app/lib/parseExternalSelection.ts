import type { ItemKey, Parsed } from '#src/features/app/AppTypes.ts';
import type { FragmentRecord } from '#src/shared/fragment-format/FragmentTypes.ts';
import { depKeyOf } from '#src/features/app/lib/depKey.ts';
import { firstOf, ignoredWhen } from '#src/features/app/lib/fragmentValue.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

type Chosen = { shown: readonly string[]; selected: ItemKey | null };

function isShown(graph: Graph, shown: readonly string[], id: string | null): id is string {
  return graph.externals.some((external) => external.id === id && shown.includes(external.kind));
}

export function parseExternalSelection(
  record: FragmentRecord,
  graph: Graph,
  chosen: Chosen,
): Parsed<ItemKey | null> {
  const { value, extra } = firstOf(record, 'selx');
  const id = chosen.selected === null && isShown(graph, chosen.shown, value) ? value : null;
  return {
    patch: id === null ? chosen.selected : depKeyOf(id),
    ignored: [...ignoredWhen(id === null, 'selx', value), ...extra],
  };
}
