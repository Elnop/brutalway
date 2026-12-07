import type { ChangesIndex, Ghosts } from '#src/features/app/AppTypes.ts';
import { addedEdgePositions } from '#src/features/app/lib/addedEdgePositions.ts';
import { changedFilesOf, externalFilesOf } from '#src/features/app/lib/changedFiles.ts';
import { depKeyOf } from '#src/features/app/lib/depKey.ts';
import { indexesOf, positionsOf } from '#src/features/app/lib/filePositions.ts';
import { newCycleEdgePositions, newCyclesOf } from '#src/features/app/lib/newCycles.ts';
import type { Comparison, Graph } from '#src/shared/graph-format/GraphTypes.ts';

type Parts = Omit<ChangesIndex, 'touched'>;

function rangeFrom(start: number, count: number): Set<number> {
  return new Set(Array.from({ length: count }, (_, offset) => start + offset));
}

function touchedFiles(parts: Parts, graph: Graph): Set<number> {
  const ends = [...parts.addedEdges, ...parts.removedEdges].flatMap((position) => {
    const edge = graph.edges[position];
    return edge === undefined ? [] : [edge.from, edge.to];
  });
  return new Set([...parts.addedFiles, ...parts.removedFiles, ...parts.changedFiles, ...ends]);
}

export function changesIndex(comparison: Comparison, graph: Graph, ghosts: Ghosts): ChangesIndex {
  const positions = positionsOf(graph.files);
  const newCycles = newCyclesOf(comparison, positions, graph);
  const parts: Parts = {
    addedFiles: new Set(indexesOf(positions, comparison.diff.files.added)),
    removedFiles: rangeFrom(comparison.head.files.length, ghosts.files.length),
    changedFiles: changedFilesOf(comparison, positions),
    addedEdges: addedEdgePositions(comparison),
    removedEdges: rangeFrom(comparison.head.edges.length, ghosts.edges.length),
    newCycles,
    newCycleEdges: newCycleEdgePositions(graph, newCycles),
    externalFiles: externalFilesOf(comparison, positions, graph),
    removedDepEdges: rangeFrom(comparison.head.externalEdges.length, ghosts.externalEdges.length),
    removedDeps: new Set(ghosts.externals.map((external) => depKeyOf(external.id))),
  };
  return { ...parts, touched: touchedFiles(parts, graph) };
}
