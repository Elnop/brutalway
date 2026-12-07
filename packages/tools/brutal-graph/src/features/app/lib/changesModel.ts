import type { ChangesModel } from '#src/features/app/AppTypes.ts';
import { changesIndex } from '#src/features/app/lib/changesIndex.ts';
import { positionsOf } from '#src/features/app/lib/filePositions.ts';
import { ghostEdges } from '#src/features/app/lib/ghostEdges.ts';
import { ghostFiles } from '#src/features/app/lib/ghostFiles.ts';
import type { Comparison, Graph } from '#src/shared/graph-format/GraphTypes.ts';

export function changesModel(comparison: Comparison): ChangesModel {
  const files = [...comparison.head.files, ...ghostFiles(comparison)];
  const edges = ghostEdges(comparison, positionsOf(files));
  const graph: Graph = {
    ...comparison.head,
    files,
    edges: [...comparison.head.edges, ...edges],
  };
  const ghosts = { files: files.slice(comparison.head.files.length), edges };
  return { graph, comparison, index: changesIndex(comparison, graph, ghosts) };
}
