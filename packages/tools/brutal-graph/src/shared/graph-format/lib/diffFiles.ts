import type { DiffSide, GraphDiff, Rename } from '#src/shared/graph-format/GraphTypes.ts';
import { compareKeyed } from '#src/shared/graph-format/lib/compareKeyed.ts';

function pathsOf(side: DiffSide): Map<string, string> {
  const paths = side.graph.files.map((file) => side.pathOf(file.path));
  return new Map(paths.map((path) => [path, path] as const));
}

export function diffFiles(base: DiffSide, head: DiffSide, renames: Rename[]): GraphDiff['files'] {
  const files = compareKeyed(pathsOf(base), pathsOf(head));
  return {
    added: files.added,
    removed: files.removed,
    kept: files.kept,
    renamed: renames.filter(
      (rename) => rename.from !== rename.to && base.pathOf(rename.from) === rename.to,
    ),
  };
}
