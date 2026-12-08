import type { RingDrawing } from '#src/features/app/AppTypes.ts';
import { cycleEdges } from '#src/features/app/lib/cycleEdges.ts';
import { ringLayout } from '#src/features/app/lib/ringLayout.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

export function ringDrawingOf(graph: Graph): RingDrawing {
  const files = graph.files.map((_, index) => index);
  return ringLayout(files, cycleEdges(graph, files));
}
