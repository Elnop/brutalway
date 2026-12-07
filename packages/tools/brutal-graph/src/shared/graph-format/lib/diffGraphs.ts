import { DIFF_FORMAT_VERSION } from '#src/shared/graph-format/GraphConfig.ts';
import type { DiffSide, Graph, GraphDiff, Rename } from '#src/shared/graph-format/GraphTypes.ts';
import { diffContents } from '#src/shared/graph-format/lib/diffContents.ts';
import { diffFiles } from '#src/shared/graph-format/lib/diffFiles.ts';
import { renamedPathMapper } from '#src/shared/graph-format/lib/renamedPathMapper.ts';

function unchangedPath(path: string): string {
  return path;
}

export function diffGraphs(
  base: Graph,
  head: Graph,
  renames: Rename[] = [],
  changed: string[] = [],
): GraphDiff {
  const from: DiffSide = { graph: base, pathOf: renamedPathMapper(base, head, renames) };
  const to: DiffSide = { graph: head, pathOf: unchangedPath };
  return {
    diffFormatVersion: DIFF_FORMAT_VERSION,
    tool: head.tool,
    base: base.repo,
    head: head.repo,
    files: diffFiles(from, to, renames, changed),
    ...diffContents(from, to),
  };
}
