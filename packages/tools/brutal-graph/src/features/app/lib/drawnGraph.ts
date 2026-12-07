import type { Ghosts } from '#src/features/app/AppTypes.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

export function drawnGraph(graph: Graph, ghosts: Ghosts): Graph {
  return {
    ...graph,
    files: [...graph.files, ...ghosts.files],
    edges: [...graph.edges, ...ghosts.edges],
    externals: [...graph.externals, ...ghosts.externals],
    externalEdges: [...graph.externalEdges, ...ghosts.externalEdges],
  };
}
