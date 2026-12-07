import type { FilePositions } from '#src/features/app/AppTypes.ts';
import { indexesOf } from '#src/features/app/lib/filePositions.ts';
import { pathComparator } from '#src/features/app/lib/pathComparator.ts';
import type { Comparison, Graph } from '#src/shared/graph-format/GraphTypes.ts';

export function changedFilesOf(comparison: Comparison, positions: FilePositions): Set<number> {
  const { files } = comparison.diff;
  const renamed = files.renamed.map((rename) => rename.to);
  return new Set(indexesOf(positions, [...files.changed, ...renamed]));
}

export function externalFilesOf(
  comparison: Comparison,
  positions: FilePositions,
  graph: Graph,
): number[] {
  const paths = comparison.diff.externalEdges.added.map((edge) => edge.path);
  return [...new Set(indexesOf(positions, paths))].toSorted(pathComparator(graph));
}
