import type { GraphDiff } from '#src/shared/graph-format/GraphTypes.ts';

type Counted = { added: unknown[]; removed: unknown[]; kept?: number };

function counts(change: Counted): string {
  const signs = `+${change.added.length} -${change.removed.length}`;
  return change.kept === undefined ? signs : `${signs} (${change.kept} kept)`;
}

const TRUNCATED_NOTE = 'note: the changed files list was cut, so renames may be incomplete';

function filesLine(diff: GraphDiff): string {
  const { files } = diff;
  const sizes = [files.kept, files.renamed.length, files.changed.length];
  const counted = `${sizes[0]} kept, ${sizes[1]} renamed, ${sizes[2]} changed`;
  return `files: +${files.added.length} -${files.removed.length} (${counted})`;
}

export function diffSummary(diff: GraphDiff, truncated = false): string {
  const lines = [
    filesLine(diff),
    `edges: ${counts(diff.edges)}`,
    `cycles: ${counts({ added: diff.cycles.appeared, removed: diff.cycles.disappeared })}`,
    `externals: ${counts(diff.externals)}`,
    `external edges: ${counts(diff.externalEdges)}`,
  ];
  return (truncated ? [...lines, TRUNCATED_NOTE] : lines).join('\n');
}
