import { compareKeyed } from '#src/shared/graph-format/lib/compareKeyed.ts';
import type { DiffSide, GraphDiff, Rename } from '#src/shared/graph-format/GraphTypes.ts';

function pathsOf(side: DiffSide): Map<string, string> {
  const paths = side.graph.files.map((file) => side.pathOf(file.path));
  return new Map(paths.map((path) => [path, path] as const));
}

export function diffFiles(
  base: DiffSide,
  head: DiffSide,
  renames: Rename[],
  changed: string[],
): GraphDiff['files'] {
  const files = compareKeyed(pathsOf(base), pathsOf(head));
  const kept = pathsOf(head);
  const added = new Set(files.added);
  return {
    added: files.added,
    removed: files.removed,
    kept: files.kept,
    renamed: renames.filter(
      (rename) => rename.from !== rename.to && base.pathOf(rename.from) === rename.to,
    ),
    changed: [...new Set(changed)].filter((path) => kept.has(path) && !added.has(path)).toSorted(),
  };
}
