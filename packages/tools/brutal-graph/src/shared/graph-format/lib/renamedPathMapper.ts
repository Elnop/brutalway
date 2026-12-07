import type { Graph, PathMapper, Rename } from '#src/shared/graph-format/GraphTypes.ts';

export function renamedPathMapper(base: Graph, head: Graph, renames: Rename[]): PathMapper {
  const basePaths = new Set(base.files.map((file) => file.path));
  const headPaths = new Set(head.files.map((file) => file.path));
  const targets = new Map(
    renames
      .filter(
        (rename) =>
          basePaths.has(rename.from) && headPaths.has(rename.to) && !headPaths.has(rename.from),
      )
      .map((rename) => [rename.from, rename.to] as const),
  );
  return (path) => targets.get(path) ?? path;
}
