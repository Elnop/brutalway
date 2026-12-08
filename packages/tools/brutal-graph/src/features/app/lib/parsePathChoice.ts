import type { Parsed } from '#src/features/app/AppTypes.ts';
import { firstOf, ignoredWhen } from '#src/features/app/lib/fragmentValue.ts';
import type { FragmentRecord } from '#src/shared/fragment-format/FragmentTypes.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

function fileOfPath(graph: Graph, path: string | null): number {
  return path === null ? -1 : graph.files.findIndex((file) => file.path === path);
}

export function parseAnchor(
  record: FragmentRecord,
  graph: Graph,
  cycles: number[][],
): Parsed<number | null> {
  const { value, extra } = firstOf(record, 'c');
  const file = fileOfPath(graph, value);
  const member = file !== -1 && cycles.some((cycle) => cycle.includes(file));
  return {
    patch: member ? file : null,
    ignored: [...ignoredWhen(!member, 'c', value), ...extra],
  };
}

export function parseSelected(
  record: FragmentRecord,
  graph: Graph,
  chosen: number[],
): Parsed<number | null> {
  const { value, extra } = firstOf(record, 'sel');
  const file = fileOfPath(graph, value);
  const member = file !== -1 && chosen.includes(file);
  return {
    patch: member ? file : null,
    ignored: [...ignoredWhen(!member, 'sel', value), ...extra],
  };
}
