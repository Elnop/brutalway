import type { SceneContext } from '#src/features/app/AppTypes.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

export function fileDegrees(graph: Graph): SceneContext['degrees'] {
  const degrees = {
    out: graph.files.map(() => 0),
    in: graph.files.map(() => 0),
  };
  for (const edge of graph.edges) {
    degrees.out[edge.from] = (degrees.out[edge.from] ?? 0) + 1;
    degrees.in[edge.to] = (degrees.in[edge.to] ?? 0) + 1;
  }
  return degrees;
}
