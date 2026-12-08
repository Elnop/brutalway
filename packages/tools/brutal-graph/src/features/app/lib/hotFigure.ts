import { hotRows } from '#src/features/app/lib/hotRows.ts';
import { lastSegment } from '#src/features/app/lib/lastSegment.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

const NO_IMPORT = 'Aucun import';

export function hotFigure(graph: Graph): string {
  const [top] = hotRows(graph, true, 'in');
  const path = top === undefined ? undefined : graph.files[top.file]?.path;
  return top === undefined || path === undefined
    ? NO_IMPORT
    : `${lastSegment(path)} · ${top.value}`;
}
