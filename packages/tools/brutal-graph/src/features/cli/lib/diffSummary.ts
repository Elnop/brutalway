import type { GraphDiff } from '#src/shared/graph-format/GraphTypes.ts';

type Counted = { added: unknown[]; removed: unknown[]; kept?: number };

function counts(change: Counted): string {
  const signs = `+${change.added.length} -${change.removed.length}`;
  return change.kept === undefined ? signs : `${signs} (${change.kept} kept)`;
}

export function diffSummary(diff: GraphDiff): string {
  const { files, cycles } = diff;
  const filesLine = `files: +${files.added.length} -${files.removed.length}`;
  return [
    `${filesLine} (${files.kept} kept, ${files.renamed.length} renamed)`,
    `edges: ${counts(diff.edges)}`,
    `cycles: ${counts({ added: cycles.appeared, removed: cycles.disappeared })}`,
    `externals: ${counts(diff.externals)}`,
    `external edges: ${counts(diff.externalEdges)}`,
  ].join('\n');
}
