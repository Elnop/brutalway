import type { ItemKey, Parsed, UrlViewState } from '#src/features/app/AppTypes.ts';
import { firstOf, ignoredWhen } from '#src/features/app/lib/fragmentValue.ts';
import type { FragmentRecord } from '#src/shared/fragment-format/FragmentTypes.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

function selectionKey(graph: Graph, folders: ReadonlySet<string>, path: string): ItemKey | null {
  const file = graph.files.findIndex((candidate) => candidate.path === path);
  if (file !== -1) {
    return `f:${file}`;
  }
  return path !== '' && folders.has(path) ? `d:${path}` : null;
}

export function parseSelection(
  record: FragmentRecord,
  graph: Graph,
  folders: ReadonlySet<string>,
): Parsed<Pick<UrlViewState, 'selected'>> {
  const { value, extra } = firstOf(record, 'sel');
  const selected = value === null ? null : selectionKey(graph, folders, value);
  return {
    patch: { selected },
    ignored: [...ignoredWhen(selected === null, 'sel', value), ...extra],
  };
}
