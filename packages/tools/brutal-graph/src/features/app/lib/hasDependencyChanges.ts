import type { GraphDiff } from '#src/shared/graph-format/GraphTypes.ts';

export function hasDependencyChanges(diff: GraphDiff): boolean {
  const lists = [
    diff.files.added,
    diff.files.removed,
    diff.edges.added,
    diff.edges.removed,
    diff.externalEdges.added,
    diff.externalEdges.removed,
  ];
  return lists.some((list) => list.length > 0);
}
