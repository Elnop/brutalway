import type { ItemKey, Parsed } from '#src/features/app/AppTypes.ts';
import type { FragmentRecord } from '#src/shared/fragment-format/FragmentTypes.ts';
import { depKeyOf } from '#src/features/app/lib/depKey.ts';
import { firstOf, ignoredWhen } from '#src/features/app/lib/fragmentValue.ts';
import { isInside } from '#src/features/app/lib/isInside.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

type Chosen = {
  shown: readonly string[];
  selected: ItemKey | null;
  cwd: string;
  hideTests: boolean;
};

function isDrawn(graph: Graph, chosen: Chosen, id: string | null): id is string {
  const index = graph.externals.findIndex(
    (external) => external.id === id && chosen.shown.includes(external.kind),
  );
  return graph.externalEdges.some((edge) => {
    const file = graph.files[edge.from];
    const hidden = chosen.hideTests && file?.role === 'test';
    return edge.to === index && file !== undefined && !hidden && isInside(chosen.cwd, file.path);
  });
}

export function parseExternalSelection(
  record: FragmentRecord,
  graph: Graph,
  chosen: Chosen,
): Parsed<ItemKey | null> {
  const { value, extra } = firstOf(record, 'selx');
  const id = chosen.selected === null && isDrawn(graph, chosen, value) ? value : null;
  return {
    patch: id === null ? chosen.selected : depKeyOf(id),
    ignored: [...ignoredWhen(id === null, 'selx', value), ...extra],
  };
}
